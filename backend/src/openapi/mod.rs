use utoipa::OpenApi;

use crate::{
    error::ErrorBody,
    models::{
        attendance::{CheckInRequest, CheckOutRequest, StaffAttendance},
        bed::{AssignBedRequest, Bed, BedAssignment, BedSummary},
        doctor::{CreateDoctorRequest, Doctor, UpdateDoctorRequest},
        lab_report::{CreateLabReportRequest, LabReport, UpdateLabReportStatusRequest},
        notification::{EnqueueNotificationRequest, NotificationOutbox},
        opd::{
            CreateOpdAppointmentRequest, CreateOpdTicketRequest, OpdAppointment, OpdTicket,
            ServeOpdTicketRequest,
        },
        ot::{CreateOtCaseRequest, OtCase, UpdateOtCaseRequest},
        patient::{CreatePatientRequest, Patient, UpdatePatientRequest},
    },
    routes::{
        attendance, bed, doctor, health, lab_report, notification, opd, ot, patient,
    },
};

#[derive(OpenApi)]
#[openapi(
    paths(
        health::health,
        patient::create_patient,
        patient::list_patients,
        patient::get_patient,
        patient::update_patient,
        doctor::create_doctor,
        doctor::list_doctors,
        doctor::update_doctor,
        lab_report::create_lab_report,
        lab_report::list_lab_reports,
        lab_report::get_lab_report,
        lab_report::update_lab_report_status,
        bed::list_beds,
        bed::bed_summary,
        bed::assign_bed,
        bed::discharge_bed,
        attendance::list_attendance,
        attendance::check_in,
        attendance::check_out,
        notification::enqueue_notification,
        notification::list_notifications,
        opd::create_appointment,
        opd::list_appointments,
        opd::delete_appointment,
        opd::create_ticket,
        opd::get_ticket,
        opd::serve_ticket,
        ot::create_ot_case,
        ot::list_ot_cases,
        ot::update_ot_case,
    ),
    components(schemas(
        ErrorBody,
        HealthResponse,
        Patient,
        CreatePatientRequest,
        UpdatePatientRequest,
        Doctor,
        CreateDoctorRequest,
        UpdateDoctorRequest,
        LabReport,
        CreateLabReportRequest,
        UpdateLabReportStatusRequest,
        Bed,
        BedAssignment,
        BedSummary,
        AssignBedRequest,
        StaffAttendance,
        CheckInRequest,
        CheckOutRequest,
        NotificationOutbox,
        EnqueueNotificationRequest,
        OpdAppointment,
        CreateOpdAppointmentRequest,
        OpdTicket,
        CreateOpdTicketRequest,
        ServeOpdTicketRequest,
        OtCase,
        CreateOtCaseRequest,
        UpdateOtCaseRequest,
    )),
    tags(
        (name = "health", description = "Health checks"),
        (name = "patients", description = "Patient registration and data management"),
        (name = "doctors", description = "Doctor roster management"),
        (name = "labs", description = "Lab report management"),
        (name = "beds", description = "Bed assignment and derived counts"),
        (name = "attendance", description = "Staff attendance management"),
        (name = "notifications", description = "Patient notification hooks"),
        (name = "opd", description = "OPD online booking and offline ticketing"),
        (name = "ot", description = "OT management"),
    ),
    modifiers(&SecurityAddon),
    security(("bearer_auth" = []))
)]
pub struct ApiDoc;

use crate::routes::health::HealthResponse;

struct SecurityAddon;

impl utoipa::Modify for SecurityAddon {
    fn modify(&self, openapi: &mut utoipa::openapi::OpenApi) {
        if let Some(components) = openapi.components.as_mut() {
            components.add_security_scheme(
                "bearer_auth",
                utoipa::openapi::security::SecurityScheme::Http(
                    utoipa::openapi::security::HttpBuilder::new()
                        .scheme(utoipa::openapi::security::HttpAuthScheme::Bearer)
                        .bearer_format("JWT")
                        .build(),
                ),
            );
        }
    }
}
