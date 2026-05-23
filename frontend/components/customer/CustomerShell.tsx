"use client";

import { CustomerNavbar } from "./CustomerNavbar";
import { SealWatermark } from "./GovBranding";

export function CustomerShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col bg-stone-50 dark:bg-stone-950">
      <SealWatermark position="bottom-left" fixed />

      <CustomerNavbar />

      <main className="relative z-10 mx-auto w-full max-w-7xl flex-1 px-4 py-8 pb-24 sm:px-6 lg:px-8 lg:pb-8">
        {children}
      </main>

      <footer className="relative z-10 border-t border-stone-200/80 bg-white/70 px-4 py-5 text-center dark:border-stone-800 dark:bg-stone-950/70">
        <p className="text-xs font-medium text-stone-600 dark:text-stone-400">
          Government of West Bengal · Health &amp; Family Welfare Department
        </p>
        <p className="mt-1 text-xs text-stone-400 dark:text-stone-500">
          © {new Date().getFullYear()} Su Swasthya Citizen Portal
        </p>
      </footer>
    </div>
  );
}
