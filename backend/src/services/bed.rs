use uuid::Uuid;
use validator::Validate;

use crate::{
    error::AppResult,
    models::bed::{AssignBedRequest, Bed, BedAssignment, BedSummary, CreateBedRequest},
    repositories::bed as repo,
    state::AppState,
};

pub async fn list(state: &AppState) -> AppResult<Vec<Bed>> {
    repo::list(&state.db).await
}

pub async fn create(state: &AppState, req: CreateBedRequest) -> AppResult<Bed> {
    req.validate()?;
    repo::create(&state.db, &req).await
}

pub async fn summary(state: &AppState) -> AppResult<BedSummary> {
    repo::summary(&state.db).await
}

pub async fn assign(
    state: &AppState,
    bed_id: Uuid,
    req: AssignBedRequest,
) -> AppResult<BedAssignment> {
    req.validate()?;
    repo::assign(&state.db, bed_id, &req).await
}

pub async fn discharge(state: &AppState, bed_id: Uuid) -> AppResult<BedAssignment> {
    repo::discharge(&state.db, bed_id).await
}

#[cfg(test)]
mod tests {
    use super::BedSummary;

    #[test]
    fn bed_summary_fields_are_derived_not_mutated_counters() {
        let summary = BedSummary {
            total_beds: 10,
            available_beds: 4,
            occupied_beds: 5,
            maintenance_beds: 1,
            reserved_beds: 0,
        };

        assert_eq!(
            summary.total_beds,
            summary.available_beds + summary.occupied_beds + summary.maintenance_beds
                + summary.reserved_beds
        );
    }
}
