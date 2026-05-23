"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api, ApiClientError } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { toast } from "sonner";
import { ErrorBanner } from "@/components/ui/Banners";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { DateTimePicker } from "@/components/ui/DateTimePicker";
import { LoadingState } from "@/components/ui/Loading";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { formatDateTime, toLocalDatetimeInput, fromLocalDatetimeInput } from "@/lib/format";

const STATUS_OPTIONS = [
  { value: "scheduled", label: "Scheduled" },
  { value: "in_progress", label: "In Progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function OtCaseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCase = useCallback(() => api.ot.list().then((cases) => cases.find((c) => c.id === id)), [id]);
  const { data: otCase, loading, error: loadError, reload } = useAsync(fetchCase, [id]);

  const [form, setForm] = useState({
    ot_room: "",
    procedure_name: "",
    scheduled_start: "",
    scheduled_end: "",
    status: "",
  });

  useEffect(() => {
    if (otCase) {
      setForm({
        ot_room: otCase.ot_room,
        procedure_name: otCase.procedure_name,
        scheduled_start: toLocalDatetimeInput(otCase.scheduled_start),
        scheduled_end: toLocalDatetimeInput(otCase.scheduled_end),
        status: otCase.status,
      });
    }
  }, [otCase]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.ot.update(id, {
        ot_room: form.ot_room,
        procedure_name: form.procedure_name,
        scheduled_start: fromLocalDatetimeInput(form.scheduled_start),
        scheduled_end: fromLocalDatetimeInput(form.scheduled_end),
        status: form.status,
      });
      toast.success("OT case updated");
      reload();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to update");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState />;
  if (loadError) return <ErrorBanner message={loadError} />;
  if (!otCase) return <ErrorBanner message="OT case not found" />;

  return (
    <div>
      <PageHeader
        title={otCase.procedure_name}
        description={`OT Room: ${otCase.ot_room}`}
        actions={
          <Link href="/ot" className="text-sm text-zinc-600 dark:text-zinc-400 hover:underline">
            Back to list
          </Link>
        }
      />

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardTitle>Case Details</CardTitle>
          <CardDescription className="mb-4">Current schedule information</CardDescription>
          <dl className="space-y-3 text-sm">
            <Row label="Status">
              <Badge variant={statusBadgeVariant(otCase.status)}>{otCase.status}</Badge>
            </Row>
            <Row label="Patient ID" value={otCase.patient_id} mono />
            <Row label="Surgeon ID" value={otCase.surgeon_id} mono />
            <Row label="Start" value={formatDateTime(otCase.scheduled_start)} />
            <Row label="End" value={formatDateTime(otCase.scheduled_end)} />
          </dl>
        </Card>

        <Card>
          <CardTitle>Update Case</CardTitle>
          <CardDescription className="mb-4">Reschedule or change status</CardDescription>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Procedure"
              required
              value={form.procedure_name}
              onChange={(e) => setForm({ ...form, procedure_name: e.target.value })}
            />
            <Input
              label="OT Room"
              required
              value={form.ot_room}
              onChange={(e) => setForm({ ...form, ot_room: e.target.value })}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={STATUS_OPTIONS}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <DateTimePicker
                label="Start"
                required
                value={form.scheduled_start}
                onChange={(scheduled_start) => setForm({ ...form, scheduled_start })}
              />
              <DateTimePicker
                label="End"
                required
                value={form.scheduled_end}
                onChange={(scheduled_end) => setForm({ ...form, scheduled_end })}
              />
            </div>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
  children,
}: {
  label: string;
  value?: string;
  mono?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex justify-between items-center">
      <dt className="text-zinc-600 dark:text-zinc-400">{label}</dt>
      <dd className={`text-zinc-900 dark:text-zinc-50 font-medium ${mono ? "font-mono text-xs" : ""}`}>
        {children ?? value}
      </dd>
    </div>
  );
}
