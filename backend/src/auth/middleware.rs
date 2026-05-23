use axum::{
    body::Body,
    extract::State,
    http::Request,
    middleware::Next,
    response::Response,
};

use crate::{auth::jwt::JwksValidator, auth::roles, error::AppError, state::AppState};

#[derive(Debug, Clone)]
pub struct AuthUser {
    pub sub: String,
    pub email: Option<String>,
    pub roles: Vec<String>,
}

pub async fn auth_middleware(
    State(state): State<AppState>,
    mut request: Request<Body>,
    next: Next,
) -> Result<Response, AppError> {
    if state.config.auth_disabled {
        request.extensions_mut().insert(AuthUser {
            sub: "dev-user".into(),
            email: Some("dev@localhost".into()),
            roles: roles::ALL.iter().map(|role| (*role).to_string()).collect(),
        });
        return Ok(next.run(request).await);
    }

    let auth_header = request
        .headers()
        .get(axum::http::header::AUTHORIZATION)
        .and_then(|value| value.to_str().ok())
        .ok_or_else(|| AppError::Unauthorized("missing authorization header".into()))?;

    let token = auth_header
        .strip_prefix("Bearer ")
        .ok_or_else(|| AppError::Unauthorized("invalid authorization scheme".into()))?;

    let claims = state
        .jwks
        .validate(token)
        .await
        .map_err(|err| AppError::Unauthorized(err.to_string()))?;

    request.extensions_mut().insert(AuthUser {
        sub: claims.sub.clone(),
        email: claims.email.clone(),
        roles: JwksValidator::roles_from_claims(&claims),
    });

    Ok(next.run(request).await)
}

pub fn require_roles(user: &AuthUser, allowed: &[&str]) -> Result<(), AppError> {
    if allowed.iter().any(|role| user.roles.iter().any(|r| r == role)) {
        Ok(())
    } else {
        Err(AppError::Forbidden(format!(
            "requires one of roles: {}",
            allowed.join(", ")
        )))
    }
}
