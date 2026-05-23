use uuid::Uuid;
use validator::Validate;

use crate::{
    error::AppResult,
    models::opd::{
        CreateOpdAppointmentRequest, CreateOpdTicketRequest, OpdAppointment, OpdTicket,
        ServeOpdTicketRequest,
    },
    repositories::opd as repo,
    state::AppState,
};

pub async fn create_appointment(
    state: &AppState,
    req: CreateOpdAppointmentRequest,
) -> AppResult<OpdAppointment> {
    req.validate()?;
    repo::create_appointment(&state.db, &req).await
}

pub async fn list_appointments(state: &AppState) -> AppResult<Vec<OpdAppointment>> {
    repo::list_appointments(&state.db).await
}

pub async fn delete_appointment(state: &AppState, id: Uuid) -> AppResult<()> {
    repo::delete_appointment(&state.db, id).await
}

pub async fn create_ticket(
    state: &AppState,
    req: CreateOpdTicketRequest,
) -> AppResult<OpdTicket> {
    req.validate()?;

    let queue_number = repo::next_queue_number(&state.db, &req.hospital_id).await?;
    let token = format!("{queue_number:04}");
    let qr_payload = serde_json::json!({
        "patient_id": req.patient_id,
        "token": token,
    })
    .to_string();

    repo::create_ticket(&state.db, &req, &token, &qr_payload, queue_number).await
}

pub async fn get_ticket_by_token(
    state: &AppState,
    hospital_id: &str,
    token: &str,
) -> AppResult<OpdTicket> {
    repo::get_ticket_by_token(&state.db, hospital_id, token).await
}

pub async fn serve_ticket(
    state: &AppState,
    id: Uuid,
    req: ServeOpdTicketRequest,
) -> AppResult<OpdTicket> {
    req.validate()?;
    repo::serve_ticket(&state.db, id, &req).await
}

#[cfg(test)]
mod tests {
    #[test]
    fn ticket_token_format_is_qr_ready() {
        let queue_number = 42;
        let token = format!("{queue_number:04}");
        assert_eq!(token, "0042");

        let patient_id = uuid::Uuid::new_v4();
        let qr_payload = serde_json::json!({
            "patient_id": patient_id,
            "token": token,
        });
        assert!(qr_payload.get("token").is_some());
        assert!(qr_payload.get("patient_id").is_some());
    }
}
