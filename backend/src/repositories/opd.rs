use chrono::Utc;
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    error::{AppError, AppResult},
    models::opd::{
        CreateOpdAppointmentRequest, CreateOpdTicketRequest, OpdAppointment, OpdTicket,
        ServeOpdTicketRequest,
    },
};

pub async fn create_appointment(
    pool: &PgPool,
    req: &CreateOpdAppointmentRequest,
) -> AppResult<OpdAppointment> {
    if req.slot_end <= req.slot_start {
        return Err(AppError::Validation(
            "slot_end must be after slot_start".into(),
        ));
    }

    let appointment = sqlx::query_as::<_, OpdAppointment>(
        r#"
        INSERT INTO opd_appointments (
            patient_id, doctor_id, slot_start, slot_end, status, appointment_type
        )
        VALUES ($1, $2, $3, $4, 'booked', 'online')
        RETURNING *
        "#,
    )
    .bind(req.patient_id)
    .bind(req.doctor_id)
    .bind(req.slot_start)
    .bind(req.slot_end)
    .fetch_one(pool)
    .await?;

    Ok(appointment)
}

pub async fn list_appointments(pool: &PgPool) -> AppResult<Vec<OpdAppointment>> {
    let appointments = sqlx::query_as::<_, OpdAppointment>(
        "SELECT * FROM opd_appointments ORDER BY slot_start DESC",
    )
    .fetch_all(pool)
    .await?;
    Ok(appointments)
}

pub async fn delete_appointment(pool: &PgPool, id: Uuid) -> AppResult<()> {
    let result = sqlx::query("DELETE FROM opd_appointments WHERE id = $1")
        .bind(id)
        .execute(pool)
        .await?;

    if result.rows_affected() == 0 {
        return Err(AppError::NotFound(format!("appointment {id}")));
    }

    Ok(())
}

pub async fn create_ticket(
    pool: &PgPool,
    req: &CreateOpdTicketRequest,
    token: &str,
    qr_payload: &str,
    queue_number: i32,
) -> AppResult<OpdTicket> {
    let ticket = sqlx::query_as::<_, OpdTicket>(
        r#"
        INSERT INTO opd_tickets (
            patient_id, hospital_id, doctor_id, token, qr_payload, queue_number, status, issued_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, 'waiting', $7)
        RETURNING *
        "#,
    )
    .bind(req.patient_id)
    .bind(&req.hospital_id)
    .bind(req.doctor_id)
    .bind(token)
    .bind(qr_payload)
    .bind(queue_number)
    .bind(Utc::now())
    .fetch_one(pool)
    .await?;

    Ok(ticket)
}

pub async fn get_ticket_by_token(
    pool: &PgPool,
    hospital_id: &str,
    token: &str,
) -> AppResult<OpdTicket> {
    sqlx::query_as::<_, OpdTicket>(
        "SELECT * FROM opd_tickets WHERE hospital_id = $1 AND token = $2",
    )
    .bind(hospital_id)
    .bind(token)
    .fetch_optional(pool)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("ticket {token} at hospital {hospital_id}")))
}

pub async fn serve_ticket(
    pool: &PgPool,
    id: Uuid,
    req: &ServeOpdTicketRequest,
) -> AppResult<OpdTicket> {
    let ticket = sqlx::query_as::<_, OpdTicket>(
        r#"
        UPDATE opd_tickets SET
            status = $2,
            served_at = $3,
            updated_at = NOW()
        WHERE id = $1
        RETURNING *
        "#,
    )
    .bind(id)
    .bind(&req.status)
    .bind(Utc::now())
    .fetch_optional(pool)
    .await?
    .ok_or_else(|| AppError::NotFound(format!("ticket {id}")))?;

    Ok(ticket)
}

pub async fn next_queue_number(pool: &PgPool, hospital_id: &str) -> AppResult<i32> {
    let next: i32 = sqlx::query_scalar(
        r#"
        SELECT COALESCE(MAX(queue_number), 0) + 1
        FROM opd_tickets
        WHERE hospital_id = $1 AND DATE(issued_at) = CURRENT_DATE
        "#,
    )
    .bind(hospital_id)
    .fetch_one(pool)
    .await?;

    Ok(next)
}
