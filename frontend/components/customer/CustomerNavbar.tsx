"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CalendarPlus,
  ChevronDown,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  X,
} from "lucide-react";
import { useCustomerAuth } from "./CustomerAuthProvider";
import { WestBengalSeal } from "./GovBranding";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/cn";
import { avatarSurface } from "@/lib/icon-surfaces";

interface NavItem {
  href: string;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/customer", label: "Dashboard", shortLabel: "Home", icon: LayoutDashboard },
  { href: "/customer/book-opd", label: "Book OPD", shortLabel: "Book", icon: CalendarPlus },
  { href: "/customer/reports", label: "Reports & Prescriptions", shortLabel: "Reports", icon: FileText },
];

const navActive =
  "bg-orange-50 text-orange-900 ring-1 ring-orange-200/70 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800/50";

const navIdle =
  "text-stone-600 hover:bg-stone-100 hover:text-stone-900 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100";

function NavLink({
  item,
  mobile,
  onClick,
}: {
  item: NavItem;
  mobile?: boolean;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const isActive =
    item.href === "/customer" ? pathname === "/customer" : pathname.startsWith(item.href);

  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onClick}
      title={item.label}
      className={cn(
        "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150 no-underline",
        isActive ? navActive : navIdle,
        mobile && "gap-3 rounded-xl px-3 py-3 text-base",
      )}
    >
      <Icon className={cn("h-4 w-4 shrink-0", mobile && "h-5 w-5")} />
      {mobile ? item.label : item.shortLabel}
    </Link>
  );
}

function ThemeToggle() {
  const { dark, toggle } = useTheme();

  return (
    <button
      type="button"
      onClick={toggle}
      className="rounded-lg p-2 text-stone-500 transition-colors hover:bg-stone-100 dark:hover:bg-stone-800"
      aria-label="Toggle theme"
    >
      {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}

function UserMenu() {
  const { user, logout } = useCustomerAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  function handleLogout() {
    logout();
    router.replace("/customer/login");
  }

  if (!user) return null;

  const initials = user.full_name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg py-1.5 pl-1 pr-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
        aria-expanded={open}
      >
        <span
          className={cn(
            "flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold",
            avatarSurface,
          )}
        >
          {initials}
        </span>
        <span className="hidden max-w-[120px] truncate sm:block">{user.full_name}</span>
        <ChevronDown
          className={cn("h-4 w-4 text-stone-400 transition-transform", open && "rotate-180")}
        />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-40 mt-2 w-56 rounded-xl border border-stone-200/80 bg-white p-1 shadow-xl dark:border-stone-800 dark:bg-stone-900">
            <div className="mb-1 border-b border-stone-100 px-3 py-2.5 dark:border-stone-800">
              <p className="truncate text-sm font-semibold text-stone-900 dark:text-stone-50">
                {user.full_name}
              </p>
              <p className="mt-0.5 truncate text-xs text-stone-500 dark:text-stone-400">
                {user.phone_number}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-600 transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-900/20"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white dark:bg-stone-950 lg:hidden",
          "border-r border-stone-200/80 dark:border-stone-800",
          "transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="border-b border-stone-200/80 px-5 py-5 dark:border-stone-800">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-50 to-amber-100 ring-1 ring-orange-200/60 dark:from-amber-950/50 dark:to-stone-900 dark:ring-amber-800/40">
                <WestBengalSeal className="h-8 w-8" />
              </div>
              <div>
                <p className="text-base font-bold text-stone-900 dark:text-stone-50">Su Swasthya</p>
                <p className="text-xs font-medium text-orange-800/85 dark:text-amber-400/85">
                  Citizen Portal
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800"
              aria-label="Close menu"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-stone-500 dark:text-stone-400">
            Government of West Bengal · Health &amp; Family Welfare Department
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.href} item={item} mobile onClick={onClose} />
          ))}
        </nav>
      </div>
    </>
  );
}

function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex border-t border-stone-200/80 bg-white/95 backdrop-blur-xl dark:border-stone-800 dark:bg-stone-950/95 lg:hidden">
      {NAV_ITEMS.map((item) => {
        const isActive =
          item.href === "/customer" ? pathname === "/customer" : pathname.startsWith(item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            title={item.label}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium no-underline transition-colors",
              isActive
                ? "text-orange-800 dark:text-amber-400"
                : "text-stone-500 dark:text-stone-500",
            )}
          >
            <Icon className={cn("h-5 w-5", isActive && "scale-110")} />
            {item.shortLabel}
          </Link>
        );
      })}
    </nav>
  );
}

export function CustomerNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="sticky top-0 z-20 bg-white/95 shadow-sm shadow-stone-200/50 backdrop-blur-xl dark:bg-stone-950/95 dark:shadow-black/20">
        <div
          aria-hidden
          className="h-0.5 bg-gradient-to-r from-orange-600 via-amber-500 to-orange-600 dark:from-amber-700 dark:via-orange-500 dark:to-amber-700"
        />

        <div className="mx-auto flex h-[3.75rem] max-w-7xl items-center gap-4 px-4 sm:h-16 sm:px-6 lg:gap-6 lg:px-8">
          <button
            onClick={() => setMobileOpen(true)}
            className="-ml-1 rounded-lg p-2 text-stone-500 hover:bg-stone-100 dark:hover:bg-stone-800 lg:hidden"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link
            href="/customer"
            className="group flex shrink-0 items-center gap-3 no-underline"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl  transition-shadow group-hover:shadow-md group-hover:shadow-orange-200/40 dark:from-amber-950/50 dark:to-stone-900 dark:ring-amber-800/40 dark:group-hover:shadow-amber-900/20">
              <WestBengalSeal className="h-7 w-7" />
            </div>
            <div className="leading-tight">
              <p className="text-base font-bold tracking-tight text-stone-900 dark:text-stone-50">
                Su Swasthya
              </p>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                <span className="font-medium text-orange-800/90 dark:text-amber-400/90">
                  Citizen Portal
                </span>
                <span className="hidden xl:inline"> · WB Health Dept</span>
              </p>
            </div>
          </Link>

          <div className="hidden h-7 w-px bg-stone-200 dark:bg-stone-800 lg:block" />

          <nav className="hidden flex-1 items-center gap-0.5 lg:flex">
            {NAV_ITEMS.map((item) => (
              <NavLink key={item.href} item={item} />
            ))}
          </nav>

          <div className="ml-auto flex items-center">
            <ThemeToggle />
            <div className="mx-1 hidden h-5 w-px bg-stone-200 dark:bg-stone-800 sm:block" />
            <UserMenu />
          </div>
        </div>
      </header>

      <MobileDrawer open={mobileOpen} onClose={() => setMobileOpen(false)} />
      <MobileBottomNav />
    </>
  );
}
