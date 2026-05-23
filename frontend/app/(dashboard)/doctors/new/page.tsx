"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { api, ApiClientError } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { AutocompleteSelect } from "@/components/ui/AutocompleteSelect";
import { StatusAlert } from "@/components/ui/Alert";
import { HospitalMultiSelect } from "@/components/doctors/HospitalMultiSelect";
import {
  OpdShiftRowsEditor,
  shiftRowsToRequests,
  type ShiftRow,
} from "@/components/doctors/OpdShiftRowsEditor";
import { SPECIALIZATIONS, normalizeSpecialization } from "@/lib/specializations";
import { DEPARTMENTS, normalizeDepartment } from "@/lib/departments";
import { DEGREE_LABELS, normalizeDegree } from "@/lib/degrees";

export default function NewDoctorPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hospitalError, setHospitalError] = useState<string | null>(null);
  const [showShifts, setShowShifts] = useState(false);
  const [shiftRows, setShiftRows] = useState<ShiftRow[]>([]);

  const fetchHospitals = useCallback(() => api.reference.hospitals(), []);
  const { data: hospitals } = useAsync(fetchHospitals, []);
  const hospitalList = hospitals ?? [];

  const [form, setForm] = useState({
    employee_code: "",
    first_name: "",
    last_name: "",
    department: "",
    specialization: "",
    degree: "",
    license_no: "",
    hospital_ids: [] as string[],
    primary_hospital_id: undefined as string | undefined,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.hospital_ids.length === 0) {
      setHospitalError("Select at least one hospital");
      return;
    }
    setHospitalError(null);
    setLoading(true);
    setError(null);
    try {
      const doctor = await api.doctors.create({
        employee_code: form.employee_code,
        first_name: form.first_name,
        last_name: form.last_name,
        department: normalizeDepartment(form.department) || form.department,
        specialization: normalizeSpecialization(form.specialization) || undefined,
        degree: normalizeDegree(form.degree) || undefined,
        license_no: form.license_no || undefined,
        hospital_ids: form.hospital_ids,
        primary_hospital_id: form.primary_hospital_id ?? form.hospital_ids[0],
        shifts:
          showShifts && shiftRows.length > 0
            ? shiftRowsToRequests(shiftRows)
            : undefined,
      });
      router.push(`/doctors/${doctor.id}`);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : "Failed to create doctor");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Add Doctor"
        description="Register a doctor and assign hospitals"
        actions={
          <Link href="/doctors" className="text-sm text-zinc-600 dark:text-zinc-400 hover:underline">
            Back to list
          </Link>
        }
      />

      {error && (
        <StatusAlert variant="destructive" title="Error" className="mb-6">
          {error}
        </StatusAlert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
        <Card>
          <CardTitle className="mb-4">Profile</CardTitle>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Employee Code"
              required
              value={form.employee_code}
              onChange={(e) => setForm({ ...form, employee_code: e.target.value })}
            />
            <AutocompleteSelect
              label="Department"
              required
              value={form.department}
              onChange={(department) => setForm({ ...form, department })}
              options={DEPARTMENTS}
              placeholder="Search departments..."
            />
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

        <Card>
          <div className="flex items-center justify-between mb-4">
            <div>
              <CardTitle>OPD Shift Slots</CardTitle>
              <p className="text-sm text-zinc-500 mt-1">Optional — add recurring weekly slots now or later</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowShifts((v) => !v)}
            >
              {showShifts ? "Hide" : "Add shifts"}
            </Button>
          </div>
          {showShifts && (
            <OpdShiftRowsEditor
              hospitals={hospitalList}
              assignedHospitalIds={form.hospital_ids}
              rows={shiftRows}
              onChange={setShiftRows}
            />
          )}
        </Card>

        <div className="flex gap-2">
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : "Add Doctor"}
          </Button>
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
}
