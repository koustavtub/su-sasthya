use uuid::Uuid;
use validator::Validate;

use crate::{
    error::AppResult,
    models::patient::{CreatePatientRequest, Patient, UpdatePatientRequest},
    repositories::patient as repo,
    state::AppState,
};

pub async fn create(state: &AppState, req: CreatePatientRequest) -> AppResult<Patient> {
    req.validate()?;
    repo::create(&state.db, &req).await
}

pub async fn list(state: &AppState) -> AppResult<Vec<Patient>> {
    repo::list(&state.db).await
}

pub async fn get(state: &AppState, id: Uuid) -> AppResult<Patient> {
    repo::get_by_id(&state.db, id).await
}

pub async fn update(state: &AppState, id: Uuid, req: UpdatePatientRequest) -> AppResult<Patient> {
    req.validate()?;
    repo::update(&state.db, id, &req).await
}
