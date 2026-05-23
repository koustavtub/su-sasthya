"use client";

import QRCode from "react-qr-code";
import { buildTokenQrPayload } from "@/lib/token-qr";
import { cn } from "@/lib/cn";

interface TokenQrCodeProps {
  patientId: string;
  tokenNumber: string;
  size?: number;
  className?: string;
  label?: string;
}

export function TokenQrCode({
  patientId,
  tokenNumber,
  size = 128,
  className,
  label = "Scan at OPD desk",
}: TokenQrCodeProps) {
  const value = buildTokenQrPayload(patientId, tokenNumber);

  return (
    <div className={cn("flex flex-col items-center gap-2", className)}>
      <div className="rounded-xl border border-stone-200 bg-white p-3 dark:border-stone-700 dark:bg-white">
        <QRCode value={value} size={size} />
      </div>
      {label && (
        <p className="text-xs text-stone-500 dark:text-stone-400">{label}</p>
      )}
    </div>
  );
}
