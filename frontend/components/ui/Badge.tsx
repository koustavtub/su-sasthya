import { cn } from "@/lib/cn";

type BadgeVariant = "default" | "success" | "warning" | "error" | "info";

const variants: Record<BadgeVariant, string> = {
  default: "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300",
  success: "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-400",
  warning: "bg-amber-100 dark:bg-amber-950/50 text-amber-800 dark:text-amber-400",
  error: "bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-400",
  info: "bg-sky-100 dark:bg-sky-950/50 text-sky-800 dark:text-sky-400",
};

export function Badge({
  variant = "default",
  className,
  children,
}: {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium",
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function statusBadgeVariant(status: string): BadgeVariant {
  switch (status.toLowerCase()) {
    case "completed":
    case "served":
    case "checked_out":
    case "sent":
    case "available":
      return "success";
    case "in_progress":
    case "serving":
    case "checked_in":
    case "pending":
    case "booked":
    case "scheduled":
      return "info";
    case "waiting":
    case "ordered":
    case "reserved":
      return "warning";
    case "cancelled":
    case "failed":
    case "maintenance":
    case "no_show":
      return "error";
    default:
      return "default";
  }
}
