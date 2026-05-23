"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { LoadingState } from "@/components/ui/Loading";

function loginPath(redirect?: string) {
  if (!redirect || redirect === "/login") return "/login";
  return `/login?redirect=${encodeURIComponent(redirect)}`;
}

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // Customer portal has its own separate auth guard — exclude from admin auth checks.
  const isPublic = pathname === "/login" || pathname.startsWith("/customer");

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated && !isPublic) {
      router.replace(loginPath(pathname));
    }

    if (isAuthenticated && pathname === "/login") {
      router.replace("/");
    }
    // Don't redirect authenticated admins away from the customer portal
  }, [isAuthenticated, isLoading, pathname, router, isPublic]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <LoadingState message="Loading session..." />
      </div>
    );
  }

  if (!isAuthenticated && !isPublic) {
    return null;
  }

  return <>{children}</>;
}
