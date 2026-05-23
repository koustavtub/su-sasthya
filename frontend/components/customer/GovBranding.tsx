import Image from "next/image";
import { cn } from "@/lib/cn";

export function WestBengalSeal({
  className,
  priority,
}: {
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src="/images/seal-of-West-Bengal.svg"
      alt="Seal of West Bengal"
      width={1289}
      height={1109}
      priority={priority}
      className={cn(
        "h-auto w-auto object-contain drop-shadow-sm dark:brightness-0 dark:invert",
        className,
      )}
    />
  );
}

/** Full centered identity block — login page, footers */
export function GovIdentity({ className }: { className?: string }) {
  return (
    <div className={cn("text-center", className)}>
      <div
        aria-hidden
        className="mx-auto mb-3 h-px w-12 bg-gradient-to-r from-transparent via-orange-500/70 to-transparent dark:via-amber-500/70"
      />
      <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-orange-800/85 dark:text-amber-400/90 sm:text-xs">
        Government of West Bengal
      </p>
      <p className="mt-1 text-sm text-stone-700 dark:text-stone-300">
        Health &amp; Family Welfare Department
      </p>
    </div>
  );
}

/** Decorative seal watermark — login hero (top-left) or portal background (bottom-left) */
export function SealWatermark({
  className,
  position = "top-left",
  fixed = false,
}: {
  className?: string;
  position?: "top-left" | "bottom-left";
  fixed?: boolean;
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none z-0",
        fixed ? "fixed" : "absolute",
        position === "bottom-left"
          ? "bottom-6 left-6 sm:bottom-8 sm:left-8"
          : "top-6 left-6 sm:top-8 sm:left-8",
        "h-44 w-44 opacity-[0.09] sm:h-52 sm:w-52 lg:h-64 lg:w-64 lg:opacity-[0.08] dark:opacity-[0.06] xl:h-72 xl:w-72",
        className,
      )}
    >
      <WestBengalSeal className="h-full w-full" />
    </div>
  );
}
