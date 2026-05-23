"use client";

import { useAuth } from "@/components/auth/AuthProvider";
import { OnboardingFlow } from "./OnboardingFlow";

export function OnboardingGate() {
  const { needsOnboarding } = useAuth();
  if (!needsOnboarding) return null;
  return <OnboardingFlow />;
}
