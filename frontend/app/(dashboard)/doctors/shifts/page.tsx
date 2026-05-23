"use client";

import { Suspense, useCallback, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Upload, Plus, Trash2, Download } from "lucide-react";
import { toast } from "sonner";
import { api, ApiClientError } from "@/lib/api";
import { useAsync } from "@/hooks/useAsync";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { LoadingState, EmptyState } from "@/components/ui/Loading";
import { ErrorBanner } from "@/components/ui/Banners";
import { StatusAlert } from "@/components/ui/Alert";
import { Badge } from "@/components/ui/Badge";
import {
  DAYS_OF_WEEK,
  SHIFT_CSV_TEMPLATE,
  dayLabel,
  formatTimeRange,
  parseShiftCsv,
  toApiTime,
} from "@/lib/shifts";
import type { BatchShiftRow, CreateDoctorShiftRequest } from "@/lib/types";

function DoctorShiftsPageInner() {
  const searchParams = useSearchParams();
  const initialDoctorId = searchParams.get("doctor_id") ?? "";

  const [doctorFilter, setDoctorFilter] = useState(initialDoctorId);
  const [hospitalFilter, setHospitalFilter] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [uploadResult, setUploadResult] = useState<string | null>(null);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fetchDoctors = useCallback(() => api.doctors.list(), []);
  const fetchHospitals = useCallback(() => api.reference.hospitals(), []);
  const fetchShifts = useCallback(
    () =>
      api.doctors.shifts.list({
        doctor_id: doctorFilter || undefined,
        hospital_id: hospitalFilter || undefined,
      }),
    [doctorFilter, hospitalFilter],
  );

  const { data: doctors } = useAsync(fetchDoctors, []);
  const { data: hospitals } = useAsync(fetchHospitals, []);
  const doctorList = doctors ?? [];
  const hospitalList = hospitals ?? [];
  const { data: shifts, loading, error, reload } = useAsync(fetchShifts, [
    doctorFilter,
    hospitalFilter,
  ]);

  const [newShift, setNewShift] = useState<CreateDoctorShiftRequest & { doctor_id: string }>({
    doctor_id: initialDoctorId,
    hospital_id: "",
    day_of_week: 1,
    start_time: "09:00:00",
    end_time: "13:00:00",
    slot_minutes: 15,
    max_patients: undefined,
  });

  const doctorOptions = useMemo(
    () => [
      { value: "", label: "All doctors" },
      ...doctorList.map((d) => ({
        value: d.id,
        label: `${d.employee_code} — ${d.first_name} ${d.last_name}`,
      })),
    ],
    [doctorList],
  );

  const hospitalOptions = useMemo(
    () => [
      { value: "", label: "All hospitals" },
      ...hospitalList.map((h) => ({
        value: h.id,
        label: h.short_name ?? h.name,
      })),
    ],
    [hospitalList],
  );

  async function handleAddShift(e: React.FormEvent) {
    e.preventDefault();
    if (!newShift.doctor_id || !newShift.hospital_id) {
      toast.error("Doctor and hospital are required");
      return;
    }
    setSaving(true);
    try {
      const { doctor_id, ...payload } = newShift;
      await api.doctors.shifts.create(doctor_id, payload);
      toast.success("Shift added");
      setShowAddForm(false);
      reload();
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Failed to add shift");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(doctorId: string, shiftId: string) {
    if (!confirm("Delete this shift slot?")) return;
    try {
      await api.doctors.shifts.delete(doctorId, shiftId);
      toast.success("Shift deleted");
      reload();
    } catch (err) {
      toast.error(err instanceof ApiClientError ? err.message : "Failed to delete shift");
    }
  }

  async function handleBatchUpload() {
    const { rows, errors: parseErrors } = parseShiftCsv(csvText);
    if (parseErrors.length > 0) {
      setUploadErrors(parseErrors);
      setUploadResult(null);
      return;
    }
    if (rows.length === 0) {
      setUploadErrors(["No valid rows to upload"]);
      return;
    }

    setUploading(true);
    setUploadErrors([]);
    setUploadResult(null);
    try {
      const result = await api.doctors.shifts.batchUpload(rows as BatchShiftRow[]);
      setUploadResult(`Created ${result.created} shift(s). ${result.failed} failed.`);
      setUploadErrors(result.errors.map((e) => `Row ${e.row}: ${e.message}`));
      if (result.created > 0) reload();
    } catch (err) {
      setUploadErrors([
        err instanceof ApiClientError ? err.message : "Batch upload failed",
      ]);
    } finally {
      setUploading(false);
    }
  }

  function downloadTemplate() {
    const blob = new Blob([SHIFT_CSV_TEMPLATE], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "doctor-shifts-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <PageHeader
        title="Doctor OPD Shifts"
        description="Manage recurring weekly OPD slots by doctor and hospital"
        actions={
          <Link href="/doctors" className="text-sm text-zinc-600 dark:text-zinc-400 hover:underline">
            Back to doctors
          </Link>
        }
      />

      {error && (
        <div className="mb-6">
          <ErrorBanner message={error} />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-6">
        <Select
          label="Filter by doctor"
          value={doctorFilter}
          onChange={(e) => setDoctorFilter(e.target.value)}
          options={doctorOptions}
        />
        <Select
          label="Filter by hospital"
          value={hospitalFilter}
          onChange={(e) => setHospitalFilter(e.target.value)}
          options={hospitalOptions}
        />
        <div className="flex items-end">
          <Button type="button" onClick={() => setShowAddForm((v) => !v)}>
            <Plus className="h-4 w-4" /> Add shift
          </Button>
        </div>
      </div>

      {showAddForm && (
        <Card className="mb-6">
          <CardTitle className="mb-4">Add OPD Shift</CardTitle>
          <form onSubmit={handleAddShift} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Select
              label="Doctor"
              required
              value={newShift.doctor_id}
              onChange={(e) => setNewShift({ ...newShift, doctor_id: e.target.value })}
              options={[
                { value: "", label: "Select doctor…" },
                ...doctorList.map((d) => ({
                  value: d.id,
                  label: `${d.employee_code} — ${d.first_name} ${d.last_name}`,
                })),
              ]}
            />
            <Select
              label="Hospital"
              required
              value={newShift.hospital_id}
              onChange={(e) => setNewShift({ ...newShift, hospital_id: e.target.value })}
              options={[
                { value: "", label: "Select hospital…" },
                ...hospitalList.map((h) => ({
                  value: h.id,
                  label: h.short_name ?? h.name,
                })),
              ]}
            />
            <Select
              label="Day"
              value={String(newShift.day_of_week)}
              onChange={(e) =>
                setNewShift({ ...newShift, day_of_week: Number(e.target.value) })
              }
              options={DAYS_OF_WEEK.map((d) => ({ value: String(d.value), label: d.label }))}
            />
            <Input
              label="Start"
              type="time"
              required
              value={newShift.start_time.slice(0, 5)}
              onChange={(e) =>
                setNewShift({ ...newShift, start_time: toApiTime(e.target.value) })
              }
            />
            <Input
              label="End"
              type="time"
              required
              value={newShift.end_time.slice(0, 5)}
              onChange={(e) =>
                setNewShift({ ...newShift, end_time: toApiTime(e.target.value) })
              }
            />
            <Input
              label="Slot duration (min)"
              type="number"
              min={5}
              max={120}
              value={newShift.slot_minutes ?? 15}
              onChange={(e) =>
                setNewShift({ ...newShift, slot_minutes: Number(e.target.value) })
              }
            />
            <Input
              label="Max patients"
              type="number"
              min={1}
              value={newShift.max_patients ?? ""}
              onChange={(e) =>
                setNewShift({
                  ...newShift,
                  max_patients: e.target.value ? Number(e.target.value) : undefined,
                })
              }
            />
            <div className="sm:col-span-2 lg:col-span-3 flex gap-2">
              <Button type="submit" disabled={saving}>
                {saving ? "Saving…" : "Save shift"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <CardTitle>Batch upload</CardTitle>
          <Button type="button" variant="ghost" size="sm" onClick={downloadTemplate}>
            <Download className="h-4 w-4" /> Download template
          </Button>
        </div>
        <p className="text-sm text-zinc-500 mb-3">
          CSV columns: employee_code (or doctor_id), hospital_id, day_of_week (0=Sun…6=Sat),
          start_time, end_time, slot_minutes, max_patients
        </p>
        <textarea
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          rows={6}
          placeholder={SHIFT_CSV_TEMPLATE}
          className="w-full rounded-xl border border-zinc-200/80 dark:border-zinc-700/80 bg-white dark:bg-zinc-900/80 px-3.5 py-2.5 text-sm font-mono"
        />
        {uploadResult && (
          <StatusAlert variant="success" title="Upload result" className="mt-4">
            {uploadResult}
          </StatusAlert>
        )}
        {uploadErrors.length > 0 && (
          <ul className="mt-3 text-sm text-rose-600 dark:text-rose-400 space-y-1">
            {uploadErrors.map((msg) => (
              <li key={msg}>{msg}</li>
            ))}
          </ul>
        )}
        <Button
          type="button"
          className="mt-4"
          disabled={uploading || !csvText.trim()}
          onClick={handleBatchUpload}
        >
          <Upload className="h-4 w-4" />
          {uploading ? "Uploading…" : "Upload CSV"}
        </Button>
      </Card>

      {loading ? (
        <LoadingState />
      ) : !shifts || shifts.length === 0 ? (
        <EmptyState title="No shift slots found" />
      ) : (
        <Table>
          <THead>
            <TR>
              <TH>Doctor</TH>
              <TH>Hospital</TH>
              <TH>Day</TH>
              <TH>Time</TH>
              <TH>Slot</TH>
              <TH>Max</TH>
              <TH>Status</TH>
              <TH></TH>
            </TR>
          </THead>
          <TBody>
            {shifts.map((s) => (
              <TR key={s.id}>
                <TD>
                  <div className="font-medium">{s.doctor_name}</div>
                  <div className="text-xs text-zinc-500 font-mono">{s.employee_code}</div>
                </TD>
                <TD className="max-w-[200px]">
                  <span className="truncate block" title={s.hospital_name}>
                    {s.hospital_name}
                  </span>
                </TD>
                <TD>{dayLabel(s.day_of_week)}</TD>
                <TD>{formatTimeRange(s.start_time, s.end_time)}</TD>
                <TD>{s.slot_minutes} min</TD>
                <TD>{s.max_patients ?? "—"}</TD>
                <TD>
                  <Badge variant={s.is_active ? "success" : "default"}>
                    {s.is_active ? "Active" : "Inactive"}
                  </Badge>
                </TD>
                <TD>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(s.doctor_id, s.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TD>
              </TR>
            ))}
          </TBody>
        </Table>
      )}
    </div>
  );
}

export default function DoctorShiftsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <DoctorShiftsPageInner />
    </Suspense>
  );
}
