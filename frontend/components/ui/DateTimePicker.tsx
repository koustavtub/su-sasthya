"use client";

import * as React from "react";
import { Clock } from "lucide-react";

import { cn } from "@/lib/utils";
import { joinDateTimeLocal, splitDateTimeLocal } from "@/lib/date-picker";
import { DatePicker } from "@/components/ui/DatePicker";

export interface DateTimePickerProps {
  label?: string;
  error?: string;
  id?: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

export function DateTimePicker({
  label,
  error,
  id,
  value,
  onChange,
  min,
  max,
  disabled,
  required,
  className,
}: DateTimePickerProps) {
  const { date, time } = splitDateTimeLocal(value);
  const timeId = id ? `${id}-time` : undefined;

  const minDate = min ? splitDateTimeLocal(min).date : undefined;
  const maxDate = max ? splitDateTimeLocal(max).date : undefined;

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <span className="block text-sm font-medium text-zinc-900 dark:text-zinc-50">
          {label}
          {required && (
            <span className="ml-1 text-rose-500" aria-hidden>
              *
            </span>
          )}
        </span>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <DatePicker
          id={id}
          value={date}
          onChange={(nextDate) => onChange(joinDateTimeLocal(nextDate, time))}
          min={minDate}
          max={maxDate}
          disabled={disabled}
          required={required}
          placeholder="Select date"
          error={error}
        />
        <div className="space-y-1.5">
          <label
            htmlFor={timeId}
            className="block text-sm font-medium text-zinc-900 dark:text-zinc-50 sm:sr-only"
          >
            Time
          </label>
          <div className="relative">
            <Clock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              id={timeId}
              type="time"
              disabled={disabled || !date}
              required={required && !!date}
              value={time}
              onChange={(e) =>
                onChange(joinDateTimeLocal(date, e.target.value))
              }
              className={cn(
                "w-full rounded-xl border bg-white py-2.5 pl-10 pr-3.5 text-sm dark:bg-zinc-900/80",
                "border-zinc-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-50",
                "focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary transition-shadow",
                "disabled:cursor-not-allowed disabled:opacity-50",
                error && "border-rose-500 dark:border-rose-500",
              )}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
