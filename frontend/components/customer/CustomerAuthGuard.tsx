"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCustomerAuth } from "./CustomerAuthProvider";

export function CustomerAuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useCustomerAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isPublic = pathname === "/customer/login";

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated && !isPublic) {
      router.replace(`/customer/login?redirect=${encodeURIComponent(pathname)}`);
    }

    if (isAuthenticated && isPublic) {
      router.replace("/customer");
    }
  }, [isAuthenticated, isLoading, pathname, router, isPublic]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50 dark:bg-stone-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-stone-500">Loading…</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated && !isPublic) {
    return null;
  }

  return <>{children}</>;
}
