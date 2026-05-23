use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use utoipa::ToSchema;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Clone, Serialize, Deserialize, FromRow, ToSchema)]
pub struct OpdAppointment {
    pub id: Uuid,
    pub patient_id: Uuid,
    pub doctor_id: Uuid,
    pub slot_start: DateTime<Utc>,
    pub slot_end: DateTime<Utc>,
    pub status: String,
    pub appointment_type: String,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow, ToSchema)]
pub struct OpdTicket {
    pub id: Uuid,
    pub patient_id: Uuid,
    pub hospital_id: String,
    pub doctor_id: Option<Uuid>,
    pub token: String,
    pub qr_payload: String,
    pub queue_number: i32,
    pub status: String,
    pub issued_at: DateTime<Utc>,
    pub served_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Deserialize, Validate, ToSchema)]
pub struct CreateOpdAppointmentRequest {
    pub patient_id: Uuid,
    pub doctor_id: Uuid,
    pub slot_start: DateTime<Utc>,
    pub slot_end: DateTime<Utc>,
}

#[derive(Debug, Clone, Deserialize, Validate, ToSchema)]
pub struct CreateOpdTicketRequest {
    pub patient_id: Uuid,
    #[validate(length(min = 1, max = 64))]
    pub hospital_id: String,
    pub doctor_id: Option<Uuid>,
}

#[derive(Debug, Clone, Deserialize, Validate, ToSchema)]
pub struct ServeOpdTicketRequest {
    #[validate(length(min = 1, max = 32))]
    pub status: String,
}
