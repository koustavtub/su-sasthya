"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api, ApiClientError } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Input";
import { DateTimePicker } from "@/components/ui/DateTimePicker";
import { StatusAlert } from "@/components/ui/Alert";
import { LoadingState } from "@/components/ui/Loading";
import { patientName, doctorName, fromLocalDatetimeInput } from "@/lib/format";

export default function NewOpdAppointmentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedPatient = searchParams.get("patient") ?? "";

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

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);
  const end = new Date(tomorrow);
  end.setMinutes(30);

  const [form, setForm] = useState({
    patient_id: preselectedPatient,
    doctor_id: "",
    slot_start: tomorrow.toISOString().slice(0, 16),
    slot_end: end.toISOString().slice(0, 16),
  });

  useEffect(() => {
    if (preselectedPatient) {
      setForm((f) => ({ ...f, patient_id: preselectedPatient }));
    }
  }, [preselectedPatient]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.opd.appointments.create({
        patient_id: form.patient_id,
        doctor_id: form.doctor_id,
        slot_start: fromLocalDatetimeInput(form.slot_start),
        slot_end: fromLocalDatetimeInput(form.slot_end),
      });
      router.push("/opd/appointments");
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to book appointment");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState />;

  return (
    <div>
      <PageHeader
        title="Book OPD Appointment"
        description="Schedule an online outpatient visit"
        actions={
          <Link href="/opd/appointments" className="text-sm text-zinc-600 dark:text-zinc-400 hover:underline">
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
            label="Doctor"
            required
            value={form.doctor_id}
            onChange={(e) => setForm({ ...form, doctor_id: e.target.value })}
            options={[
              { value: "", label: "Select doctor..." },
              ...(data?.doctors ?? [])
                .filter((d) => d.is_active)
                .map((d) => ({
                  value: d.id,
                  label: `${doctorName(d)} — ${d.department}`,
                })),
            ]}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DateTimePicker
              label="Slot Start"
              required
              value={form.slot_start}
              onChange={(slot_start) => setForm({ ...form, slot_start })}
            />
            <DateTimePicker
              label="Slot End"
              required
              value={form.slot_end}
              onChange={(slot_end) => setForm({ ...form, slot_end })}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={saving || !form.patient_id || !form.doctor_id}>
              {saving ? "Booking..." : "Book Appointment"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
