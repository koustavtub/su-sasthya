import { AppShell } from "@/components/layout/AppShell";
import { OnboardingGate } from "@/components/onboarding/OnboardingGate";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AppShell>
      <OnboardingGate />
      {children}
    </AppShell>
  );
}
