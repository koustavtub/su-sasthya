"use client";

import { useState } from "react";
import {
  ArrowRight,
  BedDouble,
  Calendar,
  Check,
  FlaskConical,
  HeartPulse,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/auth/AuthProvider";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import {
  completeOnboarding,
  type OnboardingPreferences,
} from "@/lib/onboarding";
import { formatRole, getPrimaryRole, getRoles } from "@/lib/auth";

const STEPS = ["welcome", "role", "tour", "preferences", "done"] as const;
type Step = (typeof STEPS)[number];

const tourItems = [
  { icon: Users, title: "Patients", desc: "Register, search, and manage patient records" },
  { icon: Calendar, title: "OPD & Scheduling", desc: "Book appointments and manage walk-in queues" },
  { icon: FlaskConical, title: "Labs", desc: "Order tests and track results through completion" },
  { icon: BedDouble, title: "Beds & OT", desc: "Monitor ward occupancy and surgery schedules" },
];

export function OnboardingFlow() {
  const { user, displayName, refreshOnboarding } = useAuth();
  const [step, setStep] = useState<Step>("welcome");
  const [prefs, setPrefs] = useState<OnboardingPreferences>({
    primaryRole: user ? getPrimaryRole(getRoles(user)) : "",
    theme: "system",
    compactNav: false,
  });

  if (!user) return null;

  const roles = getRoles(user);
  const userId = user.sub;

  const stepIndex = STEPS.indexOf(step);
  const progress = ((stepIndex + 1) / STEPS.length) * 100;

  function next() {
    const i = STEPS.indexOf(step);
    if (i < STEPS.length - 1) setStep(STEPS[i + 1]);
  }

  function back() {
    const i = STEPS.indexOf(step);
    if (i > 0) setStep(STEPS[i - 1]);
  }

  function finish() {
    completeOnboarding(userId, prefs);
    refreshOnboarding();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-zinc-950/60 backdrop-blur-sm" />

      <div className={cn(
        "relative w-full sm:max-w-lg max-h-[92vh] sm:max-h-[85vh] overflow-y-auto",
        "bg-white dark:bg-zinc-900 rounded-t-2xl sm:rounded-2xl",
        "border border-zinc-200 dark:border-zinc-800 shadow-2xl",
      )}>
        {/* Progress bar */}
        <div className="h-1 bg-zinc-100 dark:bg-zinc-800">
          <div
            className="h-full bg-primary dark:bg-primary-light transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="p-6 sm:p-8">
          {step === "welcome" && (
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-subtle dark:bg-primary-muted/30">
                <Sparkles className="h-8 w-8 text-primary dark:text-primary-light" />
              </div>
              <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                Welcome, {displayName.split(" ")[0]}!
              </h2>
              <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Su Swasthya is your hospital management workspace. Let&apos;s take a minute to set things up before you dive in.
              </p>
            </div>
          )}

          {step === "role" && (
            <div>
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-1">
                Your role
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
                We detected these roles from your account. Pick your primary role for a tailored experience.
              </p>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {roles.map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setPrefs({ ...prefs, primaryRole: role })}
                    className={cn(
                      "w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm text-left transition-all",
                      prefs.primaryRole === role
                        ? "bg-primary-subtle dark:bg-primary-muted/30 border-2 border-primary text-primary dark:text-primary-light"
                        : "bg-zinc-50 dark:bg-zinc-800/50 border-2 border-transparent hover:border-zinc-200 dark:hover:border-zinc-700",
                    )}
                  >
                    <span className="font-medium text-zinc-900 dark:text-zinc-50">
                      {formatRole(role)}
                    </span>
                    {prefs.primaryRole === role && (
                      <Check className="h-4 w-4 text-primary dark:text-primary-light" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === "tour" && (
            <div>
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-1">
                Quick tour
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
                Here&apos;s what you can do in Su Swasthya.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {tourItems.map(({ icon: Icon, title, desc }) => (
                  <div
                    key={title}
                    className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800"
                  >
                    <Icon className="h-5 w-5 text-primary dark:text-primary-light mb-2" />
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{title}</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === "preferences" && (
            <div>
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-1">
                Preferences
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-6">
                Customize your workspace appearance.
              </p>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50 mb-2">Theme</p>
                  <div className="grid grid-cols-3 gap-2">
                    {(["light", "dark", "system"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setPrefs({ ...prefs, theme: t })}
                        className={cn(
                          "py-2.5 rounded-xl text-sm font-medium capitalize transition-all",
                          prefs.theme === t
                            ? "bg-primary text-primary-foreground"
                            : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700",
                        )}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="flex items-center justify-between p-4 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 cursor-pointer">
                  <div>
                    <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">Compact navigation</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">Show icons only in sidebar</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={prefs.compactNav}
                    onChange={(e) => setPrefs({ ...prefs, compactNav: e.target.checked })}
                    className="h-4 w-4 rounded border-zinc-300 text-primary focus:ring-primary-ring"
                  />
                </label>
              </div>
            </div>
          )}

          {step === "done" && (
            <div className="text-center">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-950/40">
                <Check className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                You&apos;re all set!
              </h2>
              <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                Your workspace is ready. Start managing hospital operations from your dashboard.
              </p>
              <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-100 dark:bg-zinc-800 text-sm">
                <HeartPulse className="h-4 w-4 text-primary dark:text-primary-light" />
                <span className="text-zinc-700 dark:text-zinc-300">
                  {formatRole(prefs.primaryRole)}
                </span>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-zinc-100 dark:border-zinc-800">
            {step !== "welcome" ? (
              <Button variant="ghost" size="sm" onClick={back}>
                Back
              </Button>
            ) : (
              <div />
            )}

            {step === "done" ? (
              <Button onClick={finish} className="shadow-lg shadow-primary/20">
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button onClick={next}>
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
