"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getOtpResendStatus,
  OTP_RESEND_COOLDOWN_MS,
  type OtpPurpose,
} from "@/lib/customer-otp";

export function useOtpResendCooldown(phone: string, purpose: OtpPurpose) {
  const [secondsRemaining, setSecondsRemaining] = useState(0);

  const refresh = useCallback(() => {
    const { secondsRemaining: sec } = getOtpResendStatus(phone, purpose);
    setSecondsRemaining(sec);
  }, [phone, purpose]);

  useEffect(() => {
    refresh();
    if (secondsRemaining <= 0) return;
    const id = window.setInterval(refresh, 1000);
    return () => clearInterval(id);
  }, [refresh, secondsRemaining]);

  const startCooldown = useCallback(() => {
    setSecondsRemaining(OTP_RESEND_COOLDOWN_MS / 1000);
  }, []);

  return {
    canResend: secondsRemaining <= 0,
    secondsRemaining,
    startCooldown,
    refresh,
  };
}
