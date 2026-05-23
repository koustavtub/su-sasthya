"use client";

import { useCallback, useState } from "react";
import { api, ApiClientError } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { toast } from "sonner";
import { ErrorBanner } from "@/components/ui/Banners";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select, Textarea } from "@/components/ui/Input";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { LoadingState, EmptyState } from "@/components/ui/Loading";
import { Badge, statusBadgeVariant } from "@/components/ui/Badge";
import { formatDateTime, patientName } from "@/lib/format";

export default function NotificationsPage() {
  const fetchData = useCallback(async () => {
    const [notifications, patients] = await Promise.all([
      api.notifications.list(),
      api.patients.list(),
    ]);
    return { notifications, patients };
  }, []);

  const { data, loading, error, reload } = useAsync(fetchData, []);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [form, setForm] = useState({
    patient_id: "",
    channel: "sms",
    template: "appointment_reminder",
    payload: '{"message": "Your appointment is tomorrow"}',
  });

  async function handleEnqueue(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setActionError(null);
    try {
      const payload = JSON.parse(form.payload) as Record<string, unknown>;
      await api.notifications.enqueue({
        patient_id: form.patient_id || undefined,
        channel: form.channel,
        template: form.template,
        payload,
      });
      toast.success("Notification enqueued");
      reload();
    } catch (err) {
      if (err instanceof SyntaxError) {
        setActionError("Payload must be valid JSON");
      } else {
        setActionError(err instanceof ApiClientError ? err.message : "Failed to enqueue");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Monitor outbox and enqueue patient notifications"
      />

      {(error || actionError) && <ErrorBanner message={error ?? actionError!} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Card className="lg:col-span-1">
          <CardTitle>Enqueue Notification</CardTitle>
          <CardDescription className="mb-4">Send a notification to the outbox queue</CardDescription>
          <form onSubmit={handleEnqueue} className="space-y-4">
            <Select
              label="Patient (optional)"
              value={form.patient_id}
              onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
              options={[
                { value: "", label: "No specific patient" },
                ...(data?.patients ?? []).map((p) => ({
                  value: p.id,
                  label: patientName(p),
                })),
              ]}
            />
            <Select
              label="Channel"
              value={form.channel}
              onChange={(e) => setForm({ ...form, channel: e.target.value })}
              options={[
                { value: "sms", label: "SMS" },
                { value: "email", label: "Email" },
                { value: "push", label: "Push" },
              ]}
            />
            <Input
              label="Template"
              required
              value={form.template}
              onChange={(e) => setForm({ ...form, template: e.target.value })}
            />
            <Textarea
              label="Payload (JSON)"
              required
              value={form.payload}
              onChange={(e) => setForm({ ...form, payload: e.target.value })}
              className="font-mono text-xs"
            />
            <Button type="submit" disabled={saving}>
              {saving ? "Enqueueing..." : "Enqueue"}
            </Button>
          </form>
        </Card>

        <div className="lg:col-span-2">
          {loading ? (
            <LoadingState />
          ) : !data?.notifications.length ? (
            <EmptyState title="No notifications in outbox" />
          ) : (
            <Table>
              <THead>
                <TR>
                  <TH>Channel</TH>
                  <TH>Template</TH>
                  <TH>Status</TH>
                  <TH>Scheduled</TH>
                  <TH>Sent</TH>
                </TR>
              </THead>
              <TBody>
                {data.notifications.map((n) => (
                  <TR key={n.id}>
                    <TD className="uppercase text-xs">{n.channel}</TD>
                    <TD>{n.template}</TD>
                    <TD>
                      <Badge variant={statusBadgeVariant(n.status)}>{n.status}</Badge>
                    </TD>
                    <TD>{formatDateTime(n.scheduled_at)}</TD>
                    <TD>{n.sent_at ? formatDateTime(n.sent_at) : "—"}</TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          )}
        </div>
      </div>
    </div>
  );
}
