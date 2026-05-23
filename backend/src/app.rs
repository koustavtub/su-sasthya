use std::sync::Arc;

use axum::{
    routing::get,
    Router,
};
use tower_http::{
    cors::{Any, CorsLayer},
    trace::TraceLayer,
};
use utoipa::OpenApi;
use utoipa_swagger_ui::SwaggerUi;

use crate::{
    openapi::ApiDoc,
    routes::{api_router, health::health},
    state::AppState,
};

pub fn build_app(state: AppState) -> Router {
    let openapi = ApiDoc::openapi();

    let public = Router::new()
        .route("/health", get(health))
        .merge(SwaggerUi::new("/docs").url("/openapi.json", openapi));

    let api = api_router(state.clone());

    public
        .nest("/api/v1", api)
        .layer(CorsLayer::new().allow_origin(Any).allow_methods(Any).allow_headers(Any))
        .layer(TraceLayer::new_for_http())
}

pub async fn serve(state: AppState, config: Arc<crate::config::Config>) -> anyhow::Result<()> {
    let app = build_app(state);
    let addr = config.socket_addr()?;
    tracing::info!("listening on http://{addr}");
    tracing::info!("openapi docs at http://{addr}/docs");
    let listener = tokio::net::TcpListener::bind(addr).await?;
    axum::serve(listener, app).await?;
    Ok(())
}
