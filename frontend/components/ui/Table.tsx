import { cn } from "@/lib/cn";

export function Table({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className="table-scroll overflow-x-auto -mx-1 px-1 rounded-2xl border border-zinc-200/80 dark:border-zinc-800/80 bg-white dark:bg-zinc-900/80">
      <table className={cn("w-full text-sm min-w-[640px]", className)}>{children}</table>
    </div>
  );
}

export function THead({ children }: { children: React.ReactNode }) {
  return (
    <thead className="bg-zinc-50/80 dark:bg-zinc-800/40 border-b border-zinc-200/80 dark:border-zinc-800">
      {children}
    </thead>
  );
}

export function TBody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/80">{children}</tbody>;
}

export function TR({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <tr
      className={cn(
        "hover:bg-zinc-50/80 dark:hover:bg-zinc-800/30 transition-colors",
        className,
      )}
    >
      {children}
    </tr>
  );
}

export function TH({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <th
      className={cn(
        "px-4 py-3.5 text-left text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap",
        "text-zinc-500 dark:text-zinc-400",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function TD({ children, className }: { children?: React.ReactNode; className?: string }) {
  return (
    <td className={cn("px-4 py-3.5 text-zinc-900 dark:text-zinc-50 whitespace-nowrap", className)}>
      {children}
    </td>
  );
}
