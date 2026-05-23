pub const SUPER_ADMIN: &str = "super_admin";
pub const SECURITY_ADMIN: &str = "security_admin";
pub const HOSPITAL_ADMIN: &str = "hospital_admin";
pub const FACILITY_ADMIN: &str = "facility_admin";
pub const DEPARTMENT_ADMIN: &str = "department_admin";
pub const DOCTOR: &str = "doctor";
pub const RESIDENT_DOCTOR: &str = "resident_doctor";
pub const NURSE: &str = "nurse";
pub const LAB_TECH: &str = "lab_tech";
pub const RADIOLOGY_TECH: &str = "radiology_tech";
pub const PHARMACIST: &str = "pharmacist";
pub const OT_MANAGER: &str = "ot_manager";
pub const ANESTHETIST: &str = "anesthetist";
pub const RECEPTIONIST: &str = "receptionist";
pub const BILLING_STAFF: &str = "billing_staff";
pub const CLAIMS_STAFF: &str = "claims_staff";
pub const MEDICAL_RECORDS_STAFF: &str = "medical_records_staff";
pub const FRONT_DESK_REGISTRAR: &str = "front_desk_registrar";
pub const ATTENDANCE_MANAGER: &str = "attendance_manager";
pub const INVENTORY_MANAGER: &str = "inventory_manager";
pub const COMPLIANCE_AUDITOR: &str = "compliance_auditor";
pub const IT_SUPPORT: &str = "it_support";
pub const PATIENT_PORTAL_USER: &str = "patient_portal_user";
pub const INTEGRATION_SERVICE: &str = "integration_service";
pub const BREAK_GLASS_USER: &str = "break_glass_user";

pub const ALL: &[&str] = &[
    SUPER_ADMIN,
    SECURITY_ADMIN,
    HOSPITAL_ADMIN,
    FACILITY_ADMIN,
    DEPARTMENT_ADMIN,
    DOCTOR,
    RESIDENT_DOCTOR,
    NURSE,
    LAB_TECH,
    RADIOLOGY_TECH,
    PHARMACIST,
    OT_MANAGER,
    ANESTHETIST,
    RECEPTIONIST,
    BILLING_STAFF,
    CLAIMS_STAFF,
    MEDICAL_RECORDS_STAFF,
    FRONT_DESK_REGISTRAR,
    ATTENDANCE_MANAGER,
    INVENTORY_MANAGER,
    COMPLIANCE_AUDITOR,
    IT_SUPPORT,
    PATIENT_PORTAL_USER,
    INTEGRATION_SERVICE,
    BREAK_GLASS_USER,
];

pub const PATIENT_WRITE: &[&str] = &[
    SUPER_ADMIN,
    HOSPITAL_ADMIN,
    FRONT_DESK_REGISTRAR,
    RECEPTIONIST,
    BREAK_GLASS_USER,
];

pub const DOCTOR_ADMIN: &[&str] = &[
    SUPER_ADMIN,
    HOSPITAL_ADMIN,
    FACILITY_ADMIN,
    DEPARTMENT_ADMIN,
    BREAK_GLASS_USER,
];

pub const LAB_WRITE: &[&str] = &[
    SUPER_ADMIN,
    HOSPITAL_ADMIN,
    DOCTOR,
    RESIDENT_DOCTOR,
    LAB_TECH,
    BREAK_GLASS_USER,
];

pub const ATTENDANCE_WRITE: &[&str] = &[
    SUPER_ADMIN,
    HOSPITAL_ADMIN,
    ATTENDANCE_MANAGER,
    SECURITY_ADMIN,
    BREAK_GLASS_USER,
];

pub const BED_WRITE: &[&str] = &[
    SUPER_ADMIN,
    HOSPITAL_ADMIN,
    FACILITY_ADMIN,
    RECEPTIONIST,
    NURSE,
    FRONT_DESK_REGISTRAR,
    BREAK_GLASS_USER,
];

pub const NOTIFICATION_WRITE: &[&str] = &[
    SUPER_ADMIN,
    HOSPITAL_ADMIN,
    RECEPTIONIST,
    NURSE,
    DOCTOR,
    MEDICAL_RECORDS_STAFF,
    BREAK_GLASS_USER,
];

pub const OPD_WRITE: &[&str] = &[
    SUPER_ADMIN,
    HOSPITAL_ADMIN,
    RECEPTIONIST,
    FRONT_DESK_REGISTRAR,
    BREAK_GLASS_USER,
];

pub const OPD_SERVE: &[&str] = &[
    SUPER_ADMIN,
    HOSPITAL_ADMIN,
    RECEPTIONIST,
    FRONT_DESK_REGISTRAR,
    NURSE,
    BREAK_GLASS_USER,
];

pub const OT_WRITE: &[&str] = &[
    SUPER_ADMIN,
    HOSPITAL_ADMIN,
    OT_MANAGER,
    ANESTHETIST,
    DOCTOR,
    RESIDENT_DOCTOR,
    BREAK_GLASS_USER,
];
