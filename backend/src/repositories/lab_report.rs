use chrono::Utc;
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    error::{AppError, AppResult},
    models::lab_report::{
        CreateLabReportRequest, LabReport, LabReportStatus, UpdateLabReportStatusRequest,
    },
};

pub async fn create(pool: &PgPool, req: &CreateLabReportRequest) -> AppResult<LabReport> {
    let report = sqlx::query_as::<_, LabReport>(
        r#"
        INSERT INTO lab_reports (
            patient_id, ordering_doctor_id, test_code, status, results, ordered_at
        )
        VALUES ($1, $2, $3, 'ordered', $4, NOW())
        RETURNING *
        "#,
    )
    .bind(req.patient_id)
    .bind(req.ordering_doctor_id)
    .bind(&req.test_code)
    .bind(&req.results)
    .fetch_one(pool)
    .await?;

    Ok(report)
}

pub async fn list(pool: &PgPool) -> AppResult<Vec<LabReport>> {
    let reports =
        sqlx::query_as::<_, LabReport>("SELECT * FROM lab_reports ORDER BY ordered_at DESC")
            .fetch_all(pool)
            .await?;
    Ok(reports)
}

pub async fn get_by_id(pool: &PgPool, id: Uuid) -> AppResult<LabReport> {
    sqlx::query_as::<_, LabReport>("SELECT * FROM lab_reports WHERE id = $1")
        .bind(id)
        .fetch_optional(pool)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("lab report {id}")))
}

pub async fn update_status(
    pool: &PgPool,
    id: Uuid,
    req: &UpdateLabReportStatusRequest,
) -> AppResult<LabReport> {
    let status = LabReportStatus::parse(&req.status)
        .ok_or_else(|| AppError::Validation(format!("invalid lab status: {}", req.status)))?;

    let completed_at = if status == LabReportStatus::Completed {
        Some(Utc::now())
    } else {
        None
    };

    let report = sqlx::query_as::<_, LabReport>(
        r#"
        UPDATE lab_reports SET
            status = $2,
            results = COALESCE($3, results),
            completed_at = COALESCE($4, completed_at),
            updated_at = NOW()
        WHERE id = $1
        RETURNING *
        "#,
    )
    .bind(id)
    .bind(status.as_str())
    .bind(&req.results)
    .bind(completed_at)
    .fetch_optional(pool)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("lab report {id}")))?;

    Ok(report)
}
