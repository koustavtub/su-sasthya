"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, ApiClientError } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { DateTimePicker } from "@/components/ui/DateTimePicker";
import { AutocompleteSelect } from "@/components/ui/AutocompleteSelect";
import { StatusAlert } from "@/components/ui/Alert";
import { LoadingState } from "@/components/ui/Loading";
import { patientName, doctorName, fromLocalDatetimeInput } from "@/lib/format";
import { OT_ROOMS } from "@/lib/ot-rooms";
import { SURGICAL_PROCEDURES } from "@/lib/ot-rooms";

export default function NewOtCasePage() {
  const router = useRouter();
  const fetchData = useCallback(async () => {
    const [patients, doctors] = await Promise.all([
      api.patients.list(),
      api.doctors.list(),
    ]);
    return { patients, doctors };
  }, []);

  const { data, loading } = useAsync(fetchData, []);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const start = new Date();
  start.setHours(start.getHours() + 2, 0, 0, 0);
  const end = new Date(start);
  end.setHours(end.getHours() + 2);

  const [form, setForm] = useState({
    patient_id: "",
    surgeon_id: "",
    ot_room: "",
    procedure_name: "",
    scheduled_start: start.toISOString().slice(0, 16),
    scheduled_end: end.toISOString().slice(0, 16),
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const otCase = await api.ot.create({
        patient_id: form.patient_id,
        surgeon_id: form.surgeon_id,
        ot_room: form.ot_room,
        procedure_name: form.procedure_name,
        scheduled_start: fromLocalDatetimeInput(form.scheduled_start),
        scheduled_end: fromLocalDatetimeInput(form.scheduled_end),
      });
      router.push(`/ot/${otCase.id}`);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to schedule surgery");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState />;

  return (
    <div>
      <PageHeader
        title="Schedule Surgery"
        description="Create a new operating theater case"
        actions={
          <Link href="/ot" className="text-sm text-zinc-600 dark:text-zinc-400 hover:underline">
            Back to list
          </Link>
        }
      />

      {error && (
        <StatusAlert variant="destructive" title="Error" className="mb-6">
          {error}
        </StatusAlert>
      )}

      <Card className="max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Patient"
            required
            value={form.patient_id}
            onChange={(e) => setForm({ ...form, patient_id: e.target.value })}
            options={[
              { value: "", label: "Select patient..." },
              ...(data?.patients ?? []).map((p) => ({
                value: p.id,
                label: `${p.mrn} — ${patientName(p)}`,
              })),
            ]}
          />
          <Select
            label="Surgeon"
            required
            value={form.surgeon_id}
            onChange={(e) => setForm({ ...form, surgeon_id: e.target.value })}
            options={[
              { value: "", label: "Select surgeon..." },
              ...(data?.doctors ?? [])
                .filter((d) => d.is_active)
                .map((d) => ({
                  value: d.id,
                  label: doctorName(d),
                })),
            ]}
          />
          <AutocompleteSelect
            label="Procedure Name"
            required
            value={form.procedure_name}
            onChange={(procedure_name) => setForm({ ...form, procedure_name })}
            options={SURGICAL_PROCEDURES}
            placeholder="Search procedures... e.g. Appendicectomy, LSCS"
          />
          <AutocompleteSelect
            label="OT Room"
            required
            value={form.ot_room}
            onChange={(ot_room) => setForm({ ...form, ot_room })}
            options={OT_ROOMS}
            placeholder="Search OT rooms... e.g. OT-1, Emergency OT"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DateTimePicker
              label="Scheduled Start"
              required
              value={form.scheduled_start}
              onChange={(scheduled_start) => setForm({ ...form, scheduled_start })}
            />
            <DateTimePicker
              label="Scheduled End"
              required
              value={form.scheduled_end}
              onChange={(scheduled_end) => setForm({ ...form, scheduled_end })}
            />
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? "Scheduling..." : "Schedule Surgery"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
