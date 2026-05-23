import { Suspense } from "react";
import { LoadingState } from "@/components/ui/Loading";
import NewOpdAppointmentPage from "./NewOpdAppointmentPage";

export default function Page() {
  return (
    <Suspense fallback={<LoadingState />}>
      <NewOpdAppointmentPage />
    </Suspense>
  );
}
