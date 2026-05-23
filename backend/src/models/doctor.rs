use chrono::{DateTime, NaiveTime, Utc};
use serde::{Deserialize, Serialize};
use sqlx::FromRow;
use utoipa::ToSchema;
use uuid::Uuid;
use validator::Validate;

#[derive(Debug, Clone, Serialize, Deserialize, FromRow, ToSchema)]
pub struct Doctor {
    pub id: Uuid,
    pub employee_code: String,
    pub first_name: String,
    pub last_name: String,
    pub department: String,
    pub specialization: Option<String>,
    /// Primary qualification code, e.g. "MD", "MS", "DNB"
    pub degree: Option<String>,
    pub license_no: Option<String>,
    pub is_active: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow, ToSchema)]
pub struct DoctorHospitalInfo {
    pub hospital_id: String,
    pub hospital_name: String,
    pub is_primary: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
pub struct DoctorDetail {
    #[serde(flatten)]
    pub doctor: Doctor,
    pub hospitals: Vec<DoctorHospitalInfo>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow, ToSchema)]
pub struct DoctorOpdShift {
    pub id: Uuid,
    pub doctor_id: Uuid,
    pub hospital_id: String,
    pub day_of_week: i16,
    pub start_time: NaiveTime,
    pub end_time: NaiveTime,
    pub slot_minutes: i16,
    pub max_patients: Option<i16>,
    pub is_active: bool,
    pub created_at: DateTime<Utc>,
    pub updated_at: DateTime<Utc>,
}

#[derive(Debug, Clone, Serialize, Deserialize, ToSchema)]
pub struct DoctorOpdShiftDetail {
    #[serde(flatten)]
    pub shift: DoctorOpdShift,
    pub doctor_name: String,
    pub employee_code: String,
    pub hospital_name: String,
}

#[derive(Debug, Clone, Deserialize, Validate, ToSchema)]
pub struct CreateDoctorShiftRequest {
    pub hospital_id: String,
    #[validate(range(min = 0, max = 6))]
    pub day_of_week: i16,
    pub start_time: NaiveTime,
    pub end_time: NaiveTime,
    #[validate(range(min = 5, max = 120))]
    pub slot_minutes: Option<i16>,
    pub max_patients: Option<i16>,
}

#[derive(Debug, Clone, Deserialize, Validate, ToSchema)]
pub struct UpdateDoctorShiftRequest {
    pub hospital_id: Option<String>,
    pub day_of_week: Option<i16>,
    pub start_time: Option<NaiveTime>,
    pub end_time: Option<NaiveTime>,
    pub slot_minutes: Option<i16>,
    pub max_patients: Option<i16>,
    pub is_active: Option<bool>,
}

#[derive(Debug, Clone, Deserialize, Validate, ToSchema)]
pub struct CreateDoctorRequest {
    #[validate(length(min = 1, max = 32))]
    pub employee_code: String,
    #[validate(length(min = 1, max = 100))]
    pub first_name: String,
    #[validate(length(min = 1, max = 100))]
    pub last_name: String,
    #[validate(length(min = 1, max = 100))]
    pub department: String,
    pub specialization: Option<String>,
    pub degree: Option<String>,
    pub license_no: Option<String>,
    #[validate(length(min = 1, message = "at least one hospital is required"))]
    pub hospital_ids: Vec<String>,
    pub primary_hospital_id: Option<String>,
    pub shifts: Option<Vec<CreateDoctorShiftRequest>>,
}

#[derive(Debug, Clone, Deserialize, Validate, ToSchema)]
pub struct UpdateDoctorRequest {
    pub first_name: Option<String>,
    pub last_name: Option<String>,
    pub department: Option<String>,
    pub specialization: Option<String>,
    pub degree: Option<String>,
    pub license_no: Option<String>,
    pub is_active: Option<bool>,
    pub hospital_ids: Option<Vec<String>>,
    pub primary_hospital_id: Option<String>,
}

#[derive(Debug, Clone, Deserialize, ToSchema)]
pub struct BatchShiftRow {
    pub employee_code: Option<String>,
    pub doctor_id: Option<Uuid>,
    pub hospital_id: String,
    pub day_of_week: i16,
    pub start_time: NaiveTime,
    pub end_time: NaiveTime,
    pub slot_minutes: Option<i16>,
    pub max_patients: Option<i16>,
}

#[derive(Debug, Clone, Deserialize, ToSchema)]
pub struct BatchShiftUploadRequest {
    pub rows: Vec<BatchShiftRow>,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
pub struct BatchShiftUploadError {
    pub row: usize,
    pub message: String,
}

#[derive(Debug, Clone, Serialize, ToSchema)]
pub struct BatchShiftUploadResponse {
    pub created: usize,
    pub failed: usize,
    pub errors: Vec<BatchShiftUploadError>,
}

#[derive(Debug, Clone, Serialize, Deserialize, FromRow, ToSchema)]
pub struct RefHospital {
    pub id: String,
    pub name: String,
    pub short_name: Option<String>,
    pub district: String,
    #[sqlx(rename = "type")]
    pub r#type: String,
}
