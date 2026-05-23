"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CreditCard,
  Eye,
  EyeOff,
  Fingerprint,
  Lock,
  Mail,
  Phone,
  Shield,
  User,
} from "lucide-react";
import { useCustomerAuth } from "@/components/customer/CustomerAuthProvider";
import { OtpVerificationBlock } from "@/components/customer/OtpVerificationBlock";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { DatePicker } from "@/components/ui/DatePicker";
import { StatusAlert } from "@/components/ui/Alert";
import { cn } from "@/lib/cn";
import { iconSurface } from "@/lib/icon-surfaces";
import {
  phoneExists,
  validatePassword,
  type RegisterCustomerRequest,
} from "@/lib/customer-auth";
import { markRegistrationOtpVerified } from "@/lib/customer-otp";
import { isWebAuthnSupported } from "@/lib/customer-webauthn";

interface RegisterFormData {
  full_name: string;
  email: string;
  phone_number: string;
  aadhar_number: string;
  password: string;
  confirm_password: string;
  date_of_birth: string;
  gender: string;
}

const EMPTY_FORM: RegisterFormData = {
  full_name: "",
  email: "",
  phone_number: "",
  aadhar_number: "",
  password: "",
  confirm_password: "",
  date_of_birth: "",
  gender: "",
};

function RequiredBadge() {
  return (
    <span className="ml-1 text-rose-500" aria-label="required">
      *
    </span>
  );
}

export function CustomerRegisterForm() {
  const { register, registerPasskeyForUser } = useCustomerAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/customer";

  const [step, setStep] = useState<"details" | "otp" | "passkey">("details");
  const [form, setForm] = useState<RegisterFormData>(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [passkeyLoading, setPasskeyLoading] = useState(false);

  function set(field: keyof RegisterFormData) {
    return (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };
  }

  function setNumeric(field: keyof RegisterFormData) {
    return (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value.replace(/\D/g, "") }));
    };
  }

  function validateDetails(): string | null {
    if (form.phone_number.replace(/\D/g, "").length !== 10)
      return "Enter a valid 10-digit mobile number.";
    if (phoneExists(form.phone_number))
      return "An account with this phone number already exists.";
    if (form.aadhar_number.replace(/\D/g, "").length !== 12)
      return "Enter a valid 12-digit Aadhaar number.";
    const pwErr = validatePassword(form.password);
    if (pwErr) return pwErr;
    if (form.password !== form.confirm_password)
      return "Passwords do not match.";
    if (!form.gender) return "Please select your gender.";
    return null;
  }

  function handleContinueToOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const err = validateDetails();
    if (err) {
      setError(err);
      return;
    }
    setStep("otp");
  }

  async function handleOtpVerified() {
    markRegistrationOtpVerified(form.phone_number);
    setLoading(true);
    setError(null);
    try {
      const payload: RegisterCustomerRequest = {
        full_name: form.full_name,
        email: form.email,
        phone_number: form.phone_number,
        aadhar_number: form.aadhar_number,
        password: form.password,
        date_of_birth: form.date_of_birth,
        gender: form.gender,
      };
      await register(payload);
      if (isWebAuthnSupported()) {
        setStep("passkey");
      } else {
        router.replace(redirect);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
      setStep("details");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddPasskey() {
    setPasskeyLoading(true);
    setError(null);
    try {
      await registerPasskeyForUser();
      router.replace(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add passkey");
    } finally {
      setPasskeyLoading(false);
    }
  }

  if (step === "otp") {
    return (
      <div className="space-y-4">
        {loading && (
          <StatusAlert variant="success" title="OTP verified">
            Creating your account…
          </StatusAlert>
        )}
        {error && (
          <StatusAlert variant="destructive" title="Registration failed">
            {error}
          </StatusAlert>
        )}
        {!loading && (
          <OtpVerificationBlock
            phone={form.phone_number}
            purpose="register"
            title="Verify your mobile number"
            subtitle="OTP verification is required to complete registration"
            onVerified={handleOtpVerified}
            onBack={() => setStep("details")}
          />
        )}
      </div>
    );
  }

  if (step === "passkey") {
    return (
      <div className="space-y-5 text-center">
        <div className={cn("mx-auto flex h-14 w-14 items-center justify-center rounded-full", iconSurface)}>
          <Fingerprint className="h-7 w-7" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
            Account created
          </h3>
          <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
            Add a passkey for faster sign-in with Face ID, Touch ID, or your device PIN.
          </p>
        </div>
        {error && (
          <StatusAlert variant="destructive" title="Passkey setup failed">
            {error}
          </StatusAlert>
        )}
        <Button
          type="button"
          size="lg"
          disabled={passkeyLoading}
          onClick={handleAddPasskey}
          className="w-full shadow-md"
        >
          {passkeyLoading ? "Setting up…" : "Add passkey"}
          {!passkeyLoading && <Fingerprint className="h-4 w-4" />}
        </Button>
        <button
          type="button"
          onClick={() => router.replace(redirect)}
          className="text-sm font-medium text-stone-500 hover:text-stone-800 dark:hover:text-stone-300"
        >
          Skip for now
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleContinueToOtp} className="space-y-4">
      {error && (
        <StatusAlert variant="destructive" title="Registration failed">
          {error}
        </StatusAlert>
      )}

      <div className="relative">
        <User className="absolute left-3.5 top-[2.45rem] h-4 w-4 text-stone-400 pointer-events-none" />
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-50">
            Full Name <RequiredBadge />
          </label>
          <input
            required
            autoComplete="name"
            value={form.full_name}
            onChange={set("full_name")}
            placeholder="As on Aadhaar card"
            className={cn(
              "w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-zinc-900/80",
              "border-zinc-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-50",
              "placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary",
            )}
          />
        </div>
      </div>

      <div className="relative">
        <Mail className="absolute left-3.5 top-[2.45rem] h-4 w-4 text-stone-400 pointer-events-none" />
        <Input
          label="Email Address"
          required
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={set("email")}
          className="pl-10"
          placeholder="you@example.com"
        />
      </div>

      <div className="relative">
        <Phone className="absolute left-3.5 top-[2.45rem] h-4 w-4 text-stone-400 pointer-events-none" />
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-50">
            Mobile Number <RequiredBadge />
          </label>
          <input
            required
            type="tel"
            inputMode="numeric"
            pattern="[0-9]{10}"
            maxLength={10}
            autoComplete="tel"
            value={form.phone_number}
            onChange={setNumeric("phone_number")}
            placeholder="10-digit mobile number"
            className={cn(
              "w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-zinc-900/80",
              "border-zinc-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-50",
              "placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary",
            )}
          />
        </div>
      </div>

      <div className="relative">
        <CreditCard className="absolute left-3.5 top-[2.45rem] h-4 w-4 text-stone-400 pointer-events-none" />
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-50">
            Aadhaar Number <RequiredBadge />
          </label>
          <input
            required
            type="text"
            inputMode="numeric"
            pattern="[0-9]{12}"
            maxLength={12}
            value={form.aadhar_number}
            onChange={setNumeric("aadhar_number")}
            placeholder="12-digit Aadhaar number"
            className={cn(
              "w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-zinc-900/80 font-mono tracking-widest",
              "border-zinc-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-50",
              "focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary",
            )}
          />
          <p className="text-xs text-stone-500 flex items-center gap-1">
            <Shield className="h-3 w-3" /> Stored securely with last-4 digits only
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <DatePicker
          label="Date of Birth"
          required
          captionLayout="dropdown"
          placeholder="Select date"
          value={form.date_of_birth}
          onChange={(date_of_birth) =>
            setForm((prev) => ({ ...prev, date_of_birth }))
          }
          max={new Date().toISOString().split("T")[0]}
        />
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-50">
            Gender <RequiredBadge />
          </label>
          <select
            required
            value={form.gender}
            onChange={set("gender")}
            className={cn(
              "w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-zinc-900/80",
              "border-zinc-200/80 dark:border-zinc-700/80",
              "focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary",
            )}
          >
            <option value="">Select…</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="relative">
          <Lock className="absolute left-3.5 top-[2.45rem] h-4 w-4 text-stone-400 pointer-events-none" />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Password <RequiredBadge />
            </label>
            <input
              required
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={form.password}
              onChange={set("password")}
              placeholder="Min. 8 characters"
              className={cn(
                "w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-zinc-900/80",
                "border-zinc-200/80 dark:border-zinc-700/80",
                "focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary",
              )}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-50">
            Confirm Password <RequiredBadge />
          </label>
          <div className="relative">
            <input
              required
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={form.confirm_password}
              onChange={set("confirm_password")}
              placeholder="Repeat password"
              className={cn(
                "w-full px-3.5 py-2.5 pr-10 text-sm rounded-xl border bg-white dark:bg-zinc-900/80",
                "border-zinc-200/80 dark:border-zinc-700/80",
                "focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary",
                form.confirm_password &&
                  form.confirm_password !== form.password &&
                  "border-rose-500",
              )}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {form.confirm_password && form.confirm_password !== form.password && (
            <p className="text-xs text-rose-600">Passwords do not match</p>
          )}
        </div>
      </div>

      <p className="text-xs text-stone-500">
        Fields marked <span className="text-rose-500">*</span> are mandatory. Mobile OTP
        verification is required on the next step.
      </p>

      <Button type="submit" size="lg" className="w-full shadow-md">
        Continue to verify mobile
        <ArrowRight className="h-4 w-4" />
      </Button>
    </form>
  );
}
