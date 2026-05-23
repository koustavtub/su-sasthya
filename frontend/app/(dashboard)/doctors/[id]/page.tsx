"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api, ApiClientError } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { toast } from "sonner";
import { ErrorBanner } from "@/components/ui/Banners";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button, LinkButton } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AutocompleteSelect } from "@/components/ui/AutocompleteSelect";
import { LoadingState } from "@/components/ui/Loading";
import { HospitalMultiSelect } from "@/components/doctors/HospitalMultiSelect";
import { doctorName } from "@/lib/format";
import { SPECIALIZATIONS, normalizeSpecialization } from "@/lib/specializations";
import { DEPARTMENTS, normalizeDepartment } from "@/lib/departments";
import { DEGREE_LABELS, normalizeDegree } from "@/lib/degrees";

export default function EditDoctorPage() {
  const { id } = useParams<{ id: string }>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hospitalError, setHospitalError] = useState<string | null>(null);

  const fetchDoctor = useCallback(() => api.doctors.get(id), [id]);
  const fetchHospitals = useCallback(() => api.reference.hospitals(), []);
  const { data: doctor, loading, error: loadError, reload } = useAsync(fetchDoctor, [id]);
  const { data: hospitals } = useAsync(fetchHospitals, []);
  const hospitalList = hospitals ?? [];

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    department: "",
    specialization: "",
    degree: "",
    license_no: "",
    is_active: true,
    hospital_ids: [] as string[],
    primary_hospital_id: undefined as string | undefined,
  });

  useEffect(() => {
    if (doctor) {
      const primary = doctor.hospitals.find((h) => h.is_primary);
      setForm({
        first_name: doctor.first_name,
        last_name: doctor.last_name,
        department: normalizeDepartment(doctor.department) || doctor.department,
        specialization: normalizeSpecialization(doctor.specialization ?? ""),
        degree: doctor.degree ?? "",
        license_no: doctor.license_no ?? "",
        is_active: doctor.is_active,
        hospital_ids: doctor.hospitals.map((h) => h.hospital_id),
        primary_hospital_id: primary?.hospital_id ?? doctor.hospitals[0]?.hospital_id,
      });
    }
  }, [doctor]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.hospital_ids.length === 0) {
      setHospitalError("Select at least one hospital");
      return;
    }
    setHospitalError(null);
    setSaving(true);
    setError(null);
    try {
      await api.doctors.update(id, {
        first_name: form.first_name,
        last_name: form.last_name,
        department: normalizeDepartment(form.department) || form.department,
        specialization: normalizeSpecialization(form.specialization) || undefined,
        degree: normalizeDegree(form.degree) || undefined,
        license_no: form.license_no || undefined,
        is_active: form.is_active,
        hospital_ids: form.hospital_ids,
        primary_hospital_id: form.primary_hospital_id ?? form.hospital_ids[0],
      });
      toast.success("Doctor updated successfully");
      reload();
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to update doctor");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState />;
  if (loadError) return <ErrorBanner message={loadError} />;
  if (!doctor) return <ErrorBanner message="Doctor not found" />;

  return (
    <div>
      <PageHeader
        title={doctorName(doctor)}
        description={`Employee Code: ${doctor.employee_code}`}
        actions={
          <div className="flex gap-3 items-center">
            <Link
              href={`/doctors/shifts?doctor_id=${id}`}
              className="text-sm text-zinc-600 dark:text-zinc-400 hover:underline"
            >
              Manage shifts
            </Link>
            <Link href="/doctors" className="text-sm text-zinc-600 dark:text-zinc-400 hover:underline">
              Back to list
            </Link>
          </div>
        }
      />

      {error && <ErrorBanner message={error} />}

      <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
        <Card>
          <CardTitle className="mb-4">Edit Doctor</CardTitle>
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
            <AutocompleteSelect
              label="Department"
              required
              value={form.department}
              onChange={(department) => setForm({ ...form, department })}
              options={DEPARTMENTS}
              placeholder="Search departments..."
            />
            <AutocompleteSelect
              label="Specialization"
              value={form.specialization}
              onChange={(specialization) => setForm({ ...form, specialization })}
              options={SPECIALIZATIONS}
              placeholder="Search specializations..."
            />
            <AutocompleteSelect
              label="Qualification / Degree"
              value={form.degree}
              onChange={(degree) => setForm({ ...form, degree })}
              options={DEGREE_LABELS}
              placeholder="e.g. MD, MS, DNB..."
            />
            <Input
              label="License / Registration No."
              placeholder="e.g. WBMC/2018/12345"
              value={form.license_no}
              onChange={(e) => setForm({ ...form, license_no: e.target.value })}
            />
            <div className="flex items-center gap-2 pt-6">
              <input
                type="checkbox"
                id="is_active"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                className="rounded border-zinc-300"
              />
              <label htmlFor="is_active" className="text-sm text-zinc-900 dark:text-zinc-50">
                Active
              </label>
            </div>
          </div>
        </Card>

        <Card>
          <CardTitle className="mb-4">Hospital Assignment</CardTitle>
          <HospitalMultiSelect
            hospitals={hospitalList}
            value={form.hospital_ids}
            primaryId={form.primary_hospital_id ?? form.hospital_ids[0]}
            onChange={(hospital_ids, primary_hospital_id) =>
              setForm({ ...form, hospital_ids, primary_hospital_id })
            }
            required
            error={hospitalError ?? undefined}
          />
        </Card>

        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
          <LinkButton href={`/doctors/shifts?doctor_id=${id}`} variant="ghost">
            Manage OPD Shifts
          </LinkButton>
        </div>
      </form>
    </div>
  );
}
