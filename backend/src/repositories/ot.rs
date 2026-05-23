use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    error::{AppError, AppResult},
    models::ot::{CreateOtCaseRequest, OtCase, UpdateOtCaseRequest},
};

pub async fn create(pool: &PgPool, req: &CreateOtCaseRequest) -> AppResult<OtCase> {
    if req.scheduled_end <= req.scheduled_start {
        return Err(AppError::Validation(
            "scheduled_end must be after scheduled_start".into(),
        ));
    }

    let ot_case = sqlx::query_as::<_, OtCase>(
        r#"
        INSERT INTO ot_cases (
            patient_id, surgeon_id, ot_room, scheduled_start, scheduled_end,
            procedure_name, status
        )
        VALUES ($1, $2, $3, $4, $5, $6, 'scheduled')
        RETURNING *
        "#,
    )
    .bind(req.patient_id)
    .bind(req.surgeon_id)
    .bind(&req.ot_room)
    .bind(req.scheduled_start)
    .bind(req.scheduled_end)
    .bind(&req.procedure_name)
    .fetch_one(pool)
    .await?;

    Ok(ot_case)
}

pub async fn list(pool: &PgPool) -> AppResult<Vec<OtCase>> {
    let cases =
        sqlx::query_as::<_, OtCase>("SELECT * FROM ot_cases ORDER BY scheduled_start DESC")
            .fetch_all(pool)
            .await?;
    Ok(cases)
}

pub async fn update(pool: &PgPool, id: Uuid, req: &UpdateOtCaseRequest) -> AppResult<OtCase> {
    let existing = sqlx::query_as::<_, OtCase>("SELECT * FROM ot_cases WHERE id = $1")
        .bind(id)
        .fetch_optional(pool)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("ot case {id}")))?;

    let ot_case = sqlx::query_as::<_, OtCase>(
        r#"
        UPDATE ot_cases SET
            ot_room = $2,
            scheduled_start = $3,
            scheduled_end = $4,
            procedure_name = $5,
            status = $6,
            updated_at = NOW()
        WHERE id = $1
        RETURNING *
        "#,
    )
    .bind(id)
    .bind(req.ot_room.as_ref().unwrap_or(&existing.ot_room))
    .bind(req.scheduled_start.unwrap_or(existing.scheduled_start))
    .bind(req.scheduled_end.unwrap_or(existing.scheduled_end))
    .bind(req.procedure_name.as_ref().unwrap_or(&existing.procedure_name))
    .bind(req.status.as_ref().unwrap_or(&existing.status))
    .fetch_one(pool)
    .await?;

    Ok(ot_case)
}
