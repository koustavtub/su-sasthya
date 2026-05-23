"use client";

import { useCallback, useState } from "react";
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
import { DatePicker } from "@/components/ui/DatePicker";
import { LoadingState } from "@/components/ui/Loading";
import { formatDate, patientName } from "@/lib/format";

export default function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPatient = useCallback(() => api.patients.get(id), [id]);
  const { data: patient, loading, error: loadError, reload } = useAsync(fetchPatient, [id]);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    date_of_birth: "",
    gender: "",
    phone: "",
    email: "",
  });

  function startEdit() {
    if (!patient) return;
    setForm({
      first_name: patient.first_name,
      last_name: patient.last_name,
      date_of_birth: patient.date_of_birth,
      gender: patient.gender,
      phone: patient.phone ?? "",
      email: patient.email ?? "",
    });
    setEditing(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.patients.update(id, {
        first_name: form.first_name,
        last_name: form.last_name,
        date_of_birth: form.date_of_birth,
        gender: form.gender,
        phone: form.phone || undefined,
        email: form.email || undefined,
      });
      setEditing(false);
      toast.success("Patient updated successfully");
      reload();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to update patient");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState />;
  if (loadError) return <ErrorBanner message={loadError} />;
  if (!patient) return <ErrorBanner message="Patient not found" />;

  return (
    <div>
      <PageHeader
        title={patientName(patient)}
        description={`MRN: ${patient.mrn}`}
        actions={
          <div className="flex gap-2">
            {!editing && (
              <Button variant="ghost" onClick={startEdit}>
                Edit
              </Button>
            )}
            <Link href="/patients" className="text-sm text-zinc-600 dark:text-zinc-400 hover:underline self-center">
              Back to list
            </Link>
          </div>
        }
      />

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          {editing ? (
            <form onSubmit={handleSave} className="space-y-4">
              <CardTitle>Edit Patient</CardTitle>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="First Name"
                  required
                  value={form.first_name}
                  onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                />
                <Input
                  label="Last Name"
                  required
                  value={form.last_name}
                  onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                />
                <DatePicker
                  label="Date of Birth"
                  required
                  captionLayout="dropdown"
                  max={new Date().toISOString().split("T")[0]}
                  value={form.date_of_birth}
                  onChange={(date_of_birth) => setForm({ ...form, date_of_birth })}
                />
                <Select
                  label="Gender"
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  options={[
                    { value: "male", label: "Male" },
                    { value: "female", label: "Female" },
                    { value: "other", label: "Other" },
                  ]}
                />
                <Input
                  label="Phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
                <Input
                  label="Email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <>
              <CardTitle>Demographics</CardTitle>
              <CardDescription className="mb-4">Patient identification and contact details</CardDescription>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <Field label="MRN" value={patient.mrn} mono />
                <Field label="Date of Birth" value={formatDate(patient.date_of_birth)} />
                <Field label="Gender" value={patient.gender} />
                <Field label="Phone" value={patient.phone ?? "—"} />
                <Field label="Email" value={patient.email ?? "—"} />
                <Field label="Registered" value={formatDate(patient.created_at)} />
              </dl>
            </>
          )}
        </Card>

        <Card>
          <CardTitle>Quick Links</CardTitle>
          <CardDescription className="mb-4">Related workflows</CardDescription>
          <div className="space-y-2">
            <QuickLink href={`/opd/appointments/new?patient=${id}`} label="Book OPD Appointment" />
            <QuickLink href={`/labs/new?patient=${id}`} label="Order Lab Test" />
            <QuickLink href="/opd/queue" label="Issue Walk-in Ticket" />
          </div>
        </Card>
      </div>
    </div>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <dt className="text-zinc-600 dark:text-zinc-400">{label}</dt>
      <dd className={`text-zinc-900 dark:text-zinc-50 font-medium mt-0.5 capitalize ${mono ? "font-mono text-xs" : ""}`}>
        {value}
      </dd>
    </div>
  );
}

function QuickLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="block px-3 py-2 rounded-lg text-sm text-primary dark:text-primary-light hover:bg-primary-subtle dark:hover:bg-primary-muted/30 no-underline"
    >
      {label}
    </Link>
  );
}
