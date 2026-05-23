use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use utoipa::ToSchema;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Clone, Serialize, Deserialize, FromRow, ToSchema)]
pub struct NotificationOutbox {
    pub id: Uuid,
    pub patient_id: Option<Uuid>,
    pub channel: String,
    pub template: String,
    pub payload: serde_json::Value,
    pub status: String,
    pub scheduled_at: DateTime<Utc>,
    pub sent_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Deserialize, Validate, ToSchema)]
pub struct EnqueueNotificationRequest {
    pub patient_id: Option<Uuid>,
    #[validate(length(min = 1, max = 32))]
    pub channel: String,
    #[validate(length(min = 1, max = 128))]
    pub template: String,
    pub payload: serde_json::Value,
    pub scheduled_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NotificationJob {
    pub outbox_id: Uuid,
    pub channel: String,
    pub template: String,
    pub payload: serde_json::Value,
}
