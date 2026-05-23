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
import { AutocompleteSelect } from "@/components/ui/AutocompleteSelect";
import { StatusAlert } from "@/components/ui/Alert";
import { LoadingState } from "@/components/ui/Loading";
import { patientName } from "@/lib/format";
import { LAB_TEST_LABELS } from "@/lib/lab-tests";

export default function NewLabPage() {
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
  const [form, setForm] = useState({
    patient_id: preselectedPatient,
    ordering_doctor_id: "",
    test_code: "",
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
      const report = await api.labReports.create({
        patient_id: form.patient_id,
        test_code: form.test_code,
        ordering_doctor_id: form.ordering_doctor_id || undefined,
      });
      router.push(`/labs/${report.id}`);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to create lab order");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState />;

  const patientOptions = (data?.patients ?? []).map((p) => ({
    value: p.id,
    label: `${p.mrn} — ${patientName(p)}`,
  }));

  const doctorOptions = [
    { value: "", label: "None" },
    ...(data?.doctors ?? []).map((d) => ({
      value: d.id,
      label: `Dr. ${d.first_name} ${d.last_name}`,
    })),
  ];

  return (
    <div>
      <PageHeader
        title="New Lab Order"
        description="Order a laboratory test for a patient"
        actions={
          <Link href="/labs" className="text-sm text-zinc-600 dark:text-zinc-400 hover:underline">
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
            options={[{ value: "", label: "Select patient..." }, ...patientOptions]}
          />
          <Select
            label="Ordering Doctor"
            value={form.ordering_doctor_id}
            onChange={(e) => setForm({ ...form, ordering_doctor_id: e.target.value })}
            options={doctorOptions}
          />
          <AutocompleteSelect
            label="Test Code"
            required
            value={form.test_code}
            onChange={(test_code) => setForm({ ...form, test_code })}
            options={LAB_TEST_LABELS}
            placeholder="Search tests... e.g. CBC, LFT, ECG"
          />
          <div className="flex gap-2">
            <Button type="submit" disabled={saving || !form.patient_id}>
              {saving ? "Ordering..." : "Create Order"}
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
