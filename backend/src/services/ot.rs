use uuid::Uuid;
use validator::Validate;

use crate::{
    error::AppResult,
    models::ot::{CreateOtCaseRequest, OtCase, UpdateOtCaseRequest},
    repositories::ot as repo,
    state::AppState,
};

pub async fn create(state: &AppState, req: CreateOtCaseRequest) -> AppResult<OtCase> {
    req.validate()?;
    repo::create(&state.db, &req).await
}

pub async fn list(state: &AppState) -> AppResult<Vec<OtCase>> {
    repo::list(&state.db).await
}

pub async fn update(state: &AppState, id: Uuid, req: UpdateOtCaseRequest) -> AppResult<OtCase> {
    req.validate()?;
    repo::update(&state.db, id, &req).await
}
