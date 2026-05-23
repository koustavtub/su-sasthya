use axum::{
    extract::{Path, Query, State},
    routing::{get, patch, post},
    Extension, Json, Router,
};
use serde::Deserialize;
use uuid::Uuid;

use crate::{
    auth::{middleware::AuthUser, require_roles, roles},
    error::AppResult,
    models::doctor::{
        BatchShiftUploadRequest, BatchShiftUploadResponse, CreateDoctorRequest,
        CreateDoctorShiftRequest, Doctor, DoctorDetail, DoctorOpdShift, DoctorOpdShiftDetail,
        RefHospital, UpdateDoctorRequest, UpdateDoctorShiftRequest,
    },
    services::doctor as service,
    state::AppState,
};

#[derive(Debug, Deserialize)]
pub struct ShiftListQuery {
    pub doctor_id: Option<Uuid>,
    pub hospital_id: Option<String>,
}

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/reference/hospitals", get(list_hospitals))
        .route("/doctors/shifts", get(list_all_shifts))
        .route("/doctors/shifts/batch", post(batch_upload_shifts))
        .route("/doctors", post(create_doctor).get(list_doctors))
        .route(
            "/doctors/{id}",
            get(get_doctor).patch(update_doctor),
        )
        .route(
            "/doctors/{id}/shifts",
            get(list_doctor_shifts).post(create_doctor_shift),
        )
        .route(
            "/doctors/{id}/shifts/{shift_id}",
            patch(update_doctor_shift).delete(delete_doctor_shift),
        )
}

#[utoipa::path(
    get,
    path = "/api/v1/reference/hospitals",
    responses((status = 200, description = "List hospitals", body = [RefHospital])),
    security(("bearer_auth" = [])),
    tag = "reference"
)]
pub async fn list_hospitals(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
) -> AppResult<Json<Vec<RefHospital>>> {
    Ok(Json(service::list_hospitals(&state).await?))
}

#[utoipa::path(
    post,
    path = "/api/v1/doctors",
    request_body = CreateDoctorRequest,
    responses((status = 201, description = "Doctor created", body = DoctorDetail)),
    security(("bearer_auth" = [])),
    tag = "doctors"
)]
pub async fn create_doctor(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Json(req): Json<CreateDoctorRequest>,
) -> AppResult<(axum::http::StatusCode, Json<DoctorDetail>)> {
    require_roles(&user, roles::DOCTOR_ADMIN)?;
    Ok((
        axum::http::StatusCode::CREATED,
        Json(service::create(&state, req).await?),
    ))
}

#[utoipa::path(
    get,
    path = "/api/v1/doctors",
    responses((status = 200, description = "List doctors", body = [Doctor])),
    security(("bearer_auth" = [])),
    tag = "doctors"
)]
pub async fn list_doctors(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
) -> AppResult<Json<Vec<Doctor>>> {
    Ok(Json(service::list(&state).await?))
}

#[utoipa::path(
    get,
    path = "/api/v1/doctors/{id}",
    params(("id" = Uuid, Path, description = "Doctor ID")),
    responses((status = 200, description = "Doctor detail", body = DoctorDetail)),
    security(("bearer_auth" = [])),
    tag = "doctors"
)]
pub async fn get_doctor(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> AppResult<Json<DoctorDetail>> {
    Ok(Json(service::get(&state, id).await?))
}

#[utoipa::path(
    patch,
    path = "/api/v1/doctors/{id}",
    params(("id" = Uuid, Path, description = "Doctor ID")),
    request_body = UpdateDoctorRequest,
    responses((status = 200, description = "Doctor updated", body = DoctorDetail)),
    security(("bearer_auth" = [])),
    tag = "doctors"
)]
pub async fn update_doctor(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
    Json(req): Json<UpdateDoctorRequest>,
) -> AppResult<Json<DoctorDetail>> {
    require_roles(&user, roles::DOCTOR_ADMIN)?;
    Ok(Json(service::update(&state, id, req).await?))
}

#[utoipa::path(
    get,
    path = "/api/v1/doctors/shifts",
    responses((status = 200, description = "List OPD shifts", body = [DoctorOpdShiftDetail])),
    security(("bearer_auth" = [])),
    tag = "doctors"
)]
pub async fn list_all_shifts(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
    Query(query): Query<ShiftListQuery>,
) -> AppResult<Json<Vec<DoctorOpdShiftDetail>>> {
    Ok(Json(
        service::list_shifts(&state, query.doctor_id, query.hospital_id).await?,
    ))
}

#[utoipa::path(
    post,
    path = "/api/v1/doctors/shifts/batch",
    request_body = BatchShiftUploadRequest,
    responses((status = 200, description = "Batch shift upload result", body = BatchShiftUploadResponse)),
    security(("bearer_auth" = [])),
    tag = "doctors"
)]
pub async fn batch_upload_shifts(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Json(req): Json<BatchShiftUploadRequest>,
) -> AppResult<Json<BatchShiftUploadResponse>> {
    require_roles(&user, roles::DOCTOR_ADMIN)?;
    Ok(Json(service::batch_upload_shifts(&state, req).await?))
}

pub async fn list_doctor_shifts(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> AppResult<Json<Vec<DoctorOpdShift>>> {
    Ok(Json(service::list_shifts_for_doctor(&state, id).await?))
}

pub async fn create_doctor_shift(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
    Json(req): Json<CreateDoctorShiftRequest>,
) -> AppResult<(axum::http::StatusCode, Json<DoctorOpdShift>)> {
    require_roles(&user, roles::DOCTOR_ADMIN)?;
    Ok((
        axum::http::StatusCode::CREATED,
        Json(service::create_shift(&state, id, req).await?),
    ))
}

pub async fn update_doctor_shift(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Path((id, shift_id)): Path<(Uuid, Uuid)>,
    Json(req): Json<UpdateDoctorShiftRequest>,
) -> AppResult<Json<DoctorOpdShift>> {
    require_roles(&user, roles::DOCTOR_ADMIN)?;
    Ok(Json(service::update_shift(&state, id, shift_id, req).await?))
}

pub async fn delete_doctor_shift(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Path((id, shift_id)): Path<(Uuid, Uuid)>,
) -> AppResult<axum::http::StatusCode> {
    require_roles(&user, roles::DOCTOR_ADMIN)?;
    service::delete_shift(&state, id, shift_id).await?;
    Ok(axum::http::StatusCode::NO_CONTENT)
}
