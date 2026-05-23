use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    error::AppResult,
    models::patient::{CreatePatientRequest, Patient, UpdatePatientRequest},
};

pub async fn create(pool: &PgPool, req: &CreatePatientRequest) -> AppResult<Patient> {
    let patient = sqlx::query_as::<_, Patient>(
        r#"
        INSERT INTO patients (
            mrn, first_name, last_name, date_of_birth, gender,
            phone, email, address, metadata
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
        "#,
    )
    .bind(&req.mrn)
    .bind(&req.first_name)
    .bind(&req.last_name)
    .bind(req.date_of_birth)
    .bind(&req.gender)
    .bind(&req.phone)
    .bind(&req.email)
    .bind(&req.address)
    .bind(&req.metadata)
    .fetch_one(pool)
    .await?;

    Ok(patient)
}

pub async fn list(pool: &PgPool) -> AppResult<Vec<Patient>> {
    let patients = sqlx::query_as::<_, Patient>("SELECT * FROM patients ORDER BY created_at DESC")
        .fetch_all(pool)
        .await?;
    Ok(patients)
}

pub async fn get_by_id(pool: &PgPool, id: Uuid) -> AppResult<Patient> {
    let patient = sqlx::query_as::<_, Patient>("SELECT * FROM patients WHERE id = $1")
        .bind(id)
        .fetch_optional(pool)
        .await?
        .ok_or_else(|| crate::error::AppError::NotFound(format!("patient {id}")))?;

    Ok(patient)
}

pub async fn update(
    pool: &PgPool,
    id: Uuid,
    req: &UpdatePatientRequest,
) -> AppResult<Patient> {
    let existing = get_by_id(pool, id).await?;

    let patient = sqlx::query_as::<_, Patient>(
        r#"
        UPDATE patients SET
            first_name = $2,
            last_name = $3,
            date_of_birth = $4,
            gender = $5,
            phone = $6,
            email = $7,
            address = $8,
            metadata = $9,
            updated_at = NOW()
        WHERE id = $1
        RETURNING *
        "#,
    )
    .bind(id)
    .bind(req.first_name.as_ref().unwrap_or(&existing.first_name))
    .bind(req.last_name.as_ref().unwrap_or(&existing.last_name))
    .bind(req.date_of_birth.unwrap_or(existing.date_of_birth))
    .bind(req.gender.as_ref().unwrap_or(&existing.gender))
    .bind(req.phone.as_ref().or(existing.phone.as_ref()))
    .bind(req.email.as_ref().or(existing.email.as_ref()))
    .bind(req.address.as_ref().or(existing.address.as_ref()))
    .bind(req.metadata.as_ref().or(existing.metadata.as_ref()))
    .fetch_one(pool)
    .await?;

    Ok(patient)
}
