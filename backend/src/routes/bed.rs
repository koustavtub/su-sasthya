use axum::{
    extract::{Path, State},
    routing::{get, post},
    Extension, Json, Router,
};
use uuid::Uuid;

use crate::{
    auth::{middleware::AuthUser, require_roles, roles},
    error::AppResult,
    models::bed::{AssignBedRequest, Bed, BedAssignment, BedSummary},
    services::bed as service,
    state::AppState,
};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/beds", get(list_beds))
        .route("/beds/summary", get(bed_summary))
        .route("/beds/{id}/assign", post(assign_bed))
        .route("/beds/{id}/discharge", post(discharge_bed))
}

#[utoipa::path(
    get,
    path = "/api/v1/beds",
    responses((status = 200, description = "List beds", body = [Bed])),
    security(("bearer_auth" = [])),
    tag = "beds"
)]
pub async fn list_beds(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
) -> AppResult<Json<Vec<Bed>>> {
    Ok(Json(service::list(&state).await?))
}

#[utoipa::path(
    get,
    path = "/api/v1/beds/summary",
    responses((status = 200, description = "Derived bed counts", body = BedSummary)),
    security(("bearer_auth" = [])),
    tag = "beds"
)]
pub async fn bed_summary(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
) -> AppResult<Json<BedSummary>> {
    Ok(Json(service::summary(&state).await?))
}

#[utoipa::path(
    post,
    path = "/api/v1/beds/{id}/assign",
    params(("id" = Uuid, Path, description = "Bed ID")),
    request_body = AssignBedRequest,
    responses((status = 201, description = "Bed assigned", body = BedAssignment)),
    security(("bearer_auth" = [])),
    tag = "beds"
)]
pub async fn assign_bed(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
    Json(req): Json<AssignBedRequest>,
) -> AppResult<(axum::http::StatusCode, Json<BedAssignment>)> {
    require_roles(&user, roles::BED_WRITE)?;
    Ok((
        axum::http::StatusCode::CREATED,
        Json(service::assign(&state, id, req).await?),
    ))
}

#[utoipa::path(
    post,
    path = "/api/v1/beds/{id}/discharge",
    params(("id" = Uuid, Path, description = "Bed ID")),
    responses((status = 200, description = "Bed discharged", body = BedAssignment)),
    security(("bearer_auth" = [])),
    tag = "beds"
)]
pub async fn discharge_bed(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> AppResult<Json<BedAssignment>> {
    require_roles(&user, roles::BED_WRITE)?;
    Ok(Json(service::discharge(&state, id).await?))
}
