"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/cn";

interface AutocompleteSelectProps {
  label?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
  options: readonly string[];
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  id?: string;
}

export function AutocompleteSelect({
  label,
  error,
  value,
  onChange,
  options,
  placeholder = "Search and select...",
  required,
  disabled,
  className,
  id,
}: AutocompleteSelectProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  const listId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState(value);
  const [highlightIndex, setHighlightIndex] = useState(-1);

  useEffect(() => {
    setQuery(value);
  }, [value]);

  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) return [...options];
    return options.filter((option) =>
      option.toLowerCase().includes(normalizedQuery),
    );
  }, [options, query]);

  useEffect(() => {
    if (!open) {
      setHighlightIndex(-1);
      return;
    }
    setHighlightIndex(filteredOptions.length > 0 ? 0 : -1);
  }, [open, filteredOptions.length]);

  function commitSelection(nextValue: string) {
    onChange(nextValue);
    setQuery(nextValue);
    setOpen(false);
  }

  function commitQueryAsSelection() {
    const match = options.find(
      (option) => option.toLowerCase() === query.trim().toLowerCase(),
    );
    commitSelection(match ?? "");
  }

  function handleBlur(event: React.FocusEvent<HTMLInputElement>) {
    if (containerRef.current?.contains(event.relatedTarget as Node)) return;
    commitQueryAsSelection();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setHighlightIndex((current) =>
        filteredOptions.length === 0
          ? -1
          : Math.min(current + 1, filteredOptions.length - 1),
      );
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setHighlightIndex((current) => Math.max(current - 1, 0));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (open && highlightIndex >= 0 && filteredOptions[highlightIndex]) {
        commitSelection(filteredOptions[highlightIndex]);
      } else {
        commitQueryAsSelection();
      }
      return;
    }

    if (event.key === "Escape") {
      setQuery(value);
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className={cn("relative space-y-1.5", className)}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-zinc-900 dark:text-zinc-50"
        >
          {label}
        </label>
      )}

      <div className="relative">
        <input
          id={inputId}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            highlightIndex >= 0 ? `${listId}-${highlightIndex}` : undefined
          }
          value={query}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className={cn(
            "w-full px-3.5 py-2.5 pr-10 text-sm rounded-xl border bg-white dark:bg-zinc-900/80",
            "border-zinc-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-50",
            "placeholder:text-zinc-400 dark:placeholder:text-zinc-500",
            "focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary",
            "transition-shadow",
            "disabled:opacity-50 disabled:cursor-not-allowed",
            error && "border-rose-500 dark:border-rose-500 focus:ring-rose-500/40",
          )}
        />
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
        />

        {open && !disabled && (
          <div
            className={cn(
              "absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border shadow-lg",
              "border-zinc-200/80 dark:border-zinc-700/80 bg-white dark:bg-zinc-900",
            )}
          >
            <ScrollArea className="h-56 w-full">
              <ul id={listId} role="listbox" className="p-1">
                {filteredOptions.length === 0 ? (
                  <li className="px-3 py-2 text-sm text-zinc-500 dark:text-zinc-400">
                    No matches found
                  </li>
                ) : (
                  filteredOptions.map((option, index) => (
                    <li
                      key={option}
                      id={`${listId}-${index}`}
                      role="option"
                      aria-selected={option === value}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseEnter={() => setHighlightIndex(index)}
                      onClick={() => commitSelection(option)}
                      className={cn(
                        "cursor-pointer rounded-lg px-3 py-2 text-sm text-zinc-900 dark:text-zinc-50",
                        index === highlightIndex && "bg-primary-subtle dark:bg-primary-muted/30",
                        option === value && "font-medium",
                      )}
                    >
                      {option}
                    </li>
                  ))
                )}
              </ul>
            </ScrollArea>
          </div>
        )}
      </div>

      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}
