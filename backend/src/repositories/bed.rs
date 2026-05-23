use chrono::Utc;
use sqlx::PgPool;
use uuid::Uuid;

use crate::{
    error::{AppError, AppResult},
    models::bed::{AssignBedRequest, Bed, BedAssignment, BedStatus, BedSummary, CreateBedRequest},
};

pub async fn list(pool: &PgPool) -> AppResult<Vec<Bed>> {
    let beds = sqlx::query_as::<_, Bed>("SELECT * FROM beds ORDER BY ward, room_number, bed_number")
        .fetch_all(pool)
        .await?;
    Ok(beds)
}

pub async fn create(pool: &PgPool, req: &CreateBedRequest) -> AppResult<Bed> {
    let bed = sqlx::query_as::<_, Bed>(
        r#"
        INSERT INTO beds (ward, room_number, bed_number, status)
        VALUES ($1, $2, $3, 'available')
        RETURNING *
        "#,
    )
    .bind(&req.ward)
    .bind(&req.room_number)
    .bind(&req.bed_number)
    .fetch_one(pool)
    .await?;

    Ok(bed)
}

pub async fn get_by_id(pool: &PgPool, id: Uuid) -> AppResult<Bed> {
    sqlx::query_as::<_, Bed>("SELECT * FROM beds WHERE id = $1")
        .bind(id)
        .fetch_optional(pool)
        .await?
        .ok_or_else(|| AppError::NotFound(format!("bed {id}")))
}

pub async fn summary(pool: &PgPool) -> AppResult<BedSummary> {
    let row: (i64, i64, i64, i64) = sqlx::query_as(
        r#"
        SELECT
            COUNT(*)::BIGINT AS total_beds,
            COUNT(*) FILTER (
                WHERE b.status = 'available'
                  AND NOT EXISTS (
                      SELECT 1 FROM bed_assignments ba
                      WHERE ba.bed_id = b.id AND ba.discharged_at IS NULL
                  )
            )::BIGINT AS available_beds,
            COUNT(*) FILTER (
                WHERE EXISTS (
                    SELECT 1 FROM bed_assignments ba
                    WHERE ba.bed_id = b.id AND ba.discharged_at IS NULL
                )
            )::BIGINT AS occupied_beds,
            COUNT(*) FILTER (WHERE b.status = 'maintenance')::BIGINT AS maintenance_beds
        FROM beds b
        "#,
    )
    .fetch_one(pool)
    .await?;

    let reserved: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM beds WHERE status = 'reserved'")
        .fetch_one(pool)
        .await?;

    Ok(BedSummary {
        total_beds: row.0,
        available_beds: row.1,
        occupied_beds: row.2,
        maintenance_beds: row.3,
        reserved_beds: reserved,
    })
}

pub async fn assign(
    pool: &PgPool,
    bed_id: Uuid,
    req: &AssignBedRequest,
) -> AppResult<BedAssignment> {
    let bed = get_by_id(pool, bed_id).await?;

    if bed.status == BedStatus::Maintenance.as_str() {
        return Err(AppError::Conflict("bed is under maintenance".into()));
    }

    let active: Option<Uuid> = sqlx::query_scalar(
        "SELECT id FROM bed_assignments WHERE bed_id = $1 AND discharged_at IS NULL",
    )
    .bind(bed_id)
    .fetch_optional(pool)
    .await?;

    if active.is_some() {
        return Err(AppError::Conflict("bed already occupied".into()));
    }

    let assignment = sqlx::query_as::<_, BedAssignment>(
        r#"
        INSERT INTO bed_assignments (bed_id, patient_id, assigned_at)
        VALUES ($1, $2, $3)
        RETURNING *
        "#,
    )
    .bind(bed_id)
    .bind(req.patient_id)
    .bind(Utc::now())
    .fetch_one(pool)
    .await?;

    Ok(assignment)
}

pub async fn discharge(pool: &PgPool, bed_id: Uuid) -> AppResult<BedAssignment> {
    let assignment = sqlx::query_as::<_, BedAssignment>(
        r#"
        UPDATE bed_assignments SET
            discharged_at = $2
        WHERE bed_id = $1 AND discharged_at IS NULL
        RETURNING *
        "#,
    )
    .bind(bed_id)
    .bind(Utc::now())
    .fetch_optional(pool)
    .await?
    .ok_or_else(|| AppError::NotFound("no active assignment for bed".into()))?;

    Ok(assignment)
}
