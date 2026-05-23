export interface ApiError {
  error: string;
  message: string;
}

export interface Patient {
  id: string;
  mrn: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  phone: string | null;
  email: string | null;
  address: Record<string, unknown> | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
}

export interface CreatePatientRequest {
  mrn: string;
  first_name: string;
  last_name: string;
  date_of_birth: string;
  gender: string;
  phone?: string;
  email?: string;
}

export interface UpdatePatientRequest {
  first_name?: string;
  last_name?: string;
  date_of_birth?: string;
  gender?: string;
  phone?: string;
  email?: string;
}

export interface Doctor {
  id: string;
  employee_code: string;
  first_name: string;
  last_name: string;
  department: string;
  specialization: string | null;
  /** Primary qualification code, e.g. "MD", "MS", "DNB" */
  degree: string | null;
  license_no: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DoctorHospitalInfo {
  hospital_id: string;
  hospital_name: string;
  is_primary: boolean;
}

export interface DoctorDetail extends Doctor {
  hospitals: DoctorHospitalInfo[];
}

export interface RefHospital {
  id: string;
  name: string;
  short_name: string | null;
  district: string;
  type: string;
}

export interface DoctorOpdShift {
  id: string;
  doctor_id: string;
  hospital_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_minutes: number;
  max_patients: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DoctorOpdShiftDetail extends DoctorOpdShift {
  doctor_name: string;
  employee_code: string;
  hospital_name: string;
}

export interface CreateDoctorShiftRequest {
  hospital_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_minutes?: number;
  max_patients?: number;
}

export interface UpdateDoctorShiftRequest {
  hospital_id?: string;
  day_of_week?: number;
  start_time?: string;
  end_time?: string;
  slot_minutes?: number;
  max_patients?: number;
  is_active?: boolean;
}

export interface CreateDoctorRequest {
  employee_code: string;
  first_name: string;
  last_name: string;
  department: string;
  specialization?: string;
  /** Primary qualification code from ref_doctor_degrees */
  degree?: string;
  license_no?: string;
  hospital_ids: string[];
  primary_hospital_id?: string;
  shifts?: CreateDoctorShiftRequest[];
}

export interface UpdateDoctorRequest {
  first_name?: string;
  last_name?: string;
  department?: string;
  specialization?: string;
  degree?: string;
  license_no?: string;
  is_active?: boolean;
  hospital_ids?: string[];
  primary_hospital_id?: string;
}

export interface BatchShiftRow {
  employee_code?: string;
  doctor_id?: string;
  hospital_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_minutes?: number;
  max_patients?: number;
}

export interface BatchShiftUploadResponse {
  created: number;
  failed: number;
  errors: { row: number; message: string }[];
}

export interface LabReport {
  id: string;
  patient_id: string;
  ordering_doctor_id: string | null;
  test_code: string;
  status: string;
  results: Record<string, unknown> | null;
  ordered_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateLabReportRequest {
  patient_id: string;
  ordering_doctor_id?: string;
  test_code: string;
  results?: Record<string, unknown>;
}

export interface UpdateLabReportStatusRequest {
  status: string;
  results?: Record<string, unknown>;
}

export interface Bed {
  id: string;
  ward: string;
  room_number: string;
  bed_number: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface BedAssignment {
  id: string;
  bed_id: string;
  patient_id: string;
  assigned_at: string;
  discharged_at: string | null;
}

export interface BedSummary {
  total_beds: number;
  available_beds: number;
  occupied_beds: number;
  maintenance_beds: number;
  reserved_beds: number;
}

export interface OpdAppointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  slot_start: string;
  slot_end: string;
  status: string;
  appointment_type: string;
  created_at: string;
  updated_at: string;
}

export interface OpdTicket {
  id: string;
  patient_id: string;
  hospital_id: string;
  doctor_id: string | null;
  token: string;
  qr_payload: string;
  queue_number: number;
  status: string;
  issued_at: string;
  served_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateOpdAppointmentRequest {
  patient_id: string;
  doctor_id: string;
  slot_start: string;
  slot_end: string;
}

export interface CreateOpdTicketRequest {
  patient_id: string;
  hospital_id: string;
  doctor_id?: string;
}

export interface OtCase {
  id: string;
  patient_id: string;
  surgeon_id: string;
  ot_room: string;
  scheduled_start: string;
  scheduled_end: string;
  procedure_name: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface CreateOtCaseRequest {
  patient_id: string;
  surgeon_id: string;
  ot_room: string;
  scheduled_start: string;
  scheduled_end: string;
  procedure_name: string;
}

export interface UpdateOtCaseRequest {
  ot_room?: string;
  scheduled_start?: string;
  scheduled_end?: string;
  procedure_name?: string;
  status?: string;
}

export interface StaffAttendance {
  id: string;
  staff_id: string;
  shift_date: string;
  check_in: string;
  check_out: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationOutbox {
  id: string;
  patient_id: string | null;
  channel: string;
  template: string;
  payload: Record<string, unknown>;
  status: string;
  scheduled_at: string;
  sent_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface EnqueueNotificationRequest {
  patient_id?: string;
  channel: string;
  template: string;
  payload: Record<string, unknown>;
  scheduled_at?: string;
}

export interface HealthResponse {
  status: string;
}
