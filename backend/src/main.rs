use std::sync::Arc;

use hospital_backend::{app, config::Config, db, state::AppState, workers::notifications};
use tracing_subscriber::{layer::SubscriberExt, util::SubscriberInitExt, EnvFilter};

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    let config = Arc::new(Config::from_env()?);

    tracing_subscriber::registry()
        .with(EnvFilter::new(config.rust_log.clone()))
        .with(tracing_subscriber::fmt::layer())
        .init();

    let state = AppState::new(config.clone()).await?;

    if !config.auth_disabled {
        state.jwks.refresh().await?;
    } else {
        tracing::warn!("AUTH_DISABLED=true — JWT validation bypassed for development");
    }

    db::run_migrations(&state.db).await?;
    tracing::info!("database migrations applied");

    tokio::spawn(notifications::run_notification_worker(state.clone()));

    app::serve(state, config).await
}
