import { Suspense } from "react";
import { LoadingState } from "@/components/ui/Loading";
import NewLabPage from "./NewLabPage";

export default function Page() {
  return (
    <Suspense fallback={<LoadingState />}>
      <NewLabPage />
    </Suspense>
  );
}
