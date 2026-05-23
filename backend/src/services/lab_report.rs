use uuid::Uuid;
use validator::Validate;

use crate::{
    error::AppResult,
    models::lab_report::{
        CreateLabReportRequest, LabReport, UpdateLabReportStatusRequest,
    },
    repositories::lab_report as repo,
    state::AppState,
};

pub async fn create(state: &AppState, req: CreateLabReportRequest) -> AppResult<LabReport> {
    req.validate()?;
    repo::create(&state.db, &req).await
}

pub async fn list(state: &AppState) -> AppResult<Vec<LabReport>> {
    repo::list(&state.db).await
}

pub async fn get(state: &AppState, id: Uuid) -> AppResult<LabReport> {
    repo::get_by_id(&state.db, id).await
}

pub async fn update_status(
    state: &AppState,
    id: Uuid,
    req: UpdateLabReportStatusRequest,
) -> AppResult<LabReport> {
    req.validate()?;
    repo::update_status(&state.db, id, &req).await
}
