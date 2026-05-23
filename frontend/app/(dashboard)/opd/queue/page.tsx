"use client";

import { useCallback, useState } from "react";
import { api, ApiClientError } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { toast } from "sonner";
import { ErrorBanner } from "@/components/ui/Banners";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { StatusAlert } from "@/components/ui/Alert";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { TokenQrCode } from "@/components/TokenQrCode";
import { formatDateTime, patientName, doctorName } from "@/lib/format";
import type { OpdTicket } from "@/lib/types";

export default function OpdQueuePage() {
  const fetchData = useCallback(async () => {
    const [patients, doctors, hospitals] = await Promise.all([
      api.patients.list(),
      api.doctors.list(),
      api.reference.hospitals(),
    ]);
    return { patients, doctors, hospitals };
  }, []);

  const { data } = useAsync(fetchData, []);
  const [ticket, setTicket] = useState<OpdTicket | null>(null);
  const [lookupToken, setLookupToken] = useState("");
  const [lookupHospitalId, setLookupHospitalId] = useState("");
  const [lookedUp, setLookedUp] = useState<OpdTicket | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [issueForm, setIssueForm] = useState({
    patient_id: "",
    doctor_id: "",
    hospital_id: "",
  });

  const hospitalOptions = (data?.hospitals ?? []).map((h) => ({
    value: h.id,
    label: h.short_name ? `${h.short_name} — ${h.district}` : h.name,
  }));

  async function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const t = await api.opd.tickets.create({
        patient_id: issueForm.patient_id,
        hospital_id: issueForm.hospital_id,
        doctor_id: issueForm.doctor_id || undefined,
      });
      setTicket(t);
      setLookupHospitalId(t.hospital_id);
      toast.success(`Token ${t.token} issued — Queue #${t.queue_number}`);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to issue ticket");
    } finally {
      setLoading(false);
    }
  }

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const t = await api.opd.tickets.get(lookupToken, lookupHospitalId);
      setLookedUp(t);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Ticket not found");
      setLookedUp(null);
    } finally {
      setLoading(false);
    }
  }

  async function handleServe(id: string, status: string) {
    setLoading(true);
    setError(null);
    try {
      const t = await api.opd.tickets.serve(id, status);
      setLookedUp(t);
      toast.success(`Ticket updated to ${status}`);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to update ticket");
    } finally {
      setLoading(false);
    }
  }

  const activeTicket = lookedUp ?? ticket;

  return (
    <div>
      <PageHeader
        title="OPD Queue"
        description="Walk-in ticket kiosk and queue management"
      />

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardTitle>Issue Walk-in Ticket</CardTitle>
          <CardDescription className="mb-4">
            Generate a daily queue token for a patient at this hospital
          </CardDescription>
          <form onSubmit={handleIssue} className="space-y-4">
            <Select
              label="Hospital"
              required
              value={issueForm.hospital_id}
              onChange={(e) =>
                setIssueForm({ ...issueForm, hospital_id: e.target.value })
              }
              options={[
                { value: "", label: "Select hospital..." },
                ...hospitalOptions,
              ]}
            />
            <Select
              label="Patient"
              required
              value={issueForm.patient_id}
              onChange={(e) =>
                setIssueForm({ ...issueForm, patient_id: e.target.value })
              }
              options={[
                { value: "", label: "Select patient..." },
                ...(data?.patients ?? []).map((p) => ({
                  value: p.id,
                  label: `${p.mrn} — ${patientName(p)}`,
                })),
              ]}
            />
            <Select
              label="Doctor (optional)"
              value={issueForm.doctor_id}
              onChange={(e) =>
                setIssueForm({ ...issueForm, doctor_id: e.target.value })
              }
              options={[
                { value: "", label: "Any available" },
                ...(data?.doctors ?? [])
                  .filter((d) => d.is_active)
                  .map((d) => ({
                    value: d.id,
                    label: doctorName(d),
                  })),
              ]}
            />
            <Button
              type="submit"
              disabled={
                loading || !issueForm.patient_id || !issueForm.hospital_id
              }
            >
              Issue Ticket
            </Button>
          </form>

          {ticket && (
            <div className="mt-6 space-y-4">
              <StatusAlert variant="success" title="Ticket issued">
                Token: <strong>{ticket.token}</strong> · Queue #{ticket.queue_number}
              </StatusAlert>
              <TokenQrCode
                patientId={ticket.patient_id}
                tokenNumber={ticket.token}
                size={160}
                label="Patient QR for OPD check-in"
              />
            </div>
          )}
        </Card>

        <Card>
          <CardTitle>Lookup / Serve Ticket</CardTitle>
          <CardDescription className="mb-4">
            Find a ticket by hospital and token number
          </CardDescription>
          <form onSubmit={handleLookup} className="space-y-4">
            <Select
              label="Hospital"
              required
              value={lookupHospitalId}
              onChange={(e) => setLookupHospitalId(e.target.value)}
              options={[
                { value: "", label: "Select hospital..." },
                ...hospitalOptions,
              ]}
            />
            <Input
              label="Token number"
              placeholder="e.g. 0042"
              value={lookupToken}
              onChange={(e) => setLookupToken(e.target.value)}
            />
            <Button
              type="submit"
              variant="secondary"
              disabled={loading || !lookupToken || !lookupHospitalId}
            >
              Lookup
            </Button>
          </form>

          {activeTicket && lookedUp && (
            <div className="mt-6 space-y-4">
              <dl className="text-sm space-y-2">
                <div className="flex justify-between">
                  <dt className="text-zinc-600 dark:text-zinc-400">Token</dt>
                  <dd className="font-mono font-semibold">{activeTicket.token}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-600 dark:text-zinc-400">Queue #</dt>
                  <dd>{activeTicket.queue_number}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-600 dark:text-zinc-400">Status</dt>
                  <dd>
                    <Badge variant={statusBadgeVariant(activeTicket.status)}>
                      {activeTicket.status}
                    </Badge>
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-zinc-600 dark:text-zinc-400">Issued</dt>
                  <dd>{formatDateTime(activeTicket.issued_at)}</dd>
                </div>
              </dl>
              <TokenQrCode
                patientId={activeTicket.patient_id}
                tokenNumber={activeTicket.token}
                size={120}
                label=""
              />
              {activeTicket.status === "waiting" && (
                <Button
                  size="sm"
                  onClick={() => handleServe(activeTicket.id, "serving")}
                  disabled={loading}
                >
                  Start Serving
                </Button>
              )}
              {activeTicket.status === "serving" && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleServe(activeTicket.id, "served")}
                  disabled={loading}
                >
                  Mark Served
                </Button>
              )}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
