use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    error::{AppError, AppResult},
    models::doctor::{
        BatchShiftRow, BatchShiftUploadError, BatchShiftUploadResponse, CreateDoctorRequest,
        CreateDoctorShiftRequest, Doctor, DoctorDetail, DoctorHospitalInfo, DoctorOpdShift,
        DoctorOpdShiftDetail, RefHospital, UpdateDoctorRequest, UpdateDoctorShiftRequest,
    },
};

pub async fn create(pool: &PgPool, req: &CreateDoctorRequest) -> AppResult<DoctorDetail> {
    validate_hospitals(req.hospital_ids.as_slice(), req.primary_hospital_id.as_deref())?;
    if let Some(shifts) = &req.shifts {
        for shift in shifts {
            validate_shift_times(shift)?;
            ensure_shift_hospital_assigned(shift, &req.hospital_ids)?;
        }
    }

    let mut tx = pool.begin().await?;

    let doctor = sqlx::query_as::<_, Doctor>(
        r#"
        INSERT INTO doctors (
            employee_code, first_name, last_name, department,
            specialization, degree, license_no
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
        "#,
    )
    .bind(&req.employee_code)
    .bind(&req.first_name)
    .bind(&req.last_name)
    .bind(&req.department)
    .bind(&req.specialization)
    .bind(&req.degree)
    .bind(&req.license_no)
    .fetch_one(&mut *tx)
    .await?;

    set_doctor_hospitals(&mut tx, doctor.id, &req.hospital_ids, req.primary_hospital_id.as_deref())
        .await?;

    if let Some(shifts) = &req.shifts {
        for shift in shifts {
            insert_shift(&mut tx, doctor.id, shift).await?;
        }
    }

    tx.commit().await?;

    get_detail(pool, doctor.id).await
}

pub async fn list(pool: &PgPool) -> AppResult<Vec<Doctor>> {
    let doctors = sqlx::query_as::<_, Doctor>("SELECT * FROM doctors ORDER BY last_name, first_name")
        .fetch_all(pool)
        .await?;
    Ok(doctors)
}

pub async fn get_by_id(pool: &PgPool, id: Uuid) -> AppResult<Doctor> {
    sqlx::query_as::<_, Doctor>("SELECT * FROM doctors WHERE id = $1")
        .bind(id)
        .fetch_optional(pool)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("doctor {id}")))
}

pub async fn get_detail(pool: &PgPool, id: Uuid) -> AppResult<DoctorDetail> {
    let doctor = get_by_id(pool, id).await?;
    let hospitals = fetch_doctor_hospitals(pool, id).await?;
    Ok(DoctorDetail { doctor, hospitals })
}

pub async fn update(pool: &PgPool, id: Uuid, req: &UpdateDoctorRequest) -> AppResult<DoctorDetail> {
    let existing = get_by_id(pool, id).await?;

    if let Some(hospital_ids) = &req.hospital_ids {
        validate_hospitals(hospital_ids, req.primary_hospital_id.as_deref())?;
    }

    let mut tx = pool.begin().await?;

    sqlx::query_as::<_, Doctor>(
        r#"
        UPDATE doctors SET
            first_name = $2,
            last_name = $3,
            department = $4,
            specialization = $5,
            degree = $6,
            license_no = $7,
            is_active = $8,
            updated_at = NOW()
        WHERE id = $1
        RETURNING *
        "#,
    )
    .bind(id)
    .bind(req.first_name.as_ref().unwrap_or(&existing.first_name))
    .bind(req.last_name.as_ref().unwrap_or(&existing.last_name))
    .bind(req.department.as_ref().unwrap_or(&existing.department))
    .bind(
        req.specialization
            .as_ref()
            .or(existing.specialization.as_ref()),
    )
    .bind(req.degree.as_ref().or(existing.degree.as_ref()))
    .bind(req.license_no.as_ref().or(existing.license_no.as_ref()))
    .bind(req.is_active.unwrap_or(existing.is_active))
    .fetch_one(&mut *tx)
    .await?;

    if let Some(hospital_ids) = &req.hospital_ids {
        sqlx::query("DELETE FROM doctor_hospitals WHERE doctor_id = $1")
            .bind(id)
            .execute(&mut *tx)
            .await?;
        set_doctor_hospitals(
            &mut tx,
            id,
            hospital_ids,
            req.primary_hospital_id.as_deref(),
        )
        .await?;
    }

    tx.commit().await?;

    get_detail(pool, id).await
}

pub async fn list_hospitals(pool: &PgPool) -> AppResult<Vec<RefHospital>> {
    let hospitals = sqlx::query_as::<_, RefHospital>(
        r#"
        SELECT id, name, short_name, district, type
        FROM ref_hospitals
        WHERE is_active = TRUE
        ORDER BY name
        "#,
    )
    .fetch_all(pool)
    .await?;
    Ok(hospitals)
}

pub async fn list_shifts(
    pool: &PgPool,
    doctor_id: Option<Uuid>,
    hospital_id: Option<&str>,
) -> AppResult<Vec<DoctorOpdShiftDetail>> {
    let rows = match (doctor_id, hospital_id) {
        (Some(did), Some(hid)) => {
            sqlx::query_as::<_, ShiftDetailRow>(
                r#"
                SELECT
                    s.id, s.doctor_id, s.hospital_id, s.day_of_week, s.start_time, s.end_time,
                    s.slot_minutes, s.max_patients, s.is_active, s.created_at, s.updated_at,
                    CONCAT(d.first_name, ' ', d.last_name) AS doctor_name,
                    d.employee_code,
                    h.name AS hospital_name
                FROM doctor_opd_shifts s
                JOIN doctors d ON d.id = s.doctor_id
                JOIN ref_hospitals h ON h.id = s.hospital_id
                WHERE s.doctor_id = $1 AND s.hospital_id = $2
                ORDER BY d.last_name, d.first_name, s.day_of_week, s.start_time
                "#,
            )
            .bind(did)
            .bind(hid)
            .fetch_all(pool)
            .await?
        }
        (Some(did), None) => {
            sqlx::query_as::<_, ShiftDetailRow>(
                r#"
                SELECT
                    s.id, s.doctor_id, s.hospital_id, s.day_of_week, s.start_time, s.end_time,
                    s.slot_minutes, s.max_patients, s.is_active, s.created_at, s.updated_at,
                    CONCAT(d.first_name, ' ', d.last_name) AS doctor_name,
                    d.employee_code,
                    h.name AS hospital_name
                FROM doctor_opd_shifts s
                JOIN doctors d ON d.id = s.doctor_id
                JOIN ref_hospitals h ON h.id = s.hospital_id
                WHERE s.doctor_id = $1
                ORDER BY s.day_of_week, s.start_time
                "#,
            )
            .bind(did)
            .fetch_all(pool)
            .await?
        }
        (None, Some(hid)) => {
            sqlx::query_as::<_, ShiftDetailRow>(
                r#"
                SELECT
                    s.id, s.doctor_id, s.hospital_id, s.day_of_week, s.start_time, s.end_time,
                    s.slot_minutes, s.max_patients, s.is_active, s.created_at, s.updated_at,
                    CONCAT(d.first_name, ' ', d.last_name) AS doctor_name,
                    d.employee_code,
                    h.name AS hospital_name
                FROM doctor_opd_shifts s
                JOIN doctors d ON d.id = s.doctor_id
                JOIN ref_hospitals h ON h.id = s.hospital_id
                WHERE s.hospital_id = $1
                ORDER BY d.last_name, d.first_name, s.day_of_week, s.start_time
                "#,
            )
            .bind(hid)
            .fetch_all(pool)
            .await?
        }
        (None, None) => {
            sqlx::query_as::<_, ShiftDetailRow>(
                r#"
                SELECT
                    s.id, s.doctor_id, s.hospital_id, s.day_of_week, s.start_time, s.end_time,
                    s.slot_minutes, s.max_patients, s.is_active, s.created_at, s.updated_at,
                    CONCAT(d.first_name, ' ', d.last_name) AS doctor_name,
                    d.employee_code,
                    h.name AS hospital_name
                FROM doctor_opd_shifts s
                JOIN doctors d ON d.id = s.doctor_id
                JOIN ref_hospitals h ON h.id = s.hospital_id
                ORDER BY d.last_name, d.first_name, s.day_of_week, s.start_time
                "#,
            )
            .fetch_all(pool)
            .await?
        }
    };

    Ok(rows.into_iter().map(Into::into).collect())
}

pub async fn list_shifts_for_doctor(pool: &PgPool, doctor_id: Uuid) -> AppResult<Vec<DoctorOpdShift>> {
    let shifts = sqlx::query_as::<_, DoctorOpdShift>(
        r#"
        SELECT * FROM doctor_opd_shifts
        WHERE doctor_id = $1
        ORDER BY day_of_week, start_time
        "#,
    )
    .bind(doctor_id)
    .fetch_all(pool)
    .await?;
    Ok(shifts)
}

pub async fn create_shift(
    pool: &PgPool,
    doctor_id: Uuid,
    req: &CreateDoctorShiftRequest,
) -> AppResult<DoctorOpdShift> {
    validate_shift_times(req)?;
    ensure_doctor_has_hospital(pool, doctor_id, &req.hospital_id).await?;

    let mut tx = pool.begin().await?;
    let shift = insert_shift(&mut tx, doctor_id, req).await?;
    tx.commit().await?;
    Ok(shift)
}

pub async fn update_shift(
    pool: &PgPool,
    doctor_id: Uuid,
    shift_id: Uuid,
    req: &UpdateDoctorShiftRequest,
) -> AppResult<DoctorOpdShift> {
    let existing = sqlx::query_as::<_, DoctorOpdShift>(
        "SELECT * FROM doctor_opd_shifts WHERE id = $1 AND doctor_id = $2",
    )
    .bind(shift_id)
    .bind(doctor_id)
    .fetch_optional(pool)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("shift {shift_id}")))?;

    let hospital_id = req.hospital_id.as_ref().unwrap_or(&existing.hospital_id);
    ensure_doctor_has_hospital(pool, doctor_id, hospital_id).await?;

    let start_time = req.start_time.unwrap_or(existing.start_time);
    let end_time = req.end_time.unwrap_or(existing.end_time);
    if end_time <= start_time {
        return Err(AppError::Validation(
            "end_time must be after start_time".into(),
        ));
    }

    let shift = sqlx::query_as::<_, DoctorOpdShift>(
        r#"
        UPDATE doctor_opd_shifts SET
            hospital_id = $3,
            day_of_week = $4,
            start_time = $5,
            end_time = $6,
            slot_minutes = $7,
            max_patients = $8,
            is_active = $9,
            updated_at = NOW()
        WHERE id = $1 AND doctor_id = $2
        RETURNING *
        "#,
    )
    .bind(shift_id)
    .bind(doctor_id)
    .bind(hospital_id)
    .bind(req.day_of_week.unwrap_or(existing.day_of_week))
    .bind(start_time)
    .bind(end_time)
    .bind(req.slot_minutes.unwrap_or(existing.slot_minutes))
    .bind(req.max_patients.or(existing.max_patients))
    .bind(req.is_active.unwrap_or(existing.is_active))
    .fetch_one(pool)
    .await?;

    Ok(shift)
}

pub async fn delete_shift(pool: &PgPool, doctor_id: Uuid, shift_id: Uuid) -> AppResult<()> {
    let result = sqlx::query("DELETE FROM doctor_opd_shifts WHERE id = $1 AND doctor_id = $2")
        .bind(shift_id)
        .bind(doctor_id)
        .execute(pool)
        .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::NotFound(format!("shift {shift_id}")));
    }
    Ok(())
}

pub async fn batch_upload_shifts(
    pool: &PgPool,
    rows: &[BatchShiftRow],
) -> AppResult<BatchShiftUploadResponse> {
    let mut created = 0usize;
    let mut errors = Vec::new();

    for (index, row) in rows.iter().enumerate() {
        let row_num = index + 1;
        match process_batch_row(pool, row).await {
            Ok(()) => created += 1,
            Err(err) => errors.push(BatchShiftUploadError {
                row: row_num,
                message: err.to_string(),
            }),
        }
    }

    Ok(BatchShiftUploadResponse {
        created,
        failed: errors.len(),
        errors,
    })
}

async fn process_batch_row(pool: &PgPool, row: &BatchShiftRow) -> AppResult<()> {
    let doctor_id = match (row.doctor_id, row.employee_code.as_deref()) {
        (Some(id), _) => id,
        (None, Some(code)) => {
            let doctor = sqlx::query_as::<_, Doctor>("SELECT * FROM doctors WHERE employee_code = $1")
                .bind(code)
                .fetch_optional(pool)
                .await?
                .ok_or_else(|| AppError::NotFound(format!("doctor with code {code}")))?;
            doctor.id
        }
        (None, None) => {
            return Err(AppError::Validation(
                "employee_code or doctor_id is required".into(),
            ));
        }
    };

    if row.day_of_week < 0 || row.day_of_week > 6 {
        return Err(AppError::Validation(
            "day_of_week must be between 0 (Sunday) and 6 (Saturday)".into(),
        ));
    }
    if row.end_time <= row.start_time {
        return Err(AppError::Validation(
            "end_time must be after start_time".into(),
        ));
    }

    ensure_doctor_has_hospital(pool, doctor_id, &row.hospital_id).await?;

    let shift = CreateDoctorShiftRequest {
        hospital_id: row.hospital_id.clone(),
        day_of_week: row.day_of_week,
        start_time: row.start_time,
        end_time: row.end_time,
        slot_minutes: row.slot_minutes,
        max_patients: row.max_patients,
    };

    create_shift(pool, doctor_id, &shift).await?;
    Ok(())
}

#[derive(Debug, sqlx::FromRow)]
struct ShiftDetailRow {
    id: Uuid,
    doctor_id: Uuid,
    hospital_id: String,
    day_of_week: i16,
    start_time: chrono::NaiveTime,
    end_time: chrono::NaiveTime,
    slot_minutes: i16,
    max_patients: Option<i16>,
    is_active: bool,
    created_at: chrono::DateTime<chrono::Utc>,
    updated_at: chrono::DateTime<chrono::Utc>,
    doctor_name: String,
    employee_code: String,
    hospital_name: String,
}

impl From<ShiftDetailRow> for DoctorOpdShiftDetail {
    fn from(row: ShiftDetailRow) -> Self {
        Self {
            shift: DoctorOpdShift {
                id: row.id,
                doctor_id: row.doctor_id,
                hospital_id: row.hospital_id,
                day_of_week: row.day_of_week,
                start_time: row.start_time,
                end_time: row.end_time,
                slot_minutes: row.slot_minutes,
                max_patients: row.max_patients,
                is_active: row.is_active,
                created_at: row.created_at,
                updated_at: row.updated_at,
            },
            doctor_name: row.doctor_name,
            employee_code: row.employee_code,
            hospital_name: row.hospital_name,
        }
    }
}

async fn fetch_doctor_hospitals(pool: &PgPool, doctor_id: Uuid) -> AppResult<Vec<DoctorHospitalInfo>> {
    let hospitals = sqlx::query_as::<_, DoctorHospitalInfo>(
        r#"
        SELECT
            dh.hospital_id,
            h.name AS hospital_name,
            dh.is_primary
        FROM doctor_hospitals dh
        JOIN ref_hospitals h ON h.id = dh.hospital_id
        WHERE dh.doctor_id = $1
        ORDER BY dh.is_primary DESC, h.name
        "#,
    )
    .bind(doctor_id)
    .fetch_all(pool)
    .await?;
    Ok(hospitals)
}

async fn set_doctor_hospitals(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    doctor_id: Uuid,
    hospital_ids: &[String],
    primary_hospital_id: Option<&str>,
) -> AppResult<()> {
    for hospital_id in hospital_ids {
        let exists: bool = sqlx::query_scalar(
            "SELECT EXISTS(SELECT 1 FROM ref_hospitals WHERE id = $1 AND is_active = TRUE)",
        )
        .bind(hospital_id)
        .fetch_one(&mut **tx)
        .await?;
        if !exists {
            return Err(AppError::Validation(format!(
                "unknown hospital id: {hospital_id}"
            )));
        }

        let is_primary = primary_hospital_id
            .map(|p| p == hospital_id.as_str())
            .unwrap_or(false);

        sqlx::query(
            r#"
            INSERT INTO doctor_hospitals (doctor_id, hospital_id, is_primary)
            VALUES ($1, $2, $3)
            "#,
        )
        .bind(doctor_id)
        .bind(hospital_id)
        .bind(is_primary)
        .execute(&mut **tx)
        .await?;
    }

    if primary_hospital_id.is_none() && !hospital_ids.is_empty() {
        sqlx::query(
            "UPDATE doctor_hospitals SET is_primary = TRUE WHERE doctor_id = $1 AND hospital_id = $2",
        )
        .bind(doctor_id)
        .bind(&hospital_ids[0])
        .execute(&mut **tx)
        .await?;
    }

    Ok(())
}

async fn insert_shift(
    tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
    doctor_id: Uuid,
    shift: &CreateDoctorShiftRequest,
) -> AppResult<DoctorOpdShift> {
    let slot_minutes = shift.slot_minutes.unwrap_or(30);
    let shift = sqlx::query_as::<_, DoctorOpdShift>(
        r#"
        INSERT INTO doctor_opd_shifts (
            doctor_id, hospital_id, day_of_week, start_time, end_time,
            slot_minutes, max_patients
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
        "#,
    )
    .bind(doctor_id)
    .bind(&shift.hospital_id)
    .bind(shift.day_of_week)
    .bind(shift.start_time)
    .bind(shift.end_time)
    .bind(slot_minutes)
    .bind(shift.max_patients)
    .fetch_one(&mut **tx)
    .await?;
    Ok(shift)
}

async fn ensure_doctor_has_hospital(
    pool: &PgPool,
    doctor_id: Uuid,
    hospital_id: &str,
) -> AppResult<()> {
    let assigned: bool = sqlx::query_scalar(
        "SELECT EXISTS(SELECT 1 FROM doctor_hospitals WHERE doctor_id = $1 AND hospital_id = $2)",
    )
    .bind(doctor_id)
    .bind(hospital_id)
    .fetch_one(pool)
    .await?;

    if !assigned {
        return Err(AppError::Validation(format!(
            "doctor is not assigned to hospital {hospital_id}"
        )));
    }
    Ok(())
}

fn validate_hospitals(hospital_ids: &[String], primary_hospital_id: Option<&str>) -> AppResult<()> {
    if hospital_ids.is_empty() {
        return Err(AppError::Validation(
            "at least one hospital is required".into(),
        ));
    }
    if let Some(primary) = primary_hospital_id {
        if !hospital_ids.iter().any(|id| id == primary) {
            return Err(AppError::Validation(
                "primary_hospital_id must be included in hospital_ids".into(),
            ));
        }
    }
    Ok(())
}

fn validate_shift_times(shift: &CreateDoctorShiftRequest) -> AppResult<()> {
    if shift.day_of_week < 0 || shift.day_of_week > 6 {
        return Err(AppError::Validation(
            "day_of_week must be between 0 (Sunday) and 6 (Saturday)".into(),
        ));
    }
    if shift.end_time <= shift.start_time {
        return Err(AppError::Validation(
            "end_time must be after start_time".into(),
        ));
    }
    Ok(())
}

fn ensure_shift_hospital_assigned(
    shift: &CreateDoctorShiftRequest,
    hospital_ids: &[String],
) -> AppResult<()> {
    if !hospital_ids.iter().any(|id| id == &shift.hospital_id) {
        return Err(AppError::Validation(format!(
            "shift hospital {} must be in doctor hospital_ids",
            shift.hospital_id
        )));
    }
    Ok(())
}
