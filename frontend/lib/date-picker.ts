import { format, isValid, parse, startOfDay } from "date-fns";

export const DATE_VALUE_FORMAT = "yyyy-MM-dd";

export function parseDateValue(value: string | undefined): Date | undefined {
  if (!value) return undefined;
  const parsed = parse(value, DATE_VALUE_FORMAT, new Date());
  return isValid(parsed) ? parsed : undefined;
}

export function formatDateValue(date: Date | undefined): string {
  if (!date || !isValid(date)) return "";
  return format(date, DATE_VALUE_FORMAT);
}

export function dateMatchersFromBounds(min?: string, max?: string) {
  const matchers: Array<{ before: Date } | { after: Date }> = [];
  const minDate = parseDateValue(min);
  const maxDate = parseDateValue(max);
  if (minDate) matchers.push({ before: startOfDay(minDate) });
  if (maxDate) matchers.push({ after: startOfDay(maxDate) });
  return matchers.length > 0 ? matchers : undefined;
}

export function splitDateTimeLocal(value: string): { date: string; time: string } {
  if (!value) return { date: "", time: "" };
  const [date, timePart] = value.split("T");
  return { date: date ?? "", time: (timePart ?? "").slice(0, 5) };
}

export function joinDateTimeLocal(date: string, time: string): string {
  if (!date) return "";
  return time ? `${date}T${time}` : `${date}T00:00`;
}
