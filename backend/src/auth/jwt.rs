use std::sync::Arc;

use jsonwebtoken::{decode, decode_header, Algorithm, DecodingKey, Validation};
use reqwest::Client;
use serde::{Deserialize, Serialize};
use tokio::sync::RwLock;

use crate::config::Config;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Claims {
    pub sub: String,
    pub iss: String,
    pub aud: serde_json::Value,
    pub exp: usize,
    pub email: Option<String>,
    pub realm_access: Option<RealmAccess>,
    pub resource_access: Option<serde_json::Value>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RealmAccess {
    pub roles: Vec<String>,
}

#[derive(Debug, Deserialize)]
struct JwksResponse {
    keys: Vec<Jwk>,
}

#[derive(Debug, Deserialize)]
struct Jwk {
    kid: Option<String>,
    kty: String,
    #[serde(rename = "use")]
    _use: Option<String>,
    n: Option<String>,
    e: Option<String>,
    _alg: Option<String>,
}

pub struct JwksValidator {
    config: Arc<Config>,
    client: Client,
    keys: RwLock<Vec<(String, DecodingKey)>>,
}

impl JwksValidator {
    pub fn new(config: Arc<Config>) -> Self {
        Self {
            config,
            client: Client::new(),
            keys: RwLock::new(Vec::new()),
        }
    }

    pub async fn refresh(&self) -> anyhow::Result<()> {
        let url = self.config.jwks_url();
        let response: JwksResponse = self.client.get(url).send().await?.json().await?;
        let mut keys = Vec::new();

        for jwk in response.keys {
            if jwk.kty != "RSA" {
                continue;
            }
            let Some(kid) = jwk.kid else { continue };
            let Some(n) = jwk.n else { continue };
            let Some(e) = jwk.e else { continue };

            let decoding_key = DecodingKey::from_rsa_components(&n, &e)?;
            keys.push((kid, decoding_key));
        }

        *self.keys.write().await = keys;
        Ok(())
    }

    pub async fn validate(&self, token: &str) -> anyhow::Result<Claims> {
        if self.keys.read().await.is_empty() {
            self.refresh().await?;
        }

        let header = decode_header(token)?;
        let kid = header
            .kid
            .ok_or_else(|| anyhow::anyhow!("missing kid in token header"))?;

        let keys = self.keys.read().await;
        let decoding_key = keys
            .iter()
            .find(|(key_id, _)| key_id == &kid)
            .map(|(_, key)| key.clone())
            .ok_or_else(|| anyhow::anyhow!("unknown signing key"))?;

        let mut validation = Validation::new(Algorithm::RS256);
        validation.set_issuer(&[&self.config.keycloak_issuer]);
        validation.set_audience(&[&self.config.keycloak_audience]);
        validation.validate_exp = true;

        let token_data = decode::<Claims>(token, &decoding_key, &validation)?;
        Ok(token_data.claims)
    }

    pub fn roles_from_claims(claims: &Claims) -> Vec<String> {
        claims
            .realm_access
            .as_ref()
            .map(|access| access.roles.clone())
            .unwrap_or_default()
    }
}
