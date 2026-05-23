"use client";

import { useEffect, useState } from "react";
import {
  Download,
  FileText,
  FlaskConical,
  Hospital,
  Image as ImageIcon,
  Pill,
  Search,
  Stethoscope,
} from "lucide-react";
import { useCustomerAuth } from "@/components/customer/CustomerAuthProvider";
import {
  type PatientReport,
  getCustomerReports,
} from "@/lib/customer-auth";
import { cn } from "@/lib/cn";
import { iconSurface, selectionActive } from "@/lib/icon-surfaces";

// ── Helpers ───────────────────────────────────────────────────────────────────

const TYPE_CONFIG: Record<
  PatientReport["report_type"],
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badgeClass: string;
    iconClass: string;
    bgClass: string;
  }
> = {
  lab: {
    label: "Lab Report",
    icon: FlaskConical,
    badgeClass: "bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
    iconClass: "text-violet-600 dark:text-violet-400",
    bgClass: "bg-violet-50 dark:bg-violet-900/30",
  },
  prescription: {
    label: "Prescription",
    icon: Pill,
    badgeClass: "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300",
    iconClass: "",
    bgClass: iconSurface,
  },
  radiology: {
    label: "Radiology",
    icon: ImageIcon,
    badgeClass: "bg-sky-50 text-sky-700 dark:bg-sky-900/30 dark:text-sky-400",
    iconClass: "text-sky-600 dark:text-sky-400",
    bgClass: "bg-sky-50 dark:bg-sky-900/30",
  },
  discharge_summary: {
    label: "Discharge Summary",
    icon: FileText,
    badgeClass: "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
    iconClass: "text-amber-600 dark:text-amber-400",
    bgClass: "bg-amber-50 dark:bg-amber-900/30",
  },
};

function simulateDownload(report: PatientReport) {
  // In production this would call the backend to get a signed URL.
  const content = `Su Swasthya — Government of West Bengal
Health & Family Welfare Department
${"─".repeat(60)}

REPORT: ${report.report_name}
TYPE:   ${TYPE_CONFIG[report.report_type].label}

Hospital:  ${report.hospital_name}
Doctor:    ${report.doctor_name}
Date:      ${new Date(report.date).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}

${"─".repeat(60)}
[This is a demonstration document.]
[In a live deployment, the actual signed report PDF would be fetched from the backend.]
${"─".repeat(60)}

Generated: ${new Date().toLocaleString("en-IN")}
`;

  const blob = new Blob([content], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${report.report_name.replace(/\s+/g, "_")}_${report.date}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

// ── Filter bar ────────────────────────────────────────────────────────────────

type FilterType = "all" | PatientReport["report_type"];

const FILTER_OPTIONS: { value: FilterType; label: string }[] = [
  { value: "all", label: "All" },
  { value: "lab", label: "Lab Reports" },
  { value: "prescription", label: "Prescriptions" },
  { value: "radiology", label: "Radiology" },
  { value: "discharge_summary", label: "Discharge Summaries" },
];

// ── Report card ───────────────────────────────────────────────────────────────

function ReportCard({ report }: { report: PatientReport }) {
  const [downloading, setDownloading] = useState(false);
  const config = TYPE_CONFIG[report.report_type];
  const Icon = config.icon;

  async function handleDownload() {
    setDownloading(true);
    await new Promise((r) => setTimeout(r, 600));
    simulateDownload(report);
    setDownloading(false);
  }

  return (
    <div className="flex items-start gap-4 rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", config.bgClass)}>
        <Icon className={cn("h-5 w-5", config.iconClass)} />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <div>
            <p className="font-semibold text-stone-900 dark:text-stone-50 leading-tight">
              {report.report_name}
            </p>
            <span className={cn("mt-1.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium", config.badgeClass)}>
              {config.label}
            </span>
          </div>
          <button
            onClick={handleDownload}
            disabled={downloading || report.status === "pending"}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-all",
              report.status === "pending"
                ? "bg-stone-100 dark:bg-stone-800 text-stone-400 dark:text-stone-600 cursor-not-allowed"
                : cn(selectionActive, "text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-700/90 active:scale-95"),
            )}
          >
            <Download className="h-3.5 w-3.5" />
            {downloading ? "Downloading…" : report.status === "pending" ? "Processing" : "Download"}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
          <span className="flex items-center gap-1">
            <Hospital className="h-3 w-3 shrink-0" />
            {report.hospital_name}
          </span>
          <span className="flex items-center gap-1">
            <Stethoscope className="h-3 w-3 shrink-0" />
            {report.doctor_name}
          </span>
          <span className="flex items-center gap-1">
            <FileText className="h-3 w-3 shrink-0" />
            {new Date(report.date).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>

        {report.status === "pending" && (
          <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">
            Report is being processed. Check back later.
          </p>
        )}
      </div>
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────────────────────

function EmptyState({ filter }: { filter: FilterType }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-100 dark:bg-stone-800">
        <FileText className="h-8 w-8 text-stone-400 dark:text-stone-600" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-stone-800 dark:text-stone-200">
        No {filter === "all" ? "" : TYPE_CONFIG[filter as PatientReport["report_type"]].label}{" "}
        Reports Found
      </h3>
      <p className="mt-2 text-sm text-stone-500 dark:text-stone-400 max-w-xs">
        Reports uploaded by your doctors will appear here after each visit.
      </p>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function ReportsPage() {
  const { user } = useCustomerAuth();
  const [reports, setReports] = useState<PatientReport[]>([]);
  const [filter, setFilter] = useState<FilterType>("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user) return;
    setReports(getCustomerReports(user.id));
  }, [user]);

  if (!user) return null;

  const filtered = reports.filter((r) => {
    if (filter !== "all" && r.report_type !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        r.report_name.toLowerCase().includes(q) ||
        r.hospital_name.toLowerCase().includes(q) ||
        r.doctor_name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-50">
          Reports &amp; Prescriptions
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Download your lab reports, prescriptions, and discharge summaries from any WB government hospital
        </p>
      </div>

      {/* Info banner */}
      <div className="rounded-xl bg-sky-50 dark:bg-sky-900/20 border border-sky-200/60 dark:border-sky-800/50 px-4 py-3 text-sm text-sky-800 dark:text-sky-300 flex items-start gap-3">
        <FileText className="h-4 w-4 shrink-0 mt-0.5" />
        <div>
          Reports shared by your doctors across any West Bengal government hospital are visible here.
          Demo reports are shown below — in production, these would be fetched securely from the hospital&apos;s HIS.
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search reports, hospital, doctor…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={cn(
              "w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-zinc-900/80",
              "border-zinc-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-50",
              "placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary transition-shadow",
            )}
          />
        </div>

        {/* Type filter — segmented control (avoids bg-primary + text-white in dark mode) */}
        <div
          className={cn(
            "flex flex-wrap gap-1 rounded-xl border p-1",
            "border-stone-200/80 bg-stone-50/90 dark:border-stone-700/80 dark:bg-stone-900/70",
          )}
          role="tablist"
          aria-label="Report type"
        >
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              role="tab"
              aria-selected={filter === opt.value}
              onClick={() => setFilter(opt.value)}
              className={cn(
                "rounded-lg px-3 py-2 text-xs font-medium transition-all duration-150",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-ring/50 focus-visible:ring-offset-1 dark:focus-visible:ring-offset-stone-900",
                filter === opt.value
                  ? "bg-white text-stone-900 shadow-sm ring-1 ring-stone-200/90 dark:bg-stone-700 dark:text-stone-50 dark:ring-stone-600/90"
                  : "text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800/60 dark:hover:text-stone-100",
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary count */}
      <p className="text-xs text-stone-400 dark:text-stone-500">
        {filtered.length} {filtered.length === 1 ? "record" : "records"} found
      </p>

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState filter={filter} />
      ) : (
        <div className="space-y-3">
          {filtered.map((r) => (
            <ReportCard key={r.id} report={r} />
          ))}
        </div>
      )}
    </div>
  );
}
