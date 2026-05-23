use uuid::Uuid;
use validator::Validate;

use crate::{
    error::AppResult,
    models::doctor::{
        BatchShiftUploadRequest, BatchShiftUploadResponse, CreateDoctorRequest,
        CreateDoctorShiftRequest, Doctor, DoctorDetail, DoctorOpdShift, DoctorOpdShiftDetail,
        RefHospital, UpdateDoctorRequest, UpdateDoctorShiftRequest,
    },
    repositories::doctor as repo,
    state::AppState,
};

pub async fn create(state: &AppState, req: CreateDoctorRequest) -> AppResult<DoctorDetail> {
    req.validate()?;
    repo::create(&state.db, &req).await
}

pub async fn list(state: &AppState) -> AppResult<Vec<Doctor>> {
    repo::list(&state.db).await
}

pub async fn get(state: &AppState, id: Uuid) -> AppResult<DoctorDetail> {
    repo::get_detail(&state.db, id).await
}

pub async fn update(state: &AppState, id: Uuid, req: UpdateDoctorRequest) -> AppResult<DoctorDetail> {
    req.validate()?;
    repo::update(&state.db, id, &req).await
}

pub async fn list_hospitals(state: &AppState) -> AppResult<Vec<RefHospital>> {
    repo::list_hospitals(&state.db).await
}

pub async fn list_shifts(
    state: &AppState,
    doctor_id: Option<Uuid>,
    hospital_id: Option<String>,
) -> AppResult<Vec<DoctorOpdShiftDetail>> {
    repo::list_shifts(
        &state.db,
        doctor_id,
        hospital_id.as_deref(),
    )
    .await
}

pub async fn list_shifts_for_doctor(state: &AppState, doctor_id: Uuid) -> AppResult<Vec<DoctorOpdShift>> {
    repo::list_shifts_for_doctor(&state.db, doctor_id).await
}

pub async fn create_shift(
    state: &AppState,
    doctor_id: Uuid,
    req: CreateDoctorShiftRequest,
) -> AppResult<DoctorOpdShift> {
    req.validate()?;
    repo::create_shift(&state.db, doctor_id, &req).await
}

pub async fn update_shift(
    state: &AppState,
    doctor_id: Uuid,
    shift_id: Uuid,
    req: UpdateDoctorShiftRequest,
) -> AppResult<DoctorOpdShift> {
    req.validate()?;
    repo::update_shift(&state.db, doctor_id, shift_id, &req).await
}

pub async fn delete_shift(state: &AppState, doctor_id: Uuid, shift_id: Uuid) -> AppResult<()> {
    repo::delete_shift(&state.db, doctor_id, shift_id).await
}

pub async fn batch_upload_shifts(
    state: &AppState,
    req: BatchShiftUploadRequest,
) -> AppResult<BatchShiftUploadResponse> {
    repo::batch_upload_shifts(&state.db, &req.rows).await
}
