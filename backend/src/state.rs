use std::sync::Arc;

use redis::aio::ConnectionManager;
use sqlx::PgPool;

use crate::{auth::jwt::JwksValidator, config::Config};

#[derive(Clone)]
pub struct AppState {
    pub db: PgPool,
    pub redis: ConnectionManager,
    pub config: Arc<Config>,
    pub jwks: Arc<JwksValidator>,
}

impl AppState {
    pub async fn new(config: Arc<Config>) -> anyhow::Result<Self> {
        let db = sqlx::PgPool::connect(&config.database_url).await?;
        let redis_client = redis::Client::open(config.redis_url.clone())?;
        let redis = ConnectionManager::new(redis_client).await?;
        let jwks = Arc::new(JwksValidator::new(config.clone()));

        Ok(Self {
            db,
            redis,
            config,
            jwks,
        })
    }
}
