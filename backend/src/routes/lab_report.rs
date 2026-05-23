use axum::{
    extract::{Path, State},
    routing::{get, patch, post},
    Extension, Json, Router,
};
use uuid::Uuid;

use crate::{
    auth::{middleware::AuthUser, require_roles, roles},
    error::AppResult,
    models::lab_report::{
        CreateLabReportRequest, LabReport, UpdateLabReportStatusRequest,
    },
    services::lab_report as service,
    state::AppState,
};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/lab-reports", post(create_lab_report).get(list_lab_reports))
        .route(
            "/lab-reports/{id}",
            get(get_lab_report),
        )
        .route(
            "/lab-reports/{id}/status",
            patch(update_lab_report_status),
        )
}

#[utoipa::path(
    post,
    path = "/api/v1/lab-reports",
    request_body = CreateLabReportRequest,
    responses((status = 201, description = "Lab report created", body = LabReport)),
    security(("bearer_auth" = [])),
    tag = "labs"
)]
pub async fn create_lab_report(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Json(req): Json<CreateLabReportRequest>,
) -> AppResult<(axum::http::StatusCode, Json<LabReport>)> {
    require_roles(&user, roles::LAB_WRITE)?;
    Ok((
        axum::http::StatusCode::CREATED,
        Json(service::create(&state, req).await?),
    ))
}

#[utoipa::path(
    get,
    path = "/api/v1/lab-reports",
    responses((status = 200, description = "List lab reports", body = [LabReport])),
    security(("bearer_auth" = [])),
    tag = "labs"
)]
pub async fn list_lab_reports(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
) -> AppResult<Json<Vec<LabReport>>> {
    Ok(Json(service::list(&state).await?))
}

#[utoipa::path(
    get,
    path = "/api/v1/lab-reports/{id}",
    params(("id" = Uuid, Path, description = "Lab report ID")),
    responses((status = 200, description = "Lab report details", body = LabReport)),
    security(("bearer_auth" = [])),
    tag = "labs"
)]
pub async fn get_lab_report(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> AppResult<Json<LabReport>> {
    Ok(Json(service::get(&state, id).await?))
}

#[utoipa::path(
    patch,
    path = "/api/v1/lab-reports/{id}/status",
    params(("id" = Uuid, Path, description = "Lab report ID")),
    request_body = UpdateLabReportStatusRequest,
    responses((status = 200, description = "Lab report status updated", body = LabReport)),
    security(("bearer_auth" = [])),
    tag = "labs"
)]
pub async fn update_lab_report_status(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
    Json(req): Json<UpdateLabReportStatusRequest>,
) -> AppResult<Json<LabReport>> {
    require_roles(&user, roles::LAB_WRITE)?;
    Ok(Json(service::update_status(&state, id, req).await?))
}
