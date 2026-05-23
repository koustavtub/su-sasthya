use axum::{
    extract::{Path, State},
    routing::{patch, post},
    Extension, Json, Router,
};
use uuid::Uuid;

use crate::{
    auth::{middleware::AuthUser, require_roles, roles},
    error::AppResult,
    models::ot::{CreateOtCaseRequest, OtCase, UpdateOtCaseRequest},
    services::ot as service,
    state::AppState,
};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/ot/cases", post(create_ot_case).get(list_ot_cases))
        .route("/ot/cases/{id}", patch(update_ot_case))
}

#[utoipa::path(
    post,
    path = "/api/v1/ot/cases",
    request_body = CreateOtCaseRequest,
    responses((status = 201, description = "OT case scheduled", body = OtCase)),
    security(("bearer_auth" = [])),
    tag = "ot"
)]
pub async fn create_ot_case(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Json(req): Json<CreateOtCaseRequest>,
) -> AppResult<(axum::http::StatusCode, Json<OtCase>)> {
    require_roles(&user, roles::OT_WRITE)?;
    Ok((
        axum::http::StatusCode::CREATED,
        Json(service::create(&state, req).await?),
    ))
}

#[utoipa::path(
    get,
    path = "/api/v1/ot/cases",
    responses((status = 200, description = "List OT cases", body = [OtCase])),
    security(("bearer_auth" = [])),
    tag = "ot"
)]
pub async fn list_ot_cases(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
) -> AppResult<Json<Vec<OtCase>>> {
    Ok(Json(service::list(&state).await?))
}

#[utoipa::path(
    patch,
    path = "/api/v1/ot/cases/{id}",
    params(("id" = Uuid, Path, description = "OT case ID")),
    request_body = UpdateOtCaseRequest,
    responses((status = 200, description = "OT case updated", body = OtCase)),
    security(("bearer_auth" = [])),
    tag = "ot"
)]
pub async fn update_ot_case(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
    Json(req): Json<UpdateOtCaseRequest>,
) -> AppResult<Json<OtCase>> {
    require_roles(&user, roles::OT_WRITE)?;
    Ok(Json(service::update(&state, id, req).await?))
}
