"use client";

import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Hospital,
  Stethoscope,
} from "lucide-react";
import { useCustomerAuth } from "@/components/customer/CustomerAuthProvider";
import {
  type OpdBooking,
  createBooking,
} from "@/lib/customer-auth";
import {
  WB_HOSPITALS,
  HOSPITAL_DISTRICTS,
  getHospitalsByDistrict,
  type Hospital as HospitalType,
} from "@/lib/hospitals";
import { AutocompleteSelect } from "@/components/ui/AutocompleteSelect";
import { Button } from "@/components/ui/Button";
import { DatePicker } from "@/components/ui/DatePicker";
import { ScrollArea } from "@/components/ui/scroll-area";
import { DEPARTMENTS } from "@/lib/departments";
import { cn } from "@/lib/cn";
import { OpdTokenCard } from "@/components/customer/OpdTokenCard";
import {
  iconSurface,
  iconSurfaceEmphasis,
  selectionActive,
  stepComplete,
  stepConnectorDone,
  stepCurrent,
} from "@/lib/icon-surfaces";

// ── Domain data ───────────────────────────────────────────────────────────────

const TIME_SLOTS = [
  "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
  "11:00 AM", "11:30 AM", "12:00 PM", "12:30 PM",
  "02:00 PM", "02:30 PM", "03:00 PM", "03:30 PM",
  "04:00 PM", "04:30 PM",
];

// Simulate ~60% of slots being available
function isSlotAvailable(slot: string, date: string): boolean {
  const hash = [...`${slot}${date}`].reduce((a, c) => a + c.charCodeAt(0), 0);
  return hash % 10 < 7;
}

// ── Step indicators ───────────────────────────────────────────────────────────

const STEPS = [
  { label: "Hospital", icon: Hospital },
  { label: "Department", icon: Stethoscope },
  { label: "Schedule", icon: Calendar },
  { label: "Confirm", icon: CheckCircle2 },
];

function StepBar({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-0">
      {STEPS.map((step, i) => {
        const Icon = step.icon;
        const done = i < current;
        const active = i === current;
        return (
          <div key={step.label} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all",
                  done
                    ? stepComplete
                    : active
                      ? stepCurrent
                      : "border-stone-200 dark:border-stone-700 text-stone-400 dark:text-stone-600",
                )}
              >
                {done ? <CheckCircle2 className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
              </div>
              <span
                className={cn(
                  "mt-1.5 text-xs font-medium hidden sm:block",
                  active
                    ? "text-stone-700 dark:text-stone-200"
                    : done
                      ? "text-stone-600 dark:text-stone-400"
                      : "text-stone-400 dark:text-stone-600",
                )}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  "mx-1 h-px w-8 sm:w-16 transition-colors",
                  done ? stepConnectorDone : "bg-stone-200 dark:bg-stone-800",
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ── Step 1: Hospital ──────────────────────────────────────────────────────────

function Step1Hospital({
  onNext,
}: {
  onNext: (hospital: HospitalType) => void;
}) {
  const [district, setDistrict] = useState("");
  const [selected, setSelected] = useState<HospitalType | null>(null);
  const [search, setSearch] = useState("");

  const hospitals =
    district
      ? getHospitalsByDistrict(district)
      : WB_HOSPITALS.filter((h) =>
          h.name.toLowerCase().includes(search.toLowerCase()) ||
          (h.short_name ?? "").toLowerCase().includes(search.toLowerCase()),
        );

  const typeLabels: Record<HospitalType["type"], string> = {
    medical_college: "Medical College",
    district: "District Hospital",
    super_specialty: "Super Specialty",
    central: "Central Institute",
    private_aided: "Private Aided",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
          Select Hospital
        </h2>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Choose any government hospital in West Bengal
        </p>
      </div>

      <div className="flex gap-3">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search hospitals…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setDistrict(""); }}
            className={cn(
              "w-full px-3.5 py-2.5 text-sm rounded-xl border bg-white dark:bg-zinc-900/80",
              "border-zinc-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-50",
              "placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary transition-shadow",
            )}
          />
        </div>
        <select
          value={district}
          onChange={(e) => { setDistrict(e.target.value); setSearch(""); }}
          className={cn(
            "px-3 py-2.5 text-sm rounded-xl border bg-white dark:bg-zinc-900/80",
            "border-zinc-200/80 dark:border-zinc-700/80 text-zinc-900 dark:text-zinc-50",
            "focus:outline-none focus:ring-2 focus:ring-primary-ring/40 focus:border-primary transition-shadow",
          )}
        >
          <option value="">All Districts</option>
          {HOSPITAL_DISTRICTS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
      </div>

      <ScrollArea className="h-80 rounded-xl border border-stone-200/80 bg-stone-50/40 dark:border-stone-800 dark:bg-stone-900/30 sm:h-96">
        <div className="grid gap-2.5 p-2 sm:grid-cols-2">
        {hospitals.map((h) => (
          <button
            key={h.id}
            type="button"
            onClick={() => setSelected(h)}
            className={cn(
              "flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all",
              selected?.id === h.id
                ? selectionActive
                : "border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-stone-400 dark:hover:border-stone-600 hover:bg-stone-50/70 dark:hover:bg-stone-800/50",
            )}
          >
            <div className={cn(
              "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
              selected?.id === h.id ? iconSurfaceEmphasis : iconSurface,
            )}>
              <Building2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-stone-800 dark:text-stone-200 leading-tight">
                {h.short_name ?? h.name}
              </p>
              <p className="text-xs text-stone-400 dark:text-stone-500 mt-0.5">{h.district}</p>
              <span className={cn(
                "mt-1 inline-block text-[10px] font-medium uppercase tracking-wider",
                selected?.id === h.id
                  ? "text-stone-600 dark:text-stone-300"
                  : "text-stone-500 dark:text-stone-400",
              )}>
                {typeLabels[h.type]}
              </span>
            </div>
            {selected?.id === h.id && (
              <CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-stone-700 dark:text-stone-300" />
            )}
          </button>
        ))}
        {hospitals.length === 0 && (
          <p className="col-span-2 py-8 text-center text-sm text-stone-400">No hospitals found</p>
        )}
        </div>
      </ScrollArea>

      <div className="flex justify-end">
        <Button
          disabled={!selected}
          onClick={() => selected && onNext(selected)}
          className="shadow-md"
        >
          Next <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ── Step 2: Department ────────────────────────────────────────────────────────

function Step2Department({
  hospital,
  onNext,
  onBack,
}: {
  hospital: HospitalType;
  onNext: (dept: string) => void;
  onBack: () => void;
}) {
  const [dept, setDept] = useState("");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
          Select Department
        </h2>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          At {hospital.short_name ?? hospital.name}
        </p>
      </div>

      <div className="space-y-4">
        <AutocompleteSelect
          label="Department"
          required
          value={dept}
          onChange={setDept}
          options={DEPARTMENTS}
          placeholder="Search departments… e.g. General Medicine, Cardiology"
        />

        <p className="text-xs text-stone-500 dark:text-stone-400">
          A doctor will be assigned at the hospital OPD desk when you arrive.
        </p>
      </div>

      <div className="flex justify-between">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button
          disabled={!dept}
          onClick={() => onNext(dept)}
          className="shadow-md"
        >
          Next <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ── Step 3: Date & Time ───────────────────────────────────────────────────────

function Step3Schedule({
  onNext,
  onBack,
}: {
  onNext: (date: string, time: string) => void;
  onBack: () => void;
}) {
  const today = new Date().toISOString().split("T")[0];
  const maxDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
          Choose Date &amp; Time
        </h2>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Select your preferred appointment slot
        </p>
      </div>

      <div className="space-y-4">
        <DatePicker
          label="Appointment Date"
          required
          value={date}
          min={today}
          max={maxDate}
          onChange={(nextDate) => {
            setDate(nextDate);
            setTime("");
          }}
          description="Bookings available up to 30 days in advance"
        />

        {date && (
          <div className="space-y-2">
            <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-50">
              Time Slot <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {TIME_SLOTS.map((slot) => {
                const available = isSlotAvailable(slot, date);
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={!available}
                    onClick={() => setTime(slot)}
                    className={cn(
                      "flex items-center justify-center gap-1.5 rounded-xl border p-2.5 text-xs font-medium transition-all",
                      !available
                        ? "border-stone-100 dark:border-stone-800 bg-stone-50 dark:bg-stone-900/30 text-stone-300 dark:text-stone-700 cursor-not-allowed line-through"
                        : time === slot
                          ? cn(selectionActive, "text-stone-800 dark:text-stone-200")
                          : "border-stone-200/80 dark:border-stone-800 bg-white dark:bg-stone-900 text-stone-700 dark:text-stone-300 hover:border-stone-400 dark:hover:border-stone-600",
                    )}
                  >
                    <Clock className="h-3 w-3" />
                    {slot}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-stone-400 flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full bg-stone-200 dark:bg-stone-700" />
              Strikethrough slots are fully booked
            </p>
          </div>
        )}
      </div>

      <div className="flex justify-between">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button
          disabled={!date || !time}
          onClick={() => onNext(date, time)}
          className="shadow-md"
        >
          Next <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// ── Step 4: Confirm ───────────────────────────────────────────────────────────

function Step4Confirm({
  hospital,
  dept,
  date,
  time,
  onConfirm,
  onBack,
  loading,
}: {
  hospital: HospitalType;
  dept: string;
  date: string;
  time: string;
  onConfirm: () => void;
  onBack: () => void;
  loading: boolean;
}) {
  const rows = [
    { icon: Hospital, label: "Hospital", value: hospital.name },
    { icon: Building2, label: "District", value: hospital.district },
    { icon: Stethoscope, label: "Department", value: dept },
    {
      icon: Calendar,
      label: "Date",
      value: new Date(date).toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    },
    { icon: Clock, label: "Time", value: time },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-stone-900 dark:text-stone-50">
          Confirm Appointment
        </h2>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Review your details before booking
        </p>
      </div>

      <div className="rounded-2xl border border-stone-200/80 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/50 divide-y divide-stone-100 dark:divide-stone-800">
        {rows.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-3 px-4 py-3.5">
            <div className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-lg", iconSurface)}>
              <Icon className="h-3.5 w-3.5" />
            </div>
            <div>
              <p className="text-xs text-stone-400 dark:text-stone-500">{label}</p>
              <p className="text-sm font-medium text-stone-800 dark:text-stone-200 mt-0.5">{value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200/60 dark:border-amber-800/50 px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
        Please arrive 15 minutes before your appointment with a valid photo ID and your Aadhaar card.
      </div>

      <div className="flex justify-between">
        <Button variant="ghost" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <Button
          onClick={onConfirm}
          disabled={loading}
          className="shadow-md"
        >
          {loading ? "Booking…" : "Confirm Booking"}
          {!loading && <CheckCircle2 className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}

// ── Success screen ────────────────────────────────────────────────────────────

function BookingSuccess({ booking, onNewBooking }: { booking: OpdBooking; onNewBooking: () => void }) {
  return (
    <div className="flex flex-col items-center py-8 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 ring-8 ring-emerald-50/80 dark:bg-emerald-950/40 dark:ring-emerald-950/30">
        <CheckCircle2 className="h-10 w-10 text-emerald-600 dark:text-emerald-400" />
      </div>
      <h2 className="mt-5 text-xl font-bold text-emerald-950 dark:text-emerald-50">
        Appointment Confirmed!
      </h2>
      <p className="mt-2 text-sm text-stone-500 dark:text-stone-400">
        Your OPD appointment has been booked successfully.
      </p>

      <div className="mt-6 w-full max-w-md">
        <OpdTokenCard booking={booking} />
      </div>

      <p className="mt-4 text-xs text-stone-400">
        Carry a valid photo ID and Aadhaar card to the appointment.
      </p>

      <div className="mt-6 flex gap-3">
        <Button variant="ghost" onClick={onNewBooking}>
          Book another
        </Button>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

type Step = 0 | 1 | 2 | 3;

export default function BookOpdPage() {
  const { user } = useCustomerAuth();
  const [step, setStep] = useState<Step>(0);
  const [hospital, setHospital] = useState<HospitalType | null>(null);
  const [dept, setDept] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [booking, setBooking] = useState<OpdBooking | null>(null);
  const [loading, setLoading] = useState(false);

  function reset() {
    setStep(0);
    setHospital(null);
    setDept("");
    setDate("");
    setTime("");
    setBooking(null);
  }

  async function handleConfirm() {
    if (!user || !hospital) return;
    setLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 800)); // simulate network
      const b = createBooking({
        customer_id: user.id,
        hospital_id: hospital.id,
        hospital_name: hospital.name,
        district: hospital.district,
        department: dept,
        doctor_name: "Assigned at OPD desk",
        appointment_date: date,
        appointment_time: time,
      });
      setBooking(b);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900 dark:text-stone-50">
          Book OPD Appointment
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Book an outpatient appointment at any West Bengal government hospital
        </p>
      </div>

      <div
        className={cn(
          "rounded-2xl border border-stone-200/80 dark:border-stone-800",
          "bg-white dark:bg-stone-900 shadow-sm",
        )}
      >
        {!booking && (
          <div className="border-b border-stone-100 dark:border-stone-800 px-6 py-5">
            <StepBar current={step} />
          </div>
        )}

        <div className="p-6 sm:p-8">
          {booking ? (
            <BookingSuccess booking={booking} onNewBooking={reset} />
          ) : step === 0 ? (
            <Step1Hospital
              onNext={(h) => { setHospital(h); setStep(1); }}
            />
          ) : step === 1 ? (
            <Step2Department
              hospital={hospital!}
              onNext={(d) => { setDept(d); setStep(2); }}
              onBack={() => setStep(0)}
            />
          ) : step === 2 ? (
            <Step3Schedule
              onNext={(d, t) => { setDate(d); setTime(t); setStep(3); }}
              onBack={() => setStep(1)}
            />
          ) : (
            <Step4Confirm
              hospital={hospital!}
              dept={dept}
              date={date}
              time={time}
              onConfirm={handleConfirm}
              onBack={() => setStep(2)}
              loading={loading}
            />
          )}
        </div>
      </div>
    </div>
  );
}
