pub mod attendance;
pub mod bed;
pub mod doctor;
pub mod health;
pub mod lab_report;
pub mod notification;
pub mod opd;
pub mod ot;
pub mod patient;

use axum::{middleware, Router};

use crate::{auth::middleware::auth_middleware, state::AppState};

pub fn api_router(state: AppState) -> Router {
    Router::new()
        .merge(patient::router())
        .merge(doctor::router())
        .merge(lab_report::router())
        .merge(bed::router())
        .merge(attendance::router())
        .merge(notification::router())
        .merge(opd::router())
        .merge(ot::router())
        .layer(middleware::from_fn_with_state(state.clone(), auth_middleware))
        .with_state(state)
}
