use chrono::Utc;
use sqlx::PgPool;

use crate::{
    error::{AppError, AppResult},
    models::attendance::{CheckInRequest, CheckOutRequest, StaffAttendance},
};

pub async fn list(pool: &PgPool) -> AppResult<Vec<StaffAttendance>> {
    let records = sqlx::query_as::<_, StaffAttendance>(
        "SELECT * FROM staff_attendance ORDER BY shift_date DESC, check_in DESC",
    )
    .fetch_all(pool)
    .await?;
    Ok(records)
}

pub async fn check_in(pool: &PgPool, req: &CheckInRequest) -> AppResult<StaffAttendance> {
    let record = sqlx::query_as::<_, StaffAttendance>(
        r#"
        INSERT INTO staff_attendance (staff_id, shift_date, check_in, status)
        VALUES ($1, $2, $3, 'checked_in')
        RETURNING *
        "#,
    )
    .bind(req.staff_id)
    .bind(req.shift_date)
    .bind(Utc::now())
    .fetch_one(pool)
    .await?;

    Ok(record)
}

pub async fn check_out(pool: &PgPool, req: &CheckOutRequest) -> AppResult<StaffAttendance> {
    let record = sqlx::query_as::<_, StaffAttendance>(
        r#"
        UPDATE staff_attendance SET
            check_out = $3,
            status = 'checked_out',
            updated_at = NOW()
        WHERE staff_id = $1 AND shift_date = $2 AND check_out IS NULL
        RETURNING *
        "#,
    )
    .bind(req.staff_id)
    .bind(req.shift_date)
    .bind(Utc::now())
    .fetch_optional(pool)
    .await?
    .ok_or_else(|| AppError::NotFound("active attendance record not found".into()))?;

    Ok(record)
}
