export const SPECIALIZATIONS = [
  "Anesthesiology",
  "Cardiology",
  "Cardiothoracic Surgery",
  "Critical Care Medicine",
  "Dermatology",
  "Emergency Medicine",
  "Endocrinology",
  "ENT (Otorhinolaryngology)",
  "Family Medicine",
  "Gastroenterology",
  "General Medicine",
  "General Surgery",
  "Geriatrics",
  "Hematology",
  "Infectious Disease",
  "Internal Medicine",
  "Medical Oncology",
  "Neonatology",
  "Nephrology",
  "Neurology",
  "Neurosurgery",
  "Obstetrics & Gynecology",
  "Ophthalmology",
  "Orthopedics",
  "Pathology",
  "Pediatric Surgery",
  "Pediatrics",
  "Plastic Surgery",
  "Psychiatry",
  "Pulmonology",
  "Radiology",
  "Rheumatology",
  "Surgical Oncology",
  "Urology",
  "Vascular Surgery",
] as const;

export type Specialization = (typeof SPECIALIZATIONS)[number];

export function isValidSpecialization(value: string): value is Specialization {
  return (SPECIALIZATIONS as readonly string[]).includes(value);
}

export function normalizeSpecialization(value: string): Specialization | "" {
  const trimmed = value.trim();
  if (!trimmed) return "";

  const match = SPECIALIZATIONS.find(
    (item) => item.toLowerCase() === trimmed.toLowerCase(),
  );
  return match ?? "";
}
