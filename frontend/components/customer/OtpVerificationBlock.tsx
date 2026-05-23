"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Alert, AlertDescription, AlertTitle, StatusAlert } from "@/components/ui/Alert";
import { cn } from "@/lib/cn";
import {
  sendOtp,
  verifyOtp,
  type OtpPurpose,
} from "@/lib/customer-otp";
import { useOtpResendCooldown } from "@/hooks/useOtpResendCooldown";

interface OtpVerificationBlockProps {
  phone: string;
  purpose: OtpPurpose;
  onVerified: () => void;
  onBack?: () => void;
  title?: string;
  subtitle?: string;
}

export function OtpVerificationBlock({
  phone,
  purpose,
  onVerified,
  onBack,
  title = "Verify mobile number",
  subtitle = "Enter the 6-digit OTP sent to your phone",
}: OtpVerificationBlockProps) {
  const [otp, setOtp] = useState("");
  const [devCode, setDevCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const { canResend, secondsRemaining, startCooldown } = useOtpResendCooldown(
    phone,
    purpose,
  );

  useEffect(() => {
    if (phone.replace(/\D/g, "").length !== 10) return;
    try {
      const result = sendOtp(phone, purpose);
      setDevCode(result.devCode ?? null);
      setSent(true);
      startCooldown();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send OTP");
    }
    // Only auto-send once when block mounts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleResend() {
    setError(null);
    try {
      const result = sendOtp(phone, purpose);
      setDevCode(result.devCode ?? null);
      startCooldown();
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not resend OTP");
    }
  }

  function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (otp.replace(/\D/g, "").length !== 6) {
      setError("Enter the 6-digit OTP.");
      return;
    }
    setLoading(true);
    try {
      const ok = verifyOtp(phone, purpose, otp);
      if (!ok) {
        setError("Invalid or expired OTP. Please try again.");
        return;
      }
      onVerified();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      )}

      <div className="text-center">
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-orange-800/75 dark:text-amber-400/80">
          <Phone className="size-3 mr-1 inline-block" />
          OTP verification
        </p>
        <h3 className="mt-2 text-lg font-semibold text-stone-900 dark:text-stone-50">
          {title}
        </h3>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          {subtitle}
        </p>
        <p className="mt-2 font-mono text-sm text-stone-700 dark:text-stone-300">
          +91 {phone.replace(/\D/g, "")}
        </p>
      </div>

      {devCode && (
        <Alert className="border-sky-200 bg-sky-50 dark:border-sky-900/60 dark:bg-sky-950/30">
          <AlertTitle>Demo OTP (development)</AlertTitle>
          <AlertDescription>
            Your OTP is <span className="font-mono font-semibold">{devCode}</span>.
            In production this is sent via SMS.
          </AlertDescription>
        </Alert>
      )}

      {error && (
        <StatusAlert variant="destructive" title="Verification failed">
          {error}
        </StatusAlert>
      )}

      <form onSubmit={handleVerify} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="otp-code"
            className="block text-sm font-medium text-zinc-900 dark:text-zinc-50"
          >
            OTP <span className="text-rose-500">*</span>
          </label>
          <input
            id="otp-code"
            required
            type="text"
            inputMode="numeric"
            pattern="[0-9]{6}"
            maxLength={6}
            autoComplete="one-time-code"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            placeholder="6-digit OTP"
            className={cn(
              "w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-zinc-900/80 text-center font-mono tracking-[0.35em]",
              "border-zinc-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-50",
              "focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary",
            )}
          />
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={loading || otp.length !== 6}
          className="w-full shadow-md"
        >
          {loading ? "Verifying…" : "Verify OTP"}
          {!loading && <ArrowRight className="h-4 w-4" />}
        </Button>
      </form>

      <p className="text-center text-sm text-stone-500">
        {sent ? "Didn't receive the code? " : ""}
        <button
          type="button"
          disabled={!canResend}
          onClick={handleResend}
          className={cn(
            "font-medium",
            canResend
              ? "text-orange-800 hover:text-orange-700 dark:text-amber-400 dark:hover:text-amber-300"
              : "text-stone-400 cursor-not-allowed",
          )}
        >
          {canResend
            ? "Resend OTP"
            : `Resend OTP in ${secondsRemaining}s`}
        </button>
      </p>
    </div>
  );
}
