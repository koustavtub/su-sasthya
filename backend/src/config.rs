use std::net::SocketAddr;

use serde::Deserialize;

#[derive(Debug, Clone, Deserialize)]
pub struct Config {
    pub database_url: String,
    pub redis_url: String,
    pub host: String,
    pub port: u16,
    pub keycloak_issuer: String,
    pub keycloak_audience: String,
    pub keycloak_jwks_url: Option<String>,
    pub auth_disabled: bool,
    pub rust_log: String,
}

impl Config {
    pub fn from_env() -> anyhow::Result<Self> {
        dotenvy::dotenv().ok();

        Ok(Self {
            database_url: env_var("DATABASE_URL")?,
            redis_url: env_var("REDIS_URL")?,
            host: env_var_or("HOST", "0.0.0.0".into()),
            port: env_var_or("PORT", "8080".into()).parse()?,
            keycloak_issuer: env_var_or(
                "KEYCLOAK_ISSUER",
                "http://localhost:8081/realms/hospital".into(),
            ),
            keycloak_audience: env_var_or("KEYCLOAK_AUDIENCE", "hospital-api".into()),
            keycloak_jwks_url: std::env::var("KEYCLOAK_JWKS_URL").ok(),
            auth_disabled: env_var_or("AUTH_DISABLED", "false".into())
                .parse()
                .unwrap_or(false),
            rust_log: env_var_or("RUST_LOG", "hospital_backend=debug,tower_http=info".into()),
        })
    }

    pub fn socket_addr(&self) -> anyhow::Result<SocketAddr> {
        Ok(format!("{}:{}", self.host, self.port).parse()?)
    }

    pub fn jwks_url(&self) -> String {
        self.keycloak_jwks_url.clone().unwrap_or_else(|| {
            format!(
                "{}/protocol/openid-connect/certs",
                self.keycloak_issuer.trim_end_matches('/')
            )
        })
    }
}

fn env_var(key: &str) -> anyhow::Result<String> {
    std::env::var(key).map_err(|_| anyhow::anyhow!("missing env var: {key}"))
}

fn env_var_or(key: &str, default: String) -> String {
    std::env::var(key).unwrap_or(default)
}
