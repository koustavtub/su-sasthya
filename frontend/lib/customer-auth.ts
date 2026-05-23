import { buildTokenQrPayload } from "./token-qr";
// In production this would delegate to a real customer identity service.

import { isRegistrationOtpVerified } from "./customer-otp";

export interface CustomerUser {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  aadhar_number: string; // stored as masked: XXXX-XXXX-XXXX
  date_of_birth: string;
  gender: string;
  created_at: string;
}

export interface CustomerSession {
  user: CustomerUser;
  token: string;
  expires_at: number;
}

const CUSTOMERS_KEY = "su_swasthya_customer_users";
const SESSION_KEY = "su_swasthya_customer_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

type StoredCustomer = CustomerUser & {
  password_hash: string;
  /** @deprecated legacy PIN accounts */
  pin_hash?: string;
};

function getCustomers(): Record<string, StoredCustomer> {
  if (typeof window === "undefined") return {};
  const raw = localStorage.getItem(CUSTOMERS_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, StoredCustomer>;
  } catch {
    return {};
  }
}

function saveCustomers(customers: Record<string, StoredCustomer>): void {
  localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers));
}

function hashSecret(secret: string, phone: string): string {
  return btoa(`${phone}:${secret}:su_swasthya_v2`);
}

function generateId(): string {
  return crypto.randomUUID();
}

export function maskAadhar(aadhar: string): string {
  const digits = aadhar.replace(/\D/g, "");
  return `XXXX-XXXX-${digits.slice(-4)}`;
}

export function validatePassword(password: string): string | null {
  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }
  if (!/[a-zA-Z]/.test(password)) {
    return "Password must include at least one letter.";
  }
  if (!/[0-9]/.test(password)) {
    return "Password must include at least one number.";
  }
  return null;
}

export interface RegisterCustomerRequest {
  full_name: string;
  email: string;
  phone_number: string;
  aadhar_number: string;
  password: string;
  date_of_birth: string;
  gender: string;
}

function toPublicUser(customer: StoredCustomer): CustomerUser {
  const { password_hash: _ph, pin_hash: _pin, ...rest } = customer;
  return {
    ...rest,
    aadhar_number: maskAadhar(
      rest.aadhar_number.length === 12
        ? rest.aadhar_number
        : rest.aadhar_number.replace(/\D/g, ""),
    ),
  };
}

function createSession(user: CustomerUser): CustomerUser {
  const session: CustomerSession = {
    user,
    token: generateId(),
    expires_at: Date.now() + SESSION_DURATION_MS,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return user;
}

export function registerCustomer(data: RegisterCustomerRequest): CustomerUser {
  if (!isRegistrationOtpVerified(data.phone_number)) {
    throw new Error("Please verify your mobile number with OTP before registering.");
  }

  const passwordError = validatePassword(data.password);
  if (passwordError) throw new Error(passwordError);

  const customers = getCustomers();
  const phone = data.phone_number.replace(/\D/g, "");

  const phoneExists = Object.values(customers).find(
    (c) => c.phone_number === phone,
  );
  if (phoneExists)
    throw new Error("An account with this phone number already exists.");

  const aadharDigits = data.aadhar_number.replace(/\D/g, "");
  const aadharExists = Object.values(customers).find((c) => {
    const stored = c.aadhar_number.replace(/\D/g, "");
    return stored === aadharDigits || stored.endsWith(aadharDigits.slice(-4));
  });
  if (aadharExists)
    throw new Error("An account with this Aadhaar number already exists.");

  const user: CustomerUser = {
    id: generateId(),
    full_name: data.full_name.trim(),
    email: data.email.trim().toLowerCase(),
    phone_number: phone,
    aadhar_number: maskAadhar(data.aadhar_number),
    date_of_birth: data.date_of_birth,
    gender: data.gender,
    created_at: new Date().toISOString(),
  };

  customers[user.id] = {
    ...user,
    aadhar_number: aadharDigits,
    password_hash: hashSecret(data.password, phone),
  };

  saveCustomers(customers);
  return createSession(user);
}

export function findCustomerByPhone(phone_number: string): CustomerUser | null {
  const phone = phone_number.replace(/\D/g, "");
  const customer = Object.values(getCustomers()).find(
    (c) => c.phone_number === phone,
  );
  if (!customer) return null;
  return toPublicUser(customer);
}

export function loginCustomerWithPassword(
  phone_number: string,
  password: string,
): CustomerUser {
  const customers = getCustomers();
  const phone = phone_number.replace(/\D/g, "");
  const customer = Object.values(customers).find(
    (c) => c.phone_number === phone,
  );
  if (!customer)
    throw new Error("No account found with this phone number.");

  const passwordHash = hashSecret(password, phone);
  let valid = customer.password_hash === passwordHash;

  if (!valid && customer.pin_hash) {
    const legacyV1 = btoa(`${phone}:${password}:su_swasthya_v1`);
    const legacyV1Alt = btoa(`${phone}:${password}:su_Swasthya_v1`);
    valid =
      customer.pin_hash === legacyV1 || customer.pin_hash === legacyV1Alt;
  }

  if (!valid) {
    throw new Error("Incorrect password. Please try again.");
  }

  return createSession(toPublicUser(customer));
}

export function loginCustomerById(customerId: string): CustomerUser {
  const customer = getCustomers()[customerId];
  if (!customer) throw new Error("Account not found.");
  return createSession(toPublicUser(customer));
}

export function phoneExists(phone_number: string): boolean {
  return findCustomerByPhone(phone_number) !== null;
}

/** @deprecated Use loginCustomerWithPassword */
export function loginCustomer(
  phone_number: string,
  password: string,
): CustomerUser {
  return loginCustomerWithPassword(phone_number, password);
}

export function getCustomerSession(): CustomerSession | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as CustomerSession;
    if (Date.now() > session.expires_at) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function clearCustomerSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

// --- OPD Booking store (simulated) ---

export interface OpdBooking {
  id: string;
  customer_id: string;
  patient_id: string;
  hospital_id: string;
  hospital_name: string;
  district: string;
  department: string;
  doctor_name: string;
  appointment_date: string;
  appointment_time: string;
  status: "confirmed" | "pending" | "cancelled" | "completed";
  token_number: string;
  qr_payload: string;
  booked_at: string;
}

const BOOKINGS_KEY = "su_swasthya_customer_bookings";
const TOKEN_COUNTERS_KEY = "su_swasthya_opd_token_counters";

function getTokenCounters(): Record<string, number> {
  if (typeof window === "undefined") return {};
  const raw = localStorage.getItem(TOKEN_COUNTERS_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as Record<string, number>;
  } catch {
    return {};
  }
}

function saveTokenCounters(counters: Record<string, number>): void {
  localStorage.setItem(TOKEN_COUNTERS_KEY, JSON.stringify(counters));
}

function nextTokenNumber(hospitalId: string, appointmentDate: string): string {
  const counters = getTokenCounters();
  const key = `${hospitalId}:${appointmentDate}`;
  const next = (counters[key] ?? 0) + 1;
  counters[key] = next;
  saveTokenCounters(counters);
  return String(next).padStart(4, "0");
}

function getBookings(): OpdBooking[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(BOOKINGS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as OpdBooking[];
  } catch {
    return [];
  }
}

function saveBookings(bookings: OpdBooking[]): void {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
}

export interface CreateBookingRequest {
  customer_id: string;
  hospital_id: string;
  hospital_name: string;
  district: string;
  department: string;
  doctor_name: string;
  appointment_date: string;
  appointment_time: string;
}

export function createBooking(data: CreateBookingRequest): OpdBooking {
  const token_number = nextTokenNumber(data.hospital_id, data.appointment_date);
  const patient_id = data.customer_id;
  const qr_payload = buildTokenQrPayload(patient_id, token_number);

  const booking: OpdBooking = {
    id: generateId(),
    ...data,
    patient_id,
    status: "confirmed",
    token_number,
    qr_payload,
    booked_at: new Date().toISOString(),
  };

  const bookings = getBookings();
  bookings.push(booking);
  saveBookings(bookings);
  return booking;
}

export function getCustomerBookings(customer_id: string): OpdBooking[] {
  return getBookings()
    .filter((b) => b.customer_id === customer_id)
    .sort(
      (a, b) =>
        new Date(b.booked_at).getTime() - new Date(a.booked_at).getTime(),
    );
}

export function cancelBooking(booking_id: string): void {
  const bookings = getBookings().map((b) =>
    b.id === booking_id ? { ...b, status: "cancelled" as const } : b,
  );
  saveBookings(bookings);
}

// --- Reports store (simulated) ---

export interface PatientReport {
  id: string;
  customer_id: string;
  hospital_name: string;
  report_type: "lab" | "prescription" | "radiology" | "discharge_summary";
  report_name: string;
  doctor_name: string;
  date: string;
  status: "available" | "pending";
}

const REPORTS_KEY = "su_swasthya_customer_reports";

export function getCustomerReports(customer_id: string): PatientReport[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(REPORTS_KEY);
  if (!raw) {
    const demos = seedDemoReports(customer_id);
    localStorage.setItem(REPORTS_KEY, JSON.stringify(demos));
    return demos;
  }
  try {
    const all = JSON.parse(raw) as PatientReport[];
    const mine = all.filter((r) => r.customer_id === customer_id);
    if (mine.length === 0) {
      const demos = seedDemoReports(customer_id);
      const updated = [...all, ...demos];
      localStorage.setItem(REPORTS_KEY, JSON.stringify(updated));
      return demos;
    }
    return mine.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
  } catch {
    return [];
  }
}

function seedDemoReports(customer_id: string): PatientReport[] {
  return [
    {
      id: generateId(),
      customer_id,
      hospital_name: "S.S.K.M Hospital & IPGME&R",
      report_type: "lab",
      report_name: "Complete Blood Count (CBC)",
      doctor_name: "Assigned at OPD desk",
      date: "2026-05-10",
      status: "available",
    },
    {
      id: generateId(),
      customer_id,
      hospital_name: "R.G Kar Medical College & Hospital",
      report_type: "prescription",
      report_name: "Prescription — General Medicine",
      doctor_name: "Assigned at OPD desk",
      date: "2026-04-22",
      status: "available",
    },
    {
      id: generateId(),
      customer_id,
      hospital_name: "Medical College and Hospital, Kolkata",
      report_type: "radiology",
      report_name: "Chest X-Ray Report",
      doctor_name: "Assigned at OPD desk",
      date: "2026-03-15",
      status: "available",
    },
  ];
}
