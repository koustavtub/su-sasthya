"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { FaDownload, FaEnvelope, FaLock, FaUserCheck } from "react-icons/fa6";
import { CustomerLoginMethods } from "@/components/customer/auth/CustomerLoginMethods";
import { CustomerRegisterForm } from "@/components/customer/auth/CustomerRegisterForm";
import { GovIdentity, SealWatermark, WestBengalSeal } from "@/components/customer/GovBranding";
import { useSystemTheme } from "@/hooks/useSystemTheme";
import { cn } from "@/lib/cn";
import { iconSurface } from "@/lib/icon-surfaces";

// ── Tab switcher ──────────────────────────────────────────────────────────────

function AuthCard() {
  const [tab, setTab] = useState<"login" | "register">("login");

  return (
    <div
      className={cn(
        "rounded-2xl border border-stone-200/80 dark:border-stone-800",
        "bg-white dark:bg-stone-900 p-8 sm:p-10",
        "shadow-xl shadow-stone-300/30 dark:shadow-black/30",
      )}
    >
      {/* Tab bar */}
      <div className="mb-6 flex rounded-xl border border-stone-200/80 dark:border-stone-800 p-1 bg-stone-50 dark:bg-stone-950/50">
        {(["login", "register"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "flex-1 rounded-lg py-2 text-sm font-medium transition-all duration-150",
              tab === t
                ? "bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-50 shadow-sm"
                : "text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-300",
            )}
          >
            {t === "login" ? "Log in" : "Register"}
          </button>
        ))}
      </div>

      {tab === "login" ? (
        <>
          <div className="mb-6 text-center">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-orange-800/75 dark:text-amber-400/80">
              <FaLock className="size-3 mr-1 inline-block" />
              Secure citizen access
            </p>
            <h2 className="mt-2 text-xl font-semibold text-stone-900 dark:text-stone-50">
              Welcome back
            </h2>
          </div>
          <CustomerLoginMethods />
          <p className="mt-4 text-center text-sm text-stone-500">
            New here?{" "}
            <button
              type="button"
              onClick={() => setTab("register")}
              className="font-medium text-orange-800 hover:text-orange-700 dark:text-amber-400 dark:hover:text-amber-300"
            >
              Create an account
            </button>
          </p>
        </>
      ) : (
        <>
          <div className="mb-6 text-center">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-orange-800/75 dark:text-amber-400/80">
              <CheckCircle2 className="size-3 mr-1 inline-block" />
              One-time registration
            </p>
            <h2 className="mt-2 text-xl font-semibold text-stone-900 dark:text-stone-50">
              Create your account
            </h2>
          </div>
          <CustomerRegisterForm />
          <p className="mt-4 text-center text-sm text-stone-500">
            Already registered?{" "}
            <button
              type="button"
              onClick={() => setTab("login")}
              className="font-medium text-orange-800 hover:text-orange-700 dark:text-amber-400 dark:hover:text-amber-300"
            >
              Log in
            </button>
          </p>
        </>
      )}
    </div>
  );
}

// ── Hero panel (matches staff login layout & colors) ─────────────────────────

const features = [
  { icon: FaUserCheck, text: "Book OPD appointments at any WB government hospital" },
  { icon: FaDownload, text: "Download lab reports & prescriptions securely" },
  { icon: FaEnvelope, text: "Get SMS/email reminders for your appointments" },
];

function FeatureList({ className }: { className?: string }) {
  return (
    <ul className={cn("mt-8 flex flex-col gap-3.5", className)}>
      {features.map(({ icon: Icon, text }) => (
        <li
          key={text}
          className="flex items-center gap-3 text-stone-700 dark:text-stone-300"
        >
          <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-1 ring-stone-200/80 backdrop-blur-sm dark:ring-stone-600/50", iconSurface)}>
            <Icon className="h-4 w-4" />
          </div>
          <span className="text-sm">{text}</span>
        </li>
      ))}
    </ul>
  );
}

function Taglines({ className }: { className?: string }) {
  return (
    <div className={cn("text-left", className)}>
      <h1 className="text-2xl font-bold leading-tight tracking-tight text-stone-900 dark:text-white sm:text-3xl lg:text-[2.65rem] lg:leading-[1.1]">
        Your health. Your records. Anywhere.
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-stone-600 dark:text-stone-300 sm:text-base lg:text-lg">
        Book OPD slots and access medical records across West Bengal&apos;s
        government hospitals — all in one place.
      </p>
      <FeatureList />
    </div>
  );
}

function MobileCmPortrait() {
  return (
    <div className="relative mx-auto w-32 overflow-hidden rounded-t-[999px] rounded-b-2xl p-1 shadow-lg ring-1 ring-orange-200/80 dark:ring-stone-700 lg:hidden">
      <Image
        src="/images/wb-cm.png"
        alt="Chief Minister of West Bengal"
        width={320}
        height={420}
        priority
        className="h-40 w-full rounded-t-[999px] rounded-b-xl object-cover object-top"
      />
    </div>
  );
}

function LoginFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-stone-200/80 bg-white/80 px-6 py-4 text-center text-xs text-stone-500 backdrop-blur-sm dark:border-stone-800 dark:bg-stone-950/80 dark:text-stone-400 sm:px-10">
      <p className="font-medium text-stone-700 dark:text-stone-300">
        Government of West Bengal · Health &amp; Family Welfare Department
      </p>
      <p className="mt-1">
        © {year} Su Swasthya Citizen Portal. All rights reserved.
      </p>
    </footer>
  );
}

function HeroPanel() {
  return (
    <>
      <div className="relative z-10 flex min-h-[420px] flex-col lg:min-h-screen lg:flex-row">
        <div className="relative flex flex-1 flex-col justify-end p-8 pb-10 sm:p-10 sm:pb-12 lg:p-14 lg:pb-16 xl:p-16">
          <div className="relative z-10 w-full max-w-lg">
            <Taglines />
          </div>

          <MobileCmPortrait />
        </div>

        <div className="relative hidden w-[42%] shrink-0 lg:flex xl:w-[44%]">
          <div className="relative flex h-full w-full items-end justify-center pb-0 pt-20">
            <div className="relative h-[88%] max-h-[640px] w-full max-w-[320px]">
              <Image
                src="/images/wb-cm.png"
                alt="Chief Minister of West Bengal"
                width={400}
                height={640}
                priority
                className="relative h-full w-full object-contain object-bottom drop-shadow-lg dark:drop-shadow-[0_16px_32px_rgba(0,0,0,0.35)]"
              />
            </div>
          </div>
        </div>
      </div>

      <SealWatermark position="top-left" />
    </>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function CustomerLoginPage() {
  useSystemTheme();

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 dark:bg-stone-950">
      <div className="flex flex-1 flex-col lg:flex-row">
        {/* Form side */}
        <div className="order-1 flex min-h-[min(100vh,960px)] flex-1 flex-col lg:order-2 lg:min-h-screen">
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 sm:px-10 lg:px-16">
            {/* Staff portal link */}
            <div className="mb-6 w-full max-w-md">
              <p className="text-xs text-stone-500 dark:text-stone-400 text-center">
                Hospital staff?{" "}
                <Link
                  href="/login"
                  className="font-medium text-stone-700 dark:text-stone-300 hover:underline"
                >
                  Go to Staff Portal →
                </Link>
              </p>
            </div>

            <div className="w-full max-w-lg">
              <AuthCard />
            </div>
          </div>

          <div className="flex flex-col items-center px-6 pb-10 pt-2 sm:px-10 sm:pb-12 lg:px-16">
            <WestBengalSeal priority className="h-24 drop-shadow-lg sm:h-28 lg:h-32" />
            <GovIdentity className="mt-5" />
          </div>
        </div>

        {/* Hero side */}
        <div className="relative order-2 lg:order-1 lg:w-[52%] xl:w-[55%]">
          <div className="absolute inset-0 overflow-hidden">
            <div
              className={cn(
                "absolute inset-0",
                "bg-gradient-to-br from-orange-100 via-amber-50 to-orange-50",
                "dark:from-stone-950 dark:via-amber-950/40 dark:to-stone-950",
              )}
            />
            <div aria-hidden className="absolute inset-0 opacity-100 dark:opacity-60">
              <div className="absolute -top-24 -left-24 h-[32rem] w-[32rem] rounded-full bg-orange-300/50 dark:bg-amber-900/25 blur-3xl" />
              <div className="absolute top-1/2 right-0 h-80 w-80 -translate-y-1/2 rounded-full bg-amber-200/60 dark:bg-orange-900/20 blur-3xl" />
              <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-orange-200/50 dark:bg-stone-800/40 blur-3xl" />
            </div>
          </div>
          <HeroPanel />
        </div>
      </div>

      <LoginFooter />
    </div>
  );
}
