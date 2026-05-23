export const DAYS_OF_WEEK = [
  { value: 0, label: "Sunday" },
  { value: 1, label: "Monday" },
  { value: 2, label: "Tuesday" },
  { value: 3, label: "Wednesday" },
  { value: 4, label: "Thursday" },
  { value: 5, label: "Friday" },
  { value: 6, label: "Saturday" },
] as const;

export function dayLabel(day: number): string {
  return DAYS_OF_WEEK.find((d) => d.value === day)?.label ?? `Day ${day}`;
}

/** Normalize HTML time input (HH:MM) to API time (HH:MM:SS). */
export function toApiTime(value: string): string {
  if (!value) return value;
  return value.length === 5 ? `${value}:00` : value;
}

/** Strip seconds for HTML time inputs. */
export function toInputTime(value: string): string {
  return value.slice(0, 5);
}

export function formatTimeRange(start: string, end: string): string {
  return `${toInputTime(start)} – ${toInputTime(end)}`;
}

export const SHIFT_CSV_TEMPLATE = `employee_code,hospital_id,day_of_week,start_time,end_time,slot_minutes,max_patients
DOC001,10156,1,09:00:00,13:00:00,15,20
DOC001,2250,3,14:00:00,17:00:00,20,`;

export interface ParsedShiftCsvRow {
  employee_code?: string;
  doctor_id?: string;
  hospital_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_minutes?: number;
  max_patients?: number;
}

export function parseShiftCsv(text: string): { rows: ParsedShiftCsvRow[]; errors: string[] } {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { rows: [], errors: ["CSV must include a header row and at least one data row."] };
  }

  const header = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const required = ["hospital_id", "day_of_week", "start_time", "end_time"];
  const missing = required.filter((col) => !header.includes(col));
  if (missing.length > 0) {
    return { rows: [], errors: [`Missing columns: ${missing.join(", ")}`] };
  }

  const idx = (col: string) => header.indexOf(col);
  const rows: ParsedShiftCsvRow[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim());
    const rowNum = i + 1;

    const hospital_id = cols[idx("hospital_id")];
    const dayRaw = cols[idx("day_of_week")];
    const start_time = toApiTime(cols[idx("start_time")]);
    const end_time = toApiTime(cols[idx("end_time")]);

    if (!hospital_id || dayRaw === "" || !start_time || !end_time) {
      errors.push(`Row ${rowNum}: hospital_id, day_of_week, start_time, end_time are required`);
      continue;
    }

    const day_of_week = Number(dayRaw);
    if (Number.isNaN(day_of_week) || day_of_week < 0 || day_of_week > 6) {
      errors.push(`Row ${rowNum}: day_of_week must be 0–6`);
      continue;
    }

    const employee_code = header.includes("employee_code")
      ? cols[idx("employee_code")] || undefined
      : undefined;
    const doctor_id = header.includes("doctor_id")
      ? cols[idx("doctor_id")] || undefined
      : undefined;

    if (!employee_code && !doctor_id) {
      errors.push(`Row ${rowNum}: employee_code or doctor_id is required`);
      continue;
    }

    const slotRaw = header.includes("slot_minutes") ? cols[idx("slot_minutes")] : "";
    const maxRaw = header.includes("max_patients") ? cols[idx("max_patients")] : "";

    rows.push({
      employee_code,
      doctor_id,
      hospital_id,
      day_of_week,
      start_time,
      end_time,
      slot_minutes: slotRaw ? Number(slotRaw) : undefined,
      max_patients: maxRaw ? Number(maxRaw) : undefined,
    });
  }

  return { rows, errors };
}
