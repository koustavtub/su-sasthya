import type { OpdBooking } from "@/lib/customer-auth";

type TokenImageBooking = Pick<
  OpdBooking,
  | "token_number"
  | "patient_id"
  | "hospital_name"
  | "department"
  | "appointment_date"
  | "appointment_time"
>;

const CARD_WIDTH = 480;
const CARD_HEIGHT = 680;
const SCALE = 2;

function serializeSvg(svg: SVGElement): string {
  const clone = svg.cloneNode(true) as SVGElement;
  if (!clone.getAttribute("xmlns")) {
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  }
  return new XMLSerializer().serializeToString(clone);
}

function loadSvgAsImage(svg: SVGElement, size: number): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const blob = new Blob([serializeSvg(svg)], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to render QR code"));
    };
    img.src = url;
    img.width = size;
    img.height = size;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
): number {
  const words = text.split(" ");
  let line = "";
  let currentY = y;

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, currentY);
      line = word;
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }

  if (line) {
    ctx.fillText(line, x, currentY);
    currentY += lineHeight;
  }

  return currentY;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export async function downloadOpdTokenImage(
  booking: TokenImageBooking,
  qrSvg: SVGElement,
): Promise<void> {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH * SCALE;
  canvas.height = CARD_HEIGHT * SCALE;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported");

  ctx.scale(SCALE, SCALE);

  ctx.fillStyle = "#ecfdf5";
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  drawRoundedRect(ctx, 20, 20, CARD_WIDTH - 40, CARD_HEIGHT - 40, 20);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#6ee7b7";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#047857";
  ctx.font = "600 15px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Su Swasthya", CARD_WIDTH / 2, 58);

  ctx.fillStyle = "#065f46";
  ctx.font = "500 11px system-ui, sans-serif";
  ctx.fillText("OPD Appointment Token · Citizen Portal", CARD_WIDTH / 2, 78);

  ctx.fillStyle = "#059669";
  ctx.font = "600 10px system-ui, sans-serif";
  ctx.fillText("TOKEN NUMBER", CARD_WIDTH / 2, 108);

  ctx.fillStyle = "#064e3b";
  ctx.font = "700 32px ui-monospace, monospace";
  ctx.fillText(booking.token_number, CARD_WIDTH / 2, 148);

  const qrSize = 168;
  const qrPadding = 14;
  const qrBoxSize = qrSize + qrPadding * 2;
  const qrX = (CARD_WIDTH - qrBoxSize) / 2;
  const qrY = 168;

  drawRoundedRect(ctx, qrX, qrY, qrBoxSize, qrBoxSize, 14);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#d1d5db";
  ctx.lineWidth = 1;
  ctx.stroke();

  const qrImg = await loadSvgAsImage(qrSvg, qrSize);
  ctx.drawImage(qrImg, qrX + qrPadding, qrY + qrPadding, qrSize, qrSize);

  ctx.fillStyle = "#6b7280";
  ctx.font = "500 11px system-ui, sans-serif";
  ctx.fillText("Show this QR at the OPD desk", CARD_WIDTH / 2, qrY + qrBoxSize + 28);

  ctx.strokeStyle = "#d1fae5";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(48, qrY + qrBoxSize + 44);
  ctx.lineTo(CARD_WIDTH - 48, qrY + qrBoxSize + 44);
  ctx.stroke();

  let y = qrY + qrBoxSize + 72;
  const labelX = 48;
  const valueMaxWidth = CARD_WIDTH - 96;

  const rows = [
    ["Hospital", booking.hospital_name],
    ["Department", booking.department],
    [
      "Date & Time",
      `${new Date(booking.appointment_date).toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })} · ${booking.appointment_time}`,
    ],
  ] as const;

  for (const [label, value] of rows) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#9ca3af";
    ctx.font = "600 10px system-ui, sans-serif";
    ctx.fillText(label.toUpperCase(), labelX, y);

    ctx.fillStyle = "#1f2937";
    ctx.font = "500 14px system-ui, sans-serif";
    y = wrapText(ctx, value, labelX, y + 18, valueMaxWidth, 18) + 14;
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#9ca3af";
  ctx.font = "500 9px system-ui, sans-serif";
  ctx.fillText(
    "Government of West Bengal · Health & Family Welfare Department",
    CARD_WIDTH / 2,
    CARD_HEIGHT - 52,
  );
  ctx.fillText(
    "Carry a valid photo ID and Aadhaar card to your appointment.",
    CARD_WIDTH / 2,
    CARD_HEIGHT - 36,
  );

  const link = document.createElement("a");
  link.download = `opd-token-${booking.token_number}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
