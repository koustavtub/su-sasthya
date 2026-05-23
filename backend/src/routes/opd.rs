use axum::{
    extract::{Path, Query, State},
    routing::{delete, get, patch, post},
    Extension, Json, Router,
};
use serde::Deserialize;
use uuid::Uuid;

use crate::{
    auth::{middleware::AuthUser, require_roles, roles},
    error::AppResult,
    models::opd::{
        CreateOpdAppointmentRequest, CreateOpdTicketRequest, OpdAppointment, OpdTicket,
        ServeOpdTicketRequest,
    },
    services::opd as service,
    state::AppState,
};

pub fn router() -> Router<AppState> {
    Router::new()
        .route(
            "/opd/appointments",
            post(create_appointment).get(list_appointments),
        )
        .route("/opd/appointments/{id}", delete(delete_appointment))
        .route("/opd/tickets", post(create_ticket))
        .route("/opd/tickets/{token}", get(get_ticket))
        .route("/opd/tickets/{id}/serve", patch(serve_ticket))
}

#[utoipa::path(
    post,
    path = "/api/v1/opd/appointments",
    request_body = CreateOpdAppointmentRequest,
    responses((status = 201, description = "Appointment booked", body = OpdAppointment)),
    security(("bearer_auth" = [])),
    tag = "opd"
)]
pub async fn create_appointment(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Json(req): Json<CreateOpdAppointmentRequest>,
) -> AppResult<(axum::http::StatusCode, Json<OpdAppointment>)> {
    require_roles(&user, roles::OPD_WRITE)?;
    Ok((
        axum::http::StatusCode::CREATED,
        Json(service::create_appointment(&state, req).await?),
    ))
}

#[utoipa::path(
    get,
    path = "/api/v1/opd/appointments",
    responses((status = 200, description = "List appointments", body = [OpdAppointment])),
    security(("bearer_auth" = [])),
    tag = "opd"
)]
pub async fn list_appointments(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
) -> AppResult<Json<Vec<OpdAppointment>>> {
    Ok(Json(service::list_appointments(&state).await?))
}

#[utoipa::path(
    delete,
    path = "/api/v1/opd/appointments/{id}",
    params(("id" = Uuid, Path, description = "Appointment ID")),
    responses((status = 204, description = "Appointment cancelled")),
    security(("bearer_auth" = [])),
    tag = "opd"
)]
pub async fn delete_appointment(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
) -> AppResult<axum::http::StatusCode> {
    require_roles(&user, roles::OPD_WRITE)?;
    service::delete_appointment(&state, id).await?;
    Ok(axum::http::StatusCode::NO_CONTENT)
}

#[utoipa::path(
    post,
    path = "/api/v1/opd/tickets",
    request_body = CreateOpdTicketRequest,
    responses((status = 201, description = "Offline ticket issued", body = OpdTicket)),
    security(("bearer_auth" = [])),
    tag = "opd"
)]
pub async fn create_ticket(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Json(req): Json<CreateOpdTicketRequest>,
) -> AppResult<(axum::http::StatusCode, Json<OpdTicket>)> {
    require_roles(&user, roles::OPD_WRITE)?;
    Ok((
        axum::http::StatusCode::CREATED,
        Json(service::create_ticket(&state, req).await?),
    ))
}

#[derive(Debug, Deserialize)]
pub struct GetOpdTicketQuery {
    pub hospital_id: String,
}

#[utoipa::path(
    get,
    path = "/api/v1/opd/tickets/{token}",
    params(
        ("token" = String, Path, description = "Ticket token"),
        ("hospital_id" = String, Query, description = "Hospital ID"),
    ),
    responses((status = 200, description = "Ticket details", body = OpdTicket)),
    security(("bearer_auth" = [])),
    tag = "opd"
)]
pub async fn get_ticket(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
    Path(token): Path<String>,
    Query(query): Query<GetOpdTicketQuery>,
) -> AppResult<Json<OpdTicket>> {
    Ok(Json(
        service::get_ticket_by_token(&state, &query.hospital_id, &token).await?,
    ))
}

#[utoipa::path(
    patch,
    path = "/api/v1/opd/tickets/{id}/serve",
    params(("id" = Uuid, Path, description = "Ticket ID")),
    request_body = ServeOpdTicketRequest,
    responses((status = 200, description = "Ticket served", body = OpdTicket)),
    security(("bearer_auth" = [])),
    tag = "opd"
)]
pub async fn serve_ticket(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Path(id): Path<Uuid>,
    Json(req): Json<ServeOpdTicketRequest>,
) -> AppResult<Json<OpdTicket>> {
    require_roles(&user, roles::OPD_SERVE)?;
    Ok(Json(service::serve_ticket(&state, id, req).await?))
}
