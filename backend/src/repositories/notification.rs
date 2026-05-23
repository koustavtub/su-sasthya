use chrono::Utc;
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    error::{AppError, AppResult},
    models::notification::{EnqueueNotificationRequest, NotificationOutbox},
};

pub async fn create(
    pool: &PgPool,
    req: &EnqueueNotificationRequest,
) -> AppResult<NotificationOutbox> {
    let scheduled_at = req.scheduled_at.unwrap_or_else(Utc::now);

    let row = sqlx::query_as::<_, NotificationOutbox>(
        r#"
        INSERT INTO notification_outbox (
            patient_id, channel, template, payload, status, scheduled_at
        )
        VALUES ($1, $2, $3, $4, 'pending', $5)
        RETURNING *
        "#,
    )
    .bind(req.patient_id)
    .bind(&req.channel)
    .bind(&req.template)
    .bind(&req.payload)
    .bind(scheduled_at)
    .fetch_one(pool)
    .await?;

    Ok(row)
}

pub async fn list(pool: &PgPool) -> AppResult<Vec<NotificationOutbox>> {
    let rows = sqlx::query_as::<_, NotificationOutbox>(
        "SELECT * FROM notification_outbox ORDER BY created_at DESC",
    )
    .fetch_all(pool)
    .await?;
    Ok(rows)
}

pub async fn mark_sent(pool: &PgPool, id: Uuid) -> AppResult<()> {
    let result = sqlx::query(
        r#"
        UPDATE notification_outbox SET
            status = 'sent',
            sent_at = NOW(),
            updated_at = NOW()
        WHERE id = $1
        "#,
    )
    .bind(id)
    .execute(pool)
    .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::NotFound(format!("notification {id}")));
    }

    Ok(())
}

pub async fn mark_failed(pool: &PgPool, id: Uuid) -> AppResult<()> {
    sqlx::query(
        r#"
        UPDATE notification_outbox SET
            status = 'failed',
            updated_at = NOW()
        WHERE id = $1
        "#,
    )
    .bind(id)
    .execute(pool)
    .await?;

    Ok(())
}
