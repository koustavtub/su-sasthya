use axum::{
    extract::State,
    routing::{get, post},
    Extension, Json, Router,
};

use crate::{
    auth::{middleware::AuthUser, require_roles, roles},
    error::AppResult,
    models::notification::{EnqueueNotificationRequest, NotificationOutbox},
    services::notification as service,
    state::AppState,
};

pub fn router() -> Router<AppState> {
    Router::new()
        .route("/notifications/enqueue", post(enqueue_notification))
        .route("/notifications", get(list_notifications))
}

#[utoipa::path(
    post,
    path = "/api/v1/notifications/enqueue",
    request_body = EnqueueNotificationRequest,
    responses((status = 201, description = "Notification enqueued", body = NotificationOutbox)),
    security(("bearer_auth" = [])),
    tag = "notifications"
)]
pub async fn enqueue_notification(
    State(state): State<AppState>,
    Extension(user): Extension<AuthUser>,
    Json(req): Json<EnqueueNotificationRequest>,
) -> AppResult<(axum::http::StatusCode, Json<NotificationOutbox>)> {
    require_roles(&user, roles::NOTIFICATION_WRITE)?;
    Ok((
        axum::http::StatusCode::CREATED,
        Json(service::enqueue(&state, req).await?),
    ))
}

#[utoipa::path(
    get,
    path = "/api/v1/notifications",
    responses((status = 200, description = "List notifications", body = [NotificationOutbox])),
    security(("bearer_auth" = [])),
    tag = "notifications"
)]
pub async fn list_notifications(
    State(state): State<AppState>,
    Extension(_user): Extension<AuthUser>,
) -> AppResult<Json<Vec<NotificationOutbox>>> {
    Ok(Json(service::list(&state).await?))
}
