"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Hospital,
  XCircle,
} from "lucide-react";
import { useCustomerAuth } from "@/components/customer/CustomerAuthProvider";
import {
  type OpdBooking,
  getCustomerBookings,
  getCustomerReports,
  type PatientReport,
} from "@/lib/customer-auth";
import { cn } from "@/lib/cn";
import { iconSurface, iconForeground, linkAccent } from "@/lib/icon-surfaces";

function StatusBadge({ status }: { status: OpdBooking["status"] }) {
  const config = {
    confirmed: { label: "Confirmed", class: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" },
    pending: { label: "Pending", class: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
    cancelled: { label: "Cancelled", class: "bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400" },
    completed: { label: "Completed", class: "bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400" },
  }[status];

  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", config.class)}>
      {config.label}
    </span>
  );
}

function ReportTypeBadge({ type }: { type: PatientReport["report_type"] }) {
  const config = {
    lab: { label: "Lab", class: "bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400" },
    prescription: { label: "Prescription", class: "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300" },
    radiology: { label: "Radiology", class: "bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400" },
    discharge_summary: { label: "Discharge", class: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" },
  }[type];

  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", config.class)}>
      {config.label}
    </span>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  colorClass,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  colorClass: string;
}) {
  return (
    <div className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 shadow-sm">
      <div className={cn("inline-flex h-10 w-10 items-center justify-center rounded-xl", colorClass)}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="mt-3 text-2xl font-bold text-stone-900 dark:text-stone-50">{value}</p>
      <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">{label}</p>
    </div>
  );
}

export default function CustomerDashboardPage() {
  const { user } = useCustomerAuth();
  const [bookings, setBookings] = useState<OpdBooking[]>([]);
  const [reports, setReports] = useState<PatientReport[]>([]);

  useEffect(() => {
    if (!user) return;
    setBookings(getCustomerBookings(user.id));
    setReports(getCustomerReports(user.id));
  }, [user]);

  if (!user) return null;

  const upcomingBookings = bookings.filter(
    (b) => b.status === "confirmed" || b.status === "pending",
  );
  const confirmedCount = bookings.filter((b) => b.status === "confirmed").length;
  const cancelledCount = bookings.filter((b) => b.status === "cancelled").length;
  const recentBookings = bookings.slice(0, 3);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="rounded-2xl bg-gradient-to-br from-stone-600 via-stone-700 to-stone-900 dark:from-stone-600 dark:via-stone-500 dark:to-stone-600 p-6 sm:p-8 text-white dark:text-stone-50 shadow-lg shadow-stone-900/25 dark:shadow-stone-950/30">
        <p className="text-sm font-medium text-stone-300 dark:text-stone-200">{greeting},</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{user.full_name}</h1>
        <p className="mt-1 text-sm text-stone-300/90 dark:text-stone-200/90">
          Aadhaar: {user.aadhar_number} &nbsp;·&nbsp; Phone: {user.phone_number}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/customer/book-opd"
            className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 dark:bg-stone-950/15 dark:hover:bg-stone-950/25 dark:border-stone-950/20 px-4 py-2.5 text-sm font-medium transition-all"
          >
            <CalendarPlus className="h-4 w-4" />
            Book OPD Appointment
          </Link>
          <Link
            href="/customer/reports"
            className="inline-flex items-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 dark:bg-stone-950/15 dark:hover:bg-stone-950/25 dark:border-stone-950/20 px-4 py-2.5 text-sm font-medium transition-all"
          >
            <FileText className="h-4 w-4" />
            My Reports
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard
          icon={CalendarCheck}
          label="Total Bookings"
          value={bookings.length}
          colorClass={iconSurface}
        />
        <StatCard
          icon={CheckCircle2}
          label="Confirmed"
          value={confirmedCount}
          colorClass="bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          icon={FileText}
          label="Reports"
          value={reports.length}
          colorClass="bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400"
        />
        <StatCard
          icon={XCircle}
          label="Cancelled"
          value={cancelledCount}
          colorClass="bg-rose-50 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Upcoming appointments */}
        <div className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm">
          <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 px-5 py-4">
            <div className="flex items-center gap-2">
              <Clock className={cn("h-4 w-4", iconForeground)} />
              <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-50">
                Upcoming Appointments
              </h2>
            </div>
            <Link
              href="/customer/book-opd"
              className={cn("text-xs font-medium", linkAccent)}
            >
              Book new →
            </Link>
          </div>

          {upcomingBookings.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <CalendarPlus className="h-10 w-10 text-stone-300 dark:text-stone-700 mb-3" />
              <p className="text-sm font-medium text-stone-600 dark:text-stone-400">No upcoming appointments</p>
              <Link
                href="/customer/book-opd"
                className={cn("mt-3 text-xs font-medium hover:underline", linkAccent)}
              >
                Book your first appointment
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-stone-100 dark:divide-stone-800">
              {upcomingBookings.slice(0, 4).map((b) => (
                <li key={b.id} className="flex items-start gap-3 px-5 py-4">
                  <div className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", iconSurface)}>
                    <Hospital className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-900 dark:text-stone-50 truncate">
                      {b.hospital_name}
                    </p>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                      {b.department}
                      {b.doctor_name && b.doctor_name !== "Assigned at OPD desk"
                        ? ` · ${b.doctor_name}`
                        : ""}
                    </p>
                    <p className="text-xs text-stone-400 dark:text-stone-500 mt-0.5">
                      {new Date(b.appointment_date).toLocaleDateString("en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}{" "}
                      at {b.appointment_time}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <StatusBadge status={b.status} />
                    <span className="text-xs font-mono text-stone-400 dark:text-stone-500">{b.token_number}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Recent bookings */}
        <div className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm">
          <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 px-5 py-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-violet-600 dark:text-violet-400" />
              <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-50">
                Recent Reports
              </h2>
            </div>
            <Link
              href="/customer/reports"
              className={cn("text-xs font-medium", linkAccent)}
            >
              View all →
            </Link>
          </div>

          {reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <FileText className="h-10 w-10 text-stone-300 dark:text-stone-700 mb-3" />
              <p className="text-sm font-medium text-stone-600 dark:text-stone-400">No reports yet</p>
            </div>
          ) : (
            <ul className="divide-y divide-stone-100 dark:divide-stone-800">
              {reports.slice(0, 4).map((r) => (
                <li key={r.id} className="flex items-start gap-3 px-5 py-4">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 dark:bg-violet-900/30">
                    <FileText className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-900 dark:text-stone-50 truncate">
                      {r.report_name}
                    </p>
                    <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5 truncate">
                      {r.hospital_name}
                    </p>
                    <p className="text-xs text-stone-400 dark:text-stone-500 mt-0.5">
                      {r.doctor_name} ·{" "}
                      {new Date(r.date).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="shrink-0">
                    <ReportTypeBadge type={r.report_type} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent bookings history */}
      {recentBookings.length > 0 && (
        <div className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 shadow-sm">
          <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 px-5 py-4">
            <div className="flex items-center gap-2">
              <CalendarCheck className="h-4 w-4 text-stone-500" />
              <h2 className="text-sm font-semibold text-stone-900 dark:text-stone-50">
                Booking History
              </h2>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 dark:border-stone-800 text-left">
                  <th className="px-5 py-3 text-xs font-medium text-stone-500 dark:text-stone-400">Hospital</th>
                  <th className="px-5 py-3 text-xs font-medium text-stone-500 dark:text-stone-400 hidden sm:table-cell">Department</th>
                  <th className="px-5 py-3 text-xs font-medium text-stone-500 dark:text-stone-400">Date</th>
                  <th className="px-5 py-3 text-xs font-medium text-stone-500 dark:text-stone-400">Token</th>
                  <th className="px-5 py-3 text-xs font-medium text-stone-500 dark:text-stone-400">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50 dark:divide-stone-800/50">
                {recentBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-stone-50/50 dark:hover:bg-stone-800/30 transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-stone-800 dark:text-stone-200 truncate max-w-[200px]">{b.hospital_name}</p>
                      <p className="text-xs text-stone-400 dark:text-stone-500">{b.district}</p>
                    </td>
                    <td className="px-5 py-3.5 hidden sm:table-cell text-stone-600 dark:text-stone-400">{b.department}</td>
                    <td className="px-5 py-3.5 text-stone-600 dark:text-stone-400 whitespace-nowrap">
                      {new Date(b.appointment_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                      {" at "}{b.appointment_time}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-stone-500">{b.token_number}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={b.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-stone-100 dark:border-stone-800 px-5 py-3">
            <Link
              href="/customer/book-opd"
              className={cn("flex items-center gap-1 text-xs font-medium hover:underline", linkAccent)}
            >
              View all appointments <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
