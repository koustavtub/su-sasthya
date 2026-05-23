use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use utoipa::ToSchema;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Clone, Serialize, Deserialize, FromRow, ToSchema)]
pub struct OtCase {
    pub id: Uuid,
    pub patient_id: Uuid,
    pub surgeon_id: Uuid,
    pub ot_room: String,
    pub scheduled_start: DateTime<Utc>,
    pub scheduled_end: DateTime<Utc>,
    pub procedure_name: String,
    pub status: String,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Deserialize, Validate, ToSchema)]
pub struct CreateOtCaseRequest {
    pub patient_id: Uuid,
    pub surgeon_id: Uuid,
    #[validate(length(min = 1, max = 64))]
    pub ot_room: String,
    pub scheduled_start: DateTime<Utc>,
    pub scheduled_end: DateTime<Utc>,
    #[validate(length(min = 1, max = 255))]
    pub procedure_name: String,
}

#[derive(Debug, Clone, Deserialize, Validate, ToSchema)]
pub struct UpdateOtCaseRequest {
    pub ot_room: Option<String>,
    pub scheduled_start: Option<DateTime<Utc>>,
    pub scheduled_end: Option<DateTime<Utc>>,
    pub procedure_name: Option<String>,
    pub status: Option<String>,
}
