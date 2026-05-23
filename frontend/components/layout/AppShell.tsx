"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  BedDouble,
  Bell,
  Calendar,
  Clock,
  FlaskConical,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Stethoscope,
  Sun,
  Ticket,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth/AuthProvider";
import { useTheme } from "@/hooks/useTheme";
import { formatRole } from "@/lib/auth";

function AppLogo({ compact }: { compact?: boolean }) {
  return (
    <div className={cn("flex items-center gap-2.5 no-underline", compact && "justify-center")}>
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <HeartPulse className="h-4 w-4" />
      </div>
      {!compact && (
        <span className="font-semibold text-zinc-900 dark:text-zinc-50 tracking-tight">
          Su Swasthya
        </span>
      )}
    </div>
  );
}

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard, short: "Home" },
  { href: "/patients", label: "Patients", icon: Users, short: "Patients" },
  { href: "/doctors", label: "Doctors", icon: Stethoscope, short: "Doctors" },
  { href: "/doctors/shifts", label: "OPD Shifts", icon: Clock, short: "Shifts" },
  { href: "/labs", label: "Labs", icon: FlaskConical, short: "Labs" },
  { href: "/beds", label: "Beds", icon: BedDouble, short: "Beds" },
  { href: "/opd/appointments", label: "Appointments", icon: Calendar, short: "OPD" },
  { href: "/opd/queue", label: "Queue", icon: Ticket, short: "Queue" },
  { href: "/ot", label: "OT", icon: Activity, short: "OT" },
  { href: "/attendance", label: "Attendance", icon: UserCheck, short: "Staff" },
  { href: "/notifications", label: "Alerts", icon: Bell, short: "Alerts" },
];

const mobileNavItems = navItems.slice(0, 5);

function SidebarNav({
  pathname,
  compact,
  onNavigate,
}: {
  pathname: string;
  compact?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
      {navItems.map(({ href, label, icon: Icon }) => {
        const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            title={compact ? label : undefined}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all no-underline",
              compact && "justify-center px-2",
              active
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/80 hover:text-zinc-900 dark:hover:text-zinc-50",
            )}
          >
            <Icon className={cn("shrink-0", compact ? "h-5 w-5" : "h-4 w-4")} />
            {!compact && label}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { displayName, primaryRole, logout } = useAuth();
  const { dark, toggle: toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    setCompact(localStorage.getItem("nav_compact") === "true");
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  const pageTitle =
    navItems.find((n) => (n.href === "/" ? pathname === "/" : pathname.startsWith(n.href)))?.label ??
    "Su Swasthya";

  return (
    <div className="flex min-h-screen bg-zinc-100/80 dark:bg-zinc-950">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col fixed inset-y-0 left-0 z-30",
          "border-r border-zinc-200/80 dark:border-zinc-800/80",
          "bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl",
          compact ? "w-[72px]" : "w-64",
          "transition-[width] duration-300",
        )}
      >
        <div className={cn("p-5 border-b border-zinc-100 dark:border-zinc-800", compact && "px-3")}>
          <Link href="/" className={cn("no-underline", compact && "flex justify-center")}>
            <AppLogo compact={compact} />
          </Link>
        </div>
        <SidebarNav pathname={pathname} compact={compact} />
      </aside>

      {/* Mobile drawer overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-zinc-950/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-label="Close menu"
          />
          <aside className="absolute inset-y-0 left-0 w-[min(85vw,320px)] bg-white dark:bg-zinc-900 shadow-2xl flex flex-col animate-in">
            <div className="flex items-center justify-between p-4 border-b border-zinc-100 dark:border-zinc-800">
              <Link href="/" className="no-underline" onClick={() => setMobileOpen(false)}>
                <AppLogo />
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <SidebarNav pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className={cn("flex-1 flex flex-col min-w-0", compact ? "md:ml-[72px]" : "md:ml-64")}>
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex items-center gap-3 px-4 sm:px-6 h-14 sm:h-16 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="md:hidden p-2 -ml-1 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-400"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex-1 min-w-0">
            <h1 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-50 truncate">
              {pageTitle}
            </h1>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="p-2.5 rounded-xl text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            aria-label="Toggle theme"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center text-white text-xs font-semibold">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50 leading-none">{displayName}</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">{formatRole(primaryRole)}</p>
              </div>
            </button>

            {userMenuOpen && (
              <>
                <button
                  type="button"
                  className="fixed inset-0 z-10"
                  onClick={() => setUserMenuOpen(false)}
                  aria-label="Close menu"
                />
                <div className="absolute right-0 top-full mt-2 w-56 z-20 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl py-1">
                  <div className="px-4 py-3 border-b border-zinc-100 dark:border-zinc-800">
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{displayName}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{formatRole(primaryRole)}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      window.location.href = "/login";
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 md:pb-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>

        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 flex items-stretch border-t border-zinc-200/80 dark:border-zinc-800/80 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-xl safe-area-pb">
          {mobileNavItems.map(({ href, icon: Icon, short }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex-1 flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] font-medium no-underline transition-colors",
                  active
                    ? "text-primary dark:text-primary-light"
                    : "text-zinc-500 dark:text-zinc-500",
                )}
              >
                <Icon className={cn("h-5 w-5", active && "scale-110")} />
                {short}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
