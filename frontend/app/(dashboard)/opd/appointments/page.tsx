"use client";

import { useCallback } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { ErrorBanner } from "@/components/ui/Banners";
import { PageHeader } from "@/components/ui/PageHeader";
import { LinkButton, Button } from "@/components/ui/Button";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { LoadingState, EmptyState } from "@/components/ui/Loading";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { formatDateTime } from "@/lib/format";
import { ApiClientError } from "@/lib/api";
import { useState } from "react";

export default function OpdAppointmentsPage() {
  const fetchAppointments = useCallback(() => api.opd.appointments.list(), []);
  const { data, loading, error, reload } = useAsync(fetchAppointments, []);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleCancel(id: string) {
    setCancelling(id);
    setActionError(null);
    try {
      await api.opd.appointments.cancel(id);
      reload();
    } catch (err) {
      setActionError(err instanceof ApiClientError ? err.message : "Failed to cancel");
    } finally {
      setCancelling(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="OPD Appointments"
        description="Online outpatient appointment bookings"
        actions={<LinkButton href="/opd/appointments/new">Book Appointment</LinkButton>}
      />

      {error && <ErrorBanner message={error} />}
      {actionError && <ErrorBanner message={actionError} />}

      {loading ? (
        <LoadingState />
      ) : !data?.length ? (
        <EmptyState
          title="No appointments"
          action={<LinkButton href="/opd/appointments/new">Book Appointment</LinkButton>}
        />
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Patient</TH>
              <TH>Doctor</TH>
              <TH>Slot</TH>
              <TH>Status</TH>
              <TH>Type</TH>
              <TH></TH>
            </TR>
          </THead>
          <TBody>
            {data.map((a) => (
              <TR key={a.id}>
                <TD className="font-mono text-xs">{a.patient_id.slice(0, 8)}…</TD>
                <TD className="font-mono text-xs">{a.doctor_id.slice(0, 8)}…</TD>
                <TD>
                  {formatDateTime(a.slot_start)} – {formatDateTime(a.slot_end).split(", ").pop()}
                </TD>
                <TD>
                  <Badge variant={statusBadgeVariant(a.status)}>{a.status}</Badge>
                </TD>
                <TD className="capitalize">{a.appointment_type}</TD>
                <TD>
                  {a.status === "booked" && (
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={cancelling === a.id}
                      onClick={() => handleCancel(a.id)}
                    >
                      {cancelling === a.id ? "..." : "Cancel"}
                    </Button>
                  )}
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  );
}
