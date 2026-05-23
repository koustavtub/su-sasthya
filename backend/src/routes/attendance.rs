use axum::{
    extract::State,
    routing::{get, post},
    Extension, Json, Router,
};

use crate::{
    auth::{middleware::AuthUser, require_roles, roles},
    error::AppResult,
    models::attendance::{CheckInRequest, CheckOutRequest, StaffAttendance},
    services::attendance as service,
    state::AppState,
};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/attendance", get(list_attendance))
        .route("/attendance/check-in", post(check_in))
        .route("/attendance/check-out", post(check_out))
}

#[utoipa::path(
    get,
    path = "/api/v1/attendance",
    responses((status = 200, description = "List attendance records", body = [StaffAttendance])),
    security(("bearer_auth" = [])),
    tag = "attendance"
)]
pub async fn list_attendance(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
) -> AppResult<Json<Vec<StaffAttendance>>> {
    Ok(Json(service::list(&state).await?))
}

#[utoipa::path(
    post,
    path = "/api/v1/attendance/check-in",
    request_body = CheckInRequest,
    responses((status = 201, description = "Checked in", body = StaffAttendance)),
    security(("bearer_auth" = [])),
    tag = "attendance"
)]
pub async fn check_in(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Json(req): Json<CheckInRequest>,
) -> AppResult<(axum::http::StatusCode, Json<StaffAttendance>)> {
    require_roles(&user, roles::ATTENDANCE_WRITE)?;
    Ok((
        axum::http::StatusCode::CREATED,
        Json(service::check_in(&state, req).await?),
    ))
}

#[utoipa::path(
    post,
    path = "/api/v1/attendance/check-out",
    request_body = CheckOutRequest,
    responses((status = 200, description = "Checked out", body = StaffAttendance)),
    security(("bearer_auth" = [])),
    tag = "attendance"
)]
pub async fn check_out(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Json(req): Json<CheckOutRequest>,
) -> AppResult<Json<StaffAttendance>> {
    require_roles(&user, roles::ATTENDANCE_WRITE)?;
    Ok(Json(service::check_out(&state, req).await?))
}
