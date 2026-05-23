"use client";

import * as React from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  dateMatchersFromBounds,
  formatDateValue,
  parseDateValue,
} from "@/lib/date-picker";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export interface DatePickerProps {
  label?: string;
  error?: string;
  id?: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
  className?: string;
  captionLayout?: React.ComponentProps<typeof Calendar>["captionLayout"];
  description?: string;
}

export function DatePicker({
  label,
  error,
  id,
  value,
  onChange,
  min,
  max,
  disabled,
  required,
  placeholder = "Pick a date",
  className,
  captionLayout = "label",
  description,
}: DatePickerProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  const [open, setOpen] = React.useState(false);
  const selected = parseDateValue(value);
  const disabledMatchers = dateMatchersFromBounds(min, max);

  return (
    <div className={cn("space-y-1.5", className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-zinc-900 dark:text-zinc-50"
        >
          {label}
          {required && (
            <span className="ml-1 text-rose-500" aria-hidden>
              *
            </span>
          )}
        </label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          id={inputId}
          type="button"
          disabled={disabled}
          data-empty={!selected}
          aria-required={required}
          aria-invalid={!!error}
          className={cn(
            "flex w-full items-center gap-2 rounded-xl border bg-white px-3.5 py-2.5 text-left text-sm font-normal transition-shadow dark:bg-zinc-900/80",
            "border-zinc-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-50",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-ring/40 focus-visible:border-primary",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "data-[empty=true]:text-zinc-400 dark:data-[empty=true]:text-zinc-500",
            error && "border-rose-500 dark:border-rose-500 focus-visible:ring-rose-500/40",
          )}
        >
          <CalendarIcon className="h-4 w-4 shrink-0 text-stone-400" />
          {selected ? (
            format(selected, "PPP")
          ) : (
            <span>{placeholder}</span>
          )}
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            captionLayout={captionLayout}
            selected={selected}
            onSelect={(date) => {
              onChange(formatDateValue(date));
              setOpen(false);
            }}
            disabled={disabledMatchers}
            defaultMonth={selected}
          />
        </PopoverContent>
      </Popover>
      {description && (
        <p className="text-xs text-stone-400 dark:text-stone-500">{description}</p>
      )}
      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}
