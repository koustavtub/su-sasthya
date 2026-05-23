/** Simulated SMS OTP — replace with backend API in production. */

export type OtpPurpose = "login" | "register";

const OTP_STORAGE_KEY = "su_swasthya_customer_otp";
export const OTP_RESEND_COOLDOWN_MS = 60_000;
const OTP_VALIDITY_MS = 5 * 60 * 1000;

interface OtpRecord {
  phone: string;
  purpose: OtpPurpose;
  code: string;
  expires_at: number;
  last_sent_at: number;
}

function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

function getRecord(): OtpRecord | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(OTP_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as OtpRecord;
  } catch {
    return null;
  }
}

function saveRecord(record: OtpRecord): void {
  sessionStorage.setItem(OTP_STORAGE_KEY, JSON.stringify(record));
}

function generateOtpCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function getOtpResendStatus(
  phone: string,
  purpose: OtpPurpose,
): { canResend: boolean; secondsRemaining: number } {
  const record = getRecord();
  const normalized = normalizePhone(phone);
  if (!record || record.phone !== normalized || record.purpose !== purpose) {
    return { canResend: true, secondsRemaining: 0 };
  }
  const elapsed = Date.now() - record.last_sent_at;
  if (elapsed >= OTP_RESEND_COOLDOWN_MS) {
    return { canResend: true, secondsRemaining: 0 };
  }
  return {
    canResend: false,
    secondsRemaining: Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000),
  };
}

export interface SendOtpResult {
  /** Demo only — shown in UI during development */
  devCode?: string;
  secondsUntilResend: number;
}

export function sendOtp(phone: string, purpose: OtpPurpose): SendOtpResult {
  const normalized = normalizePhone(phone);
  if (normalized.length !== 10) {
    throw new Error("Enter a valid 10-digit mobile number.");
  }

  const { canResend, secondsRemaining } = getOtpResendStatus(normalized, purpose);
  if (!canResend) {
    throw new Error(`Resend OTP in ${secondsRemaining} seconds.`);
  }

  const existing = getRecord();
  const isSameSession =
    existing?.phone === normalized &&
    existing?.purpose === purpose &&
    Date.now() < existing.expires_at;

  const code = isSameSession && existing ? existing.code : generateOtpCode();

  const record: OtpRecord = {
    phone: normalized,
    purpose,
    code,
    expires_at: Date.now() + OTP_VALIDITY_MS,
    last_sent_at: Date.now(),
  };
  saveRecord(record);

  return {
    devCode: code,
    secondsUntilResend: OTP_RESEND_COOLDOWN_MS / 1000,
  };
}

export function verifyOtp(
  phone: string,
  purpose: OtpPurpose,
  code: string,
): boolean {
  const record = getRecord();
  const normalized = normalizePhone(phone);
  if (!record) return false;
  if (record.phone !== normalized || record.purpose !== purpose) return false;
  if (Date.now() > record.expires_at) return false;
  return record.code === code.replace(/\D/g, "").trim();
}

export function clearOtpSession(): void {
  sessionStorage.removeItem(OTP_STORAGE_KEY);
}

const VERIFIED_KEY = "su_swasthya_registration_otp_verified";

export function markRegistrationOtpVerified(phone: string): void {
  sessionStorage.setItem(
    VERIFIED_KEY,
    JSON.stringify({
      phone: normalizePhone(phone),
      verified_at: Date.now(),
    }),
  );
  clearOtpSession();
}

export function isRegistrationOtpVerified(phone: string): boolean {
  if (typeof window === "undefined") return false;
  const raw = sessionStorage.getItem(VERIFIED_KEY);
  if (!raw) return false;
  try {
    const data = JSON.parse(raw) as { phone: string; verified_at: number };
    if (normalizePhone(phone) !== data.phone) return false;
    // Valid for 15 minutes after verification
    return Date.now() - data.verified_at < 15 * 60 * 1000;
  } catch {
    return false;
  }
}

export function clearRegistrationOtpVerified(): void {
  sessionStorage.removeItem(VERIFIED_KEY);
}
