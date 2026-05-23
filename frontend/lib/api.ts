import type {
  ApiError,
  BatchShiftRow,
  BatchShiftUploadResponse,
  Bed,
  BedAssignment,
  BedSummary,
  CreateDoctorRequest,
  CreateDoctorShiftRequest,
  CreateLabReportRequest,
  CreateOpdAppointmentRequest,
  CreateOpdTicketRequest,
  CreateOtCaseRequest,
  CreatePatientRequest,
  Doctor,
  DoctorDetail,
  DoctorOpdShift,
  DoctorOpdShiftDetail,
  EnqueueNotificationRequest,
  HealthResponse,
  LabReport,
  NotificationOutbox,
  OpdAppointment,
  OpdTicket,
  OtCase,
  Patient,
  RefHospital,
  StaffAttendance,
  UpdateDoctorRequest,
  UpdateDoctorShiftRequest,
  UpdateLabReportStatusRequest,
  UpdateOtCaseRequest,
  UpdatePatientRequest,
} from "./types";

import { ensureValidToken } from "./auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

async function getToken(): Promise<string | undefined> {
  if (typeof window !== "undefined") {
    const token = await ensureValidToken();
    return token ?? process.env.NEXT_PUBLIC_API_TOKEN ?? undefined;
  }
  return process.env.NEXT_PUBLIC_API_TOKEN ?? undefined;
}

export class ApiClientError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = await getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (res.status === 204) {
    return undefined as T;
  }

  if (!res.ok) {
    let body: ApiError = { error: "unknown", message: res.statusText };
    try {
      body = await res.json();
    } catch {
      /* empty */
    }
    throw new ApiClientError(res.status, body.error, body.message);
  }

  return res.json() as Promise<T>;
}

export const api = {
  health: () => request<HealthResponse>("/health"),

  patients: {
    list: () => request<Patient[]>("/api/v1/patients"),
    get: (id: string) => request<Patient>(`/api/v1/patients/${id}`),
    create: (data: CreatePatientRequest) =>
      request<Patient>("/api/v1/patients", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: UpdatePatientRequest) =>
      request<Patient>(`/api/v1/patients/${id}`, { method: "PUT", body: JSON.stringify(data) }),
  },

  doctors: {
    list: () => request<Doctor[]>("/api/v1/doctors"),
    get: (id: string) => request<DoctorDetail>(`/api/v1/doctors/${id}`),
    create: (data: CreateDoctorRequest) =>
      request<DoctorDetail>("/api/v1/doctors", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: UpdateDoctorRequest) =>
      request<DoctorDetail>(`/api/v1/doctors/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    shifts: {
      list: (params?: { doctor_id?: string; hospital_id?: string }) => {
        const q = new URLSearchParams();
        if (params?.doctor_id) q.set("doctor_id", params.doctor_id);
        if (params?.hospital_id) q.set("hospital_id", params.hospital_id);
        const qs = q.toString();
        return request<DoctorOpdShiftDetail[]>(
          `/api/v1/doctors/shifts${qs ? `?${qs}` : ""}`,
        );
      },
      listForDoctor: (doctorId: string) =>
        request<DoctorOpdShift[]>(`/api/v1/doctors/${doctorId}/shifts`),
      create: (doctorId: string, data: CreateDoctorShiftRequest) =>
        request<DoctorOpdShift>(`/api/v1/doctors/${doctorId}/shifts`, {
          method: "POST",
          body: JSON.stringify(data),
        }),
      update: (doctorId: string, shiftId: string, data: UpdateDoctorShiftRequest) =>
        request<DoctorOpdShift>(`/api/v1/doctors/${doctorId}/shifts/${shiftId}`, {
          method: "PATCH",
          body: JSON.stringify(data),
        }),
      delete: (doctorId: string, shiftId: string) =>
        request<void>(`/api/v1/doctors/${doctorId}/shifts/${shiftId}`, { method: "DELETE" }),
      batchUpload: (rows: BatchShiftRow[]) =>
        request<BatchShiftUploadResponse>("/api/v1/doctors/shifts/batch", {
          method: "POST",
          body: JSON.stringify({ rows }),
        }),
    },
  },

  reference: {
    hospitals: () => request<RefHospital[]>("/api/v1/reference/hospitals"),
  },

  labReports: {
    list: () => request<LabReport[]>("/api/v1/lab-reports"),
    get: (id: string) => request<LabReport>(`/api/v1/lab-reports/${id}`),
    create: (data: CreateLabReportRequest) =>
      request<LabReport>("/api/v1/lab-reports", { method: "POST", body: JSON.stringify(data) }),
    updateStatus: (id: string, data: UpdateLabReportStatusRequest) =>
      request<LabReport>(`/api/v1/lab-reports/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
  },

  beds: {
    list: () => request<Bed[]>("/api/v1/beds"),
    summary: () => request<BedSummary>("/api/v1/beds/summary"),
    assign: (id: string, patientId: string) =>
      request<BedAssignment>(`/api/v1/beds/${id}/assign`, {
        method: "POST",
        body: JSON.stringify({ patient_id: patientId }),
      }),
    discharge: (id: string) =>
      request<BedAssignment>(`/api/v1/beds/${id}/discharge`, { method: "POST" }),
  },

  opd: {
    appointments: {
      list: () => request<OpdAppointment[]>("/api/v1/opd/appointments"),
      create: (data: CreateOpdAppointmentRequest) =>
        request<OpdAppointment>("/api/v1/opd/appointments", {
          method: "POST",
          body: JSON.stringify(data),
        }),
      cancel: (id: string) =>
        request<void>(`/api/v1/opd/appointments/${id}`, { method: "DELETE" }),
    },
    tickets: {
      get: (token: string, hospitalId: string) =>
        request<OpdTicket>(
          `/api/v1/opd/tickets/${encodeURIComponent(token)}?hospital_id=${encodeURIComponent(hospitalId)}`,
        ),
      create: (data: CreateOpdTicketRequest) =>
        request<OpdTicket>("/api/v1/opd/tickets", { method: "POST", body: JSON.stringify(data) }),
      serve: (id: string, status: string) =>
        request<OpdTicket>(`/api/v1/opd/tickets/${id}/serve`, {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }),
    },
  },

  ot: {
    list: () => request<OtCase[]>("/api/v1/ot/cases"),
    create: (data: CreateOtCaseRequest) =>
      request<OtCase>("/api/v1/ot/cases", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: UpdateOtCaseRequest) =>
      request<OtCase>(`/api/v1/ot/cases/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  },

  attendance: {
    list: () => request<StaffAttendance[]>("/api/v1/attendance"),
    checkIn: (staffId: string, shiftDate: string) =>
      request<StaffAttendance>("/api/v1/attendance/check-in", {
        method: "POST",
        body: JSON.stringify({ staff_id: staffId, shift_date: shiftDate }),
      }),
    checkOut: (staffId: string, shiftDate: string) =>
      request<StaffAttendance>("/api/v1/attendance/check-out", {
        method: "POST",
        body: JSON.stringify({ staff_id: staffId, shift_date: shiftDate }),
      }),
  },

  notifications: {
    list: () => request<NotificationOutbox[]>("/api/v1/notifications"),
    enqueue: (data: EnqueueNotificationRequest) =>
      request<NotificationOutbox>("/api/v1/notifications/enqueue", {
        method: "POST",
        body: JSON.stringify(data),
      }),
  },
};
