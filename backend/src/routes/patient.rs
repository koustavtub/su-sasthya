use axum::{
    extract::{Path, State},
    routing::{get, post},
    Extension, Json, Router,
};
use uuid::Uuid;

use crate::{
    auth::{middleware::AuthUser, require_roles, roles},
    error::AppResult,
    models::patient::{CreatePatientRequest, Patient, UpdatePatientRequest},
    services::patient as service,
    state::AppState,
};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/patients", post(create_patient).get(list_patients))
        .route(
            "/patients/{id}",
            get(get_patient).put(update_patient),
        )
}

#[utoipa::path(
    post,
    path = "/api/v1/patients",
    request_body = CreatePatientRequest,
    responses(
        (status = 201, description = "Patient created", body = Patient),
        (status = 409, description = "Duplicate MRN")
    ),
    security(("bearer_auth" = [])),
    tag = "patients"
)]
pub async fn create_patient(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Json(req): Json<CreatePatientRequest>,
) -> AppResult<(axum::http::StatusCode, Json<Patient>)> {
    require_roles(&user, roles::PATIENT_WRITE)?;
    let patient = service::create(&state, req).await?;
    Ok((axum::http::StatusCode::CREATED, Json(patient)))
}

#[utoipa::path(
    get,
    path = "/api/v1/patients",
    responses((status = 200, description = "List patients", body = [Patient])),
    security(("bearer_auth" = [])),
    tag = "patients"
)]
pub async fn list_patients(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
) -> AppResult<Json<Vec<Patient>>> {
    Ok(Json(service::list(&state).await?))
}

#[utoipa::path(
    get,
    path = "/api/v1/patients/{id}",
    params(("id" = Uuid, Path, description = "Patient ID")),
    responses(
        (status = 200, description = "Patient details", body = Patient),
        (status = 404, description = "Not found")
    ),
    security(("bearer_auth" = [])),
    tag = "patients"
)]
pub async fn get_patient(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> AppResult<Json<Patient>> {
    Ok(Json(service::get(&state, id).await?))
}

#[utoipa::path(
    put,
    path = "/api/v1/patients/{id}",
    params(("id" = Uuid, Path, description = "Patient ID")),
    request_body = UpdatePatientRequest,
    responses((status = 200, description = "Patient updated", body = Patient)),
    security(("bearer_auth" = [])),
    tag = "patients"
)]
pub async fn update_patient(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
    Json(req): Json<UpdatePatientRequest>,
) -> AppResult<Json<Patient>> {
    require_roles(&user, roles::PATIENT_WRITE)?;
    Ok(Json(service::update(&state, id, req).await?))
}
