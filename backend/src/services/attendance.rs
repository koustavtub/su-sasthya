use validator::Validate;

use crate::{
    error::AppResult,
    models::attendance::{CheckInRequest, CheckOutRequest, StaffAttendance},
    repositories::attendance as repo,
    state::AppState,
};

pub async fn list(state: &AppState) -> AppResult<Vec<StaffAttendance>> {
    repo::list(&state.db).await
}

pub async fn check_in(state: &AppState, req: CheckInRequest) -> AppResult<StaffAttendance> {
    req.validate()?;
    repo::check_in(&state.db, &req).await
}

pub async fn check_out(state: &AppState, req: CheckOutRequest) -> AppResult<StaffAttendance> {
    req.validate()?;
    repo::check_out(&state.db, &req).await
}
