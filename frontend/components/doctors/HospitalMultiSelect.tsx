"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { RefHospital } from "@/lib/types";

interface HospitalMultiSelectProps {
  label?: string;
  hospitals: RefHospital[];
  value: string[];
  primaryId?: string;
  onChange: (ids: string[], primaryId?: string) => void;
  required?: boolean;
  error?: string;
}

export function HospitalMultiSelect({
  label = "Hospitals",
  hospitals,
  value,
  primaryId,
  onChange,
  required,
  error,
}: HospitalMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return hospitals;
    return hospitals.filter(
      (h) =>
        h.name.toLowerCase().includes(q) ||
        h.id.includes(q) ||
        (h.short_name ?? "").toLowerCase().includes(q) ||
        h.district.toLowerCase().includes(q),
    );
  }, [hospitals, query]);

  const selected = hospitals.filter((h) => value.includes(h.id));

  function toggle(id: string) {
    const next = value.includes(id)
      ? value.filter((v) => v !== id)
      : [...value, id];
    const nextPrimary =
      primaryId && next.includes(primaryId)
        ? primaryId
        : next[0];
    onChange(next, nextPrimary);
  }

  function setPrimary(id: string) {
    if (value.includes(id)) onChange(value, id);
  }

  function remove(id: string) {
    const next = value.filter((v) => v !== id);
    onChange(next, nextPrimaryAfterRemove(next, primaryId));
  }

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-50">
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
      )}

      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.map((h) => (
            <span
              key={h.id}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs",
                primaryId === h.id
                  ? "border-primary bg-primary-subtle text-primary dark:bg-primary-muted/30"
                  : "border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900",
              )}
            >
              <button
                type="button"
                onClick={() => setPrimary(h.id)}
                className="font-medium truncate max-w-[200px]"
                title={primaryId === h.id ? "Primary hospital" : "Set as primary"}
              >
                {primaryId === h.id ? "★ " : ""}
                {h.short_name ?? h.name}
              </button>
              <button
                type="button"
                onClick={() => remove(h.id)}
                className="text-zinc-400 hover:text-rose-500"
                aria-label={`Remove ${h.name}`}
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="relative">
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search and select hospitals…"
          className={cn(
            "w-full px-3.5 py-2.5 pr-10 text-sm rounded-xl border bg-white dark:bg-zinc-900/80",
            "border-zinc-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-50",
            "placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary",
            error && "border-rose-500",
          )}
        />
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />

        {open && (
          <ul className="absolute z-50 mt-1 max-h-56 w-full overflow-auto rounded-xl border border-zinc-200/80 dark:border-zinc-700/80 bg-white dark:bg-zinc-900 p-1 shadow-lg">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-sm text-zinc-500">No hospitals found</li>
            ) : (
              filtered.map((h) => {
                const checked = value.includes(h.id);
                return (
                  <li key={h.id}>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => toggle(h.id)}
                      className={cn(
                        "flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-primary-subtle dark:hover:bg-primary-muted/30",
                        checked && "bg-primary-subtle/60 dark:bg-primary-muted/20",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                          checked
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-zinc-300 dark:border-zinc-600",
                        )}
                      >
                        {checked && <Check className="h-3 w-3" />}
                      </span>
                      <span>
                        <span className="font-medium text-zinc-900 dark:text-zinc-50">{h.name}</span>
                        <span className="block text-xs text-zinc-500">{h.district} · ID {h.id}</span>
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        )}
      </div>

      <p className="text-xs text-zinc-500">
        Click ★ on a chip to mark the primary hospital. At least one hospital is required.
      </p>
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}

function nextPrimaryAfterRemove(ids: string[], primaryId?: string) {
  if (ids.length === 0) return undefined;
  if (primaryId && ids.includes(primaryId)) return primaryId;
  return ids[0];
}
