import { cn } from "@/lib/cn";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className, id, ...props }: InputProps) {
  const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-zinc-900 dark:text-zinc-50"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          "w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-zinc-900/80",
          "border-zinc-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-50",
          "placeholder:text-zinc-400 dark:placeholder:text-zinc-500",
          "focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary",
          "transition-shadow",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          error && "border-rose-500 dark:border-rose-500 focus:ring-rose-500/40",
          className,
        )}
        {...props}
      />
      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

export function Select({ label, error, options, className, id, ...props }: SelectProps) {
  const selectId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-medium text-zinc-900 dark:text-zinc-50"
        >
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          "w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-zinc-900/80",
          "border-zinc-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-50",
          "focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary",
          "transition-shadow",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          error && "border-rose-500 dark:border-rose-500",
          className,
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, className, id, ...props }: TextareaProps) {
  const textareaId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-medium text-zinc-900 dark:text-zinc-50"
        >
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        className={cn(
          "w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-zinc-900/80",
          "border-zinc-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-50",
          "placeholder:text-zinc-400 dark:placeholder:text-zinc-500",
          "focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary",
          "transition-shadow",
          "disabled:opacity-50 disabled:cursor-not-allowed min-h-[88px]",
          error && "border-rose-500 dark:border-rose-500",
          className,
        )}
        {...props}
      />
      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}
