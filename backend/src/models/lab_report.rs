use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use utoipa::ToSchema;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq, ToSchema)]
#[serde(rename_all = "snake_case")]
pub enum LabReportStatus {
    Ordered,
    InProgress,
    Completed,
    Cancelled,
}

impl LabReportStatus {
    pub fn as_str(&self) -> &'static str {
        match self {
            Self::Ordered => "ordered",
            Self::InProgress => "in_progress",
            Self::Completed => "completed",
            Self::Cancelled => "cancelled",
        }
    }

    pub fn parse(value: &str) -> Option<Self> {
        match value {
            "ordered" => Some(Self::Ordered),
            "in_progress" => Some(Self::InProgress),
            "completed" => Some(Self::Completed),
            "cancelled" => Some(Self::Cancelled),
            _ => None,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow, ToSchema)]
pub struct LabReport {
    pub id: Uuid,
    pub patient_id: Uuid,
    pub ordering_doctor_id: Option<Uuid>,
    pub test_code: String,
    pub status: String,
    pub results: Option<serde_json::Value>,
    pub ordered_at: DateTime<Utc>,
    pub completed_at: Option<DateTime<Utc>>,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Deserialize, Validate, ToSchema)]
pub struct CreateLabReportRequest {
    pub patient_id: Uuid,
    pub ordering_doctor_id: Option<Uuid>,
    #[validate(length(min = 1, max = 64))]
    pub test_code: String,
    pub results: Option<serde_json::Value>,
}

#[derive(Debug, Clone, Deserialize, Validate, ToSchema)]
pub struct UpdateLabReportStatusRequest {
    #[validate(length(min = 1, max = 32))]
    pub status: String,
    pub results: Option<serde_json::Value>,
}
