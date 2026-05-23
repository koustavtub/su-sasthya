use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use utoipa::ToSchema;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum BedStatus {
    Available,
    Maintenance,
    Reserved,
}

impl BedStatus {
    pub fn as_str(&self) -> &'static str {
        match self {
            Self::Available => "available",
            Self::Maintenance => "maintenance",
            Self::Reserved => "reserved",
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow, ToSchema)]
pub struct Bed {
    pub id: Uuid,
    pub ward: String,
    pub room_number: String,
    pub bed_number: String,
    pub status: String,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow, ToSchema)]
pub struct BedAssignment {
    pub id: Uuid,
    pub bed_id: Uuid,
    pub patient_id: Uuid,
    pub assigned_at: DateTime<Utc>,
    pub discharged_at: Option<DateTime<Utc>>,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
pub struct BedSummary {
    pub total_beds: i64,
    pub available_beds: i64,
    pub occupied_beds: i64,
    pub maintenance_beds: i64,
    pub reserved_beds: i64,
}

#[derive(Debug, Clone, Deserialize, Validate, ToSchema)]
pub struct CreateBedRequest {
    #[validate(length(min = 1, max = 64))]
    pub ward: String,
    #[validate(length(min = 1, max = 32))]
    pub room_number: String,
    #[validate(length(min = 1, max = 32))]
    pub bed_number: String,
}

#[derive(Debug, Clone, Deserialize, Validate, ToSchema)]
pub struct AssignBedRequest {
    pub patient_id: Uuid,
}
