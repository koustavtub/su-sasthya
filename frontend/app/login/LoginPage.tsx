"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Shield,
  User,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { StatusAlert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useSystemTheme } from "@/hooks/useSystemTheme";
import { cn } from "@/lib/cn";
import { iconSurface } from "@/lib/icon-surfaces";
import { FaLock } from "react-icons/fa6";

function WestBengalSeal({ className }: { className?: string }) {
  return (
    <Image
      src="/images/seal-of-West-Bengal.svg"
      alt="Seal of West Bengal"
      width={1289}
      height={1109}
      priority
      className={cn(
        "h-auto w-auto object-contain drop-shadow-md",
        "dark:brightness-0 dark:invert",
        className,
      )}
    />
  );
}

function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(username, password);
      router.replace(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid credentials");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <StatusAlert variant="destructive" title="Sign in failed">
          {error}
        </StatusAlert>
      )}

      <div className="relative">
        <User className="absolute left-3.5 top-[2.45rem] h-4 w-4 text-stone-400 pointer-events-none" />
        <Input
          label="Username"
          required
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="pl-10"
          placeholder="Enter your username"
        />
      </div>

      <div className="relative">
        <Lock className="absolute left-3.5 top-[2.45rem] h-4 w-4 text-stone-400 pointer-events-none" />
        <Input
          label="Password"
          required
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="pl-10 pr-10"
          placeholder="Enter your password"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-[2.45rem] text-stone-400 hover:text-stone-600 dark:hover:text-stone-300"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={loading}
        className="w-full shadow-md"
      >
        {loading ? "Logging in..." : "Log in"}
        {!loading && <ArrowRight className="h-4 w-4" />}
      </Button>

      <p className="text-center text-xs text-stone-500 dark:text-stone-500">
        Dev sign-in: username and password are the role name (e.g.{" "}
        <span className="font-mono">doctor</span>/<span className="font-mono">doctor</span>,{" "}
        <span className="font-mono">nurse</span>/<span className="font-mono">nurse</span>,{" "}
        <span className="font-mono">super_admin</span>/<span className="font-mono">super_admin</span>).
      </p>
    </form>
  );
}

const features = [
  { icon: Activity, text: "Patient records & clinical workflows" },
  { icon: Shield, text: "Role-based access via Keycloak SSO" },
];

function GovIdentity({ className }: { className?: string }) {
  return (
    <div className={cn("text-center", className)}>
      <div
        aria-hidden
        className="mx-auto mb-3 h-px w-12 bg-gradient-to-r from-transparent via-orange-500/70 to-transparent dark:via-amber-500/70"
      />
      <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-orange-800/85 dark:text-amber-400/90 sm:text-xs">
        Government of West Bengal
      </p>
      <p className="mt-1 text-sm text-stone-700 dark:text-stone-300">
        Health &amp; Family Welfare Department
      </p>
    </div>
  );
}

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
        Modern hospital operations, simplified.
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-stone-600 dark:text-stone-300 sm:text-base lg:text-lg">
        Sign in to manage patients, appointments, labs, beds, and more across West
        Bengal&apos;s health network.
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
        © {year} Su Swasthya. All rights reserved.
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

      <div
        aria-hidden
        className="pointer-events-none absolute top-6 left-6 h-44 w-44 opacity-[0.09] sm:top-8 sm:left-8 sm:h-52 sm:w-52 lg:h-64 lg:w-64 lg:opacity-[0.08] dark:opacity-[0.06] xl:h-72 xl:w-72"
      >
        <WestBengalSeal className="h-full w-full" />
      </div>
    </>
  );
}

export default function LoginPage() {
  useSystemTheme();

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 dark:bg-stone-950">
      <div className="flex flex-1 flex-col lg:flex-row">
        <div className="order-1 flex min-h-[min(100vh,960px)] flex-1 flex-col lg:order-2 lg:min-h-screen">
          <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 sm:px-10 lg:px-16">
            <div className="w-full max-w-md">
              <div
                className={cn(
                  "rounded-2xl border border-stone-200/80 dark:border-stone-800",
                  "bg-white dark:bg-stone-900 p-8 sm:p-10",
                  "shadow-xl shadow-stone-300/30 dark:shadow-black/30",
                )}
              >
                <div className="mb-6 text-center">
                  
                  <p className="text-xs font-medium uppercase tracking-[0.18em] text-orange-800/75 dark:text-amber-400/80">
                  <FaLock className="size-3 mr-1 inline-block" />Secure access
                  </p>
                  <h2 className="mt-2 text-xl font-semibold text-stone-900 dark:text-stone-50">
                    Log in to your account
                  </h2>
                </div>

                <LoginForm />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center px-6 pb-10 pt-2 sm:px-10 sm:pb-12 lg:px-16">
            <WestBengalSeal className="h-24 drop-shadow-lg sm:h-28 lg:h-32" />
            <GovIdentity className="mt-5" />
          </div>
        </div>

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
