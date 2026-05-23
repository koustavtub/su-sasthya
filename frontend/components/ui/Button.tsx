import { cn } from "@/lib/cn";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    "btn-gradient-primary text-white ring-1 ring-inset ring-white/20 hover:ring-white/30 dark:ring-white/15 dark:hover:ring-white/25",
  secondary:
    "bg-gradient-to-br from-stone-600 via-stone-700 to-stone-800 hover:from-stone-500 hover:via-stone-600 hover:to-stone-700 dark:from-stone-600 dark:via-stone-700 dark:to-stone-800 dark:hover:from-stone-500 dark:hover:via-stone-600 dark:hover:to-stone-700 text-white shadow-md shadow-stone-900/20 ring-1 ring-inset ring-white/10 hover:shadow-lg hover:shadow-stone-900/25",
  ghost:
    "bg-transparent hover:bg-stone-100 dark:hover:bg-stone-800 active:bg-stone-200 dark:active:bg-stone-700 text-stone-700 dark:text-stone-300 border border-stone-200/80 dark:border-stone-700/80",
  danger:
    "bg-gradient-to-br from-rose-500 via-rose-600 to-rose-700 hover:from-rose-400 hover:via-rose-500 hover:to-rose-600 dark:from-rose-500 dark:via-rose-600 dark:to-rose-800 text-white shadow-md shadow-rose-900/25 ring-1 ring-inset ring-white/15 hover:shadow-lg hover:shadow-rose-900/30",
};

const sizes: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs rounded-lg",
  md: "px-4 py-2.5 text-sm rounded-xl",
  lg: "px-6 py-3 text-sm rounded-xl",
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-all duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-ring focus-visible:ring-offset-2 dark:focus-visible:ring-offset-stone-900",
        "disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none",
        "motion-safe:active:scale-[0.98]",
        variants[variant],
        sizes[size],
        className,
      )}
      disabled={disabled}
      {...props}
    />
  );
}

export function LinkButton({
  className,
  variant = "primary",
  size = "md",
  ...props
}: React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <a
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 no-underline",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-ring focus-visible:ring-offset-2",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
}
