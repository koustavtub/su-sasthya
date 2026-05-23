"use client";

import { useRef, useState } from "react";
import { Download } from "lucide-react";
import { TokenQrCode } from "@/components/TokenQrCode";
import { Button } from "@/components/ui/Button";
import type { OpdBooking } from "@/lib/customer-auth";
import { downloadOpdTokenImage } from "@/lib/download-opd-token-image";

interface OpdTokenCardProps {
  booking: OpdBooking;
  showDownload?: boolean;
}

export function OpdTokenCard({ booking, showDownload = true }: OpdTokenCardProps) {
  const qrContainerRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  async function handleDownload() {
    const svg = qrContainerRef.current?.querySelector("svg");
    if (!svg) return;

    setDownloading(true);
    try {
      await downloadOpdTokenImage(booking, svg);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-left space-y-3 dark:border-emerald-800 dark:bg-emerald-950/30">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-emerald-800/80 dark:text-emerald-400/80">
          Token Number
        </span>
        <span className="text-lg font-bold font-mono text-emerald-900 dark:text-emerald-400">
          {booking.token_number}
        </span>
      </div>

      <div ref={qrContainerRef} className="flex justify-center py-2">
        <TokenQrCode
          patientId={booking.patient_id}
          tokenNumber={booking.token_number}
          size={140}
          label="Show this QR at the OPD desk"
        />
      </div>

      <div className="h-px bg-emerald-200/80 dark:bg-emerald-800/60" />

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-xs text-stone-400">Hospital</p>
          <p className="font-medium text-stone-800 dark:text-stone-200 mt-0.5">{booking.hospital_name}</p>
        </div>
        <div>
          <p className="text-xs text-stone-400">Department</p>
          <p className="font-medium text-stone-800 dark:text-stone-200 mt-0.5">{booking.department}</p>
        </div>
        <div className="col-span-2">
          <p className="text-xs text-stone-400">Date &amp; Time</p>
          <p className="font-medium text-stone-800 dark:text-stone-200 mt-0.5">
            {new Date(booking.appointment_date).toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}{" "}
            at {booking.appointment_time}
          </p>
        </div>
      </div>

      {showDownload && (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="w-full"
          disabled={downloading}
          onClick={handleDownload}
        >
          <Download className="h-4 w-4" />
          {downloading ? "Preparing image…" : "Download token as image"}
        </Button>
      )}
    </div>
  );
}
