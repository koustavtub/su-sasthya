"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { DAYS_OF_WEEK, toApiTime } from "@/lib/shifts";
import type { CreateDoctorShiftRequest, RefHospital } from "@/lib/types";

export interface ShiftRow extends CreateDoctorShiftRequest {
  key: string;
}

interface OpdShiftRowsEditorProps {
  hospitals: RefHospital[];
  assignedHospitalIds: string[];
  rows: ShiftRow[];
  onChange: (rows: ShiftRow[]) => void;
}

function emptyRow(assignedHospitalIds: string[]): ShiftRow {
  return {
    key: crypto.randomUUID(),
    hospital_id: assignedHospitalIds[0] ?? "",
    day_of_week: 1,
    start_time: "09:00:00",
    end_time: "13:00:00",
    slot_minutes: 15,
    max_patients: undefined,
  };
}

export function OpdShiftRowsEditor({
  hospitals,
  assignedHospitalIds,
  rows,
  onChange,
}: OpdShiftRowsEditorProps) {
  const options = hospitals.filter((h) => assignedHospitalIds.includes(h.id));

  function updateRow(key: string, patch: Partial<ShiftRow>) {
    onChange(rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }

  function addRow() {
    onChange([...rows, emptyRow(assignedHospitalIds)]);
  }

  function removeRow(key: string) {
    onChange(rows.filter((r) => r.key !== key));
  }

  if (assignedHospitalIds.length === 0) {
    return (
      <p className="text-sm text-zinc-500">
        Assign at least one hospital above to add OPD shift slots.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {rows.length === 0 ? (
        <p className="text-sm text-zinc-500">No shift slots added yet (optional).</p>
      ) : (
        rows.map((row) => (
          <div
            key={row.key}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 rounded-xl border border-zinc-200/80 dark:border-zinc-700/80 p-3"
          >
            <Select
              label="Hospital"
              value={row.hospital_id}
              onChange={(e) => updateRow(row.key, { hospital_id: e.target.value })}
              options={[
                { value: "", label: "Select…" },
                ...options.map((h) => ({
                  value: h.id,
                  label: h.short_name ?? h.name,
                })),
              ]}
            />
            <Select
              label="Day"
              value={String(row.day_of_week)}
              onChange={(e) => updateRow(row.key, { day_of_week: Number(e.target.value) })}
              options={DAYS_OF_WEEK.map((d) => ({ value: String(d.value), label: d.label }))}
            />
            <Input
              label="Start"
              type="time"
              value={row.start_time.slice(0, 5)}
              onChange={(e) => updateRow(row.key, { start_time: toApiTime(e.target.value) })}
            />
            <Input
              label="End"
              type="time"
              value={row.end_time.slice(0, 5)}
              onChange={(e) => updateRow(row.key, { end_time: toApiTime(e.target.value) })}
            />
            <Input
              label="Slot (min)"
              type="number"
              min={5}
              max={120}
              value={row.slot_minutes ?? 15}
              onChange={(e) => updateRow(row.key, { slot_minutes: Number(e.target.value) })}
            />
            <Input
              label="Max patients"
              type="number"
              min={1}
              value={row.max_patients ?? ""}
              onChange={(e) =>
                updateRow(row.key, {
                  max_patients: e.target.value ? Number(e.target.value) : undefined,
                })
              }
            />
            <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
              <Button type="button" variant="ghost" size="sm" onClick={() => removeRow(row.key)}>
                <Trash2 className="h-4 w-4" /> Remove shift
              </Button>
            </div>
          </div>
        ))
      )}

      <Button type="button" variant="ghost" size="sm" onClick={addRow}>
        <Plus className="h-4 w-4" /> Add shift slot
      </Button>
    </div>
  );
}

export function shiftRowsToRequests(rows: ShiftRow[]): CreateDoctorShiftRequest[] {
  return rows
    .filter((r) => r.hospital_id)
    .map(({ key: _key, ...rest }) => rest);
}
