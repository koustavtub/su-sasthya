import { Suspense } from "react";
import { LoadingState } from "@/components/ui/Loading";
import LoginPage from "./LoginPage";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <LoadingState message="Loading..." />
        </div>
      }
    >
      <LoginPage />
    </Suspense>
  );
}
