"use client";

import { useCallback } from "react";
import Link from "next/link";
import {
  BedDouble,
  Calendar,
  FlaskConical,
  TrendingUp,
  Users,
} from "lucide-react";
import { api } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { ErrorBanner } from "@/components/ui/Banners";
import { LinkButton } from "@/components/ui/Button";
import { LoadingState } from "@/components/ui/Loading";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";
import { useAuth } from "@/components/auth/AuthProvider";

export default function DashboardPage() {
  const { displayName } = useAuth();

  const fetchDashboard = useCallback(async () => {
    const [health, patients, beds, appointments, labs] = await Promise.all([
      api.health(),
      api.patients.list(),
      api.beds.summary(),
      api.opd.appointments.list(),
      api.labReports.list(),
    ]);
    return { health, patients, beds, appointments, labs };
  }, []);

  const { data, loading, error } = useAsync(fetchDashboard, []);

  if (loading) return <LoadingState message="Loading dashboard..." />;
  if (error || !data) return <ErrorBanner message={error ?? "Failed to load dashboard"} />;

  const { health, patients, beds, appointments, labs } = data;
  const activeAppointments = appointments.filter((a) => a.status === "booked").length;
  const pendingLabs = labs.filter((l) => l.status !== "completed" && l.status !== "cancelled").length;
  const occupancy =
    beds.total_beds > 0 ? Math.round((beds.occupied_beds / beds.total_beds) * 100) : 0;

  const stats = [
    { label: "Patients", value: patients.length, icon: Users, href: "/patients", color: "primary" },
    { label: "Available Beds", value: beds.available_beds, icon: BedDouble, href: "/beds", color: "emerald" },
    { label: "Appointments", value: activeAppointments, icon: Calendar, href: "/opd/appointments", color: "stone" },
    { label: "Pending Labs", value: pendingLabs, icon: FlaskConical, href: "/labs", color: "amber" },
  ] as const;

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome banner */}
      <div className="welcome-banner relative overflow-hidden rounded-2xl p-6 sm:p-8 text-white">
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 dark:bg-amber-900/20 blur-2xl" />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant="info" className="bg-white/15 text-white border-white/20">
              {health.status === "ok" ? "System Online" : "Offline"}
            </Badge>
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">
            Good {getGreeting()}, {displayName.split(" ")[0]}
          </h2>
          <p className="mt-1 text-amber-100 dark:text-stone-400 text-sm sm:text-base max-w-lg">
            Here&apos;s what&apos;s happening across the hospital today.
          </p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {stats.map(({ label, value, icon: Icon, href, color }) => (
          <Link key={label} href={href} className="no-underline group">
            <div className={cn(
              "rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80",
              "bg-white dark:bg-zinc-900/80 p-4 sm:p-5",
              "transition-all duration-200",
              "hover:shadow-md hover:border-primary/30 dark:hover:border-primary/40",
              "group-hover:-translate-y-0.5",
            )}>
              <div className={cn(
                "inline-flex p-2 rounded-xl mb-3",
                color === "primary" && "bg-primary-subtle dark:bg-primary-muted/30 text-primary dark:text-primary-light",
                color === "emerald" && "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400",
                color === "stone" && "bg-stone-100 dark:bg-stone-800/60 text-stone-600 dark:text-stone-400",
                color === "amber" && "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400",
              )}>
                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-50">{value}</p>
              <p className="text-xs sm:text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">{label}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Bed occupancy */}
        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/80 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">Bed Occupancy</h3>
            <TrendingUp className="h-4 w-4 text-zinc-400" />
          </div>
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-zinc-500">{beds.occupied_beds} occupied</span>
              <span className="font-medium text-zinc-900 dark:text-zinc-50">{occupancy}%</span>
            </div>
            <div className="h-2.5 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-primary dark:bg-primary-light transition-all"
                style={{ width: `${occupancy}%` }}
              />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2 text-center">
            <MiniStat label="Total" value={beds.total_beds} />
            <MiniStat label="Free" value={beds.available_beds} />
            <MiniStat label="Maint." value={beds.maintenance_beds} />
            <MiniStat label="Rsrv." value={beds.reserved_beds} />
          </div>
          <LinkButton href="/beds" variant="ghost" size="sm" className="mt-4 w-full sm:w-auto">
            View bed board
          </LinkButton>
        </div>

        {/* Quick actions */}
        <div className="rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/80 p-5 sm:p-6">
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 mb-4">Quick Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <LinkButton href="/patients/new" size="sm" className="justify-center">Register Patient</LinkButton>
            <LinkButton href="/opd/appointments/new" variant="secondary" size="sm" className="justify-center">
              Book Appointment
            </LinkButton>
            <LinkButton href="/opd/queue" variant="ghost" size="sm" className="justify-center">
              OPD Queue
            </LinkButton>
            <LinkButton href="/labs/new" variant="ghost" size="sm" className="justify-center">
              New Lab Order
            </LinkButton>
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="py-2 px-1 rounded-xl bg-zinc-50 dark:bg-zinc-800/50">
      <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">{value}</p>
      <p className="text-[10px] text-zinc-500 uppercase tracking-wide">{label}</p>
    </div>
  );
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}
