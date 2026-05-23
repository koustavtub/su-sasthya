/**
 * Hospital departments used for searchable dropdown in doctor/staff forms.
 */

export const DEPARTMENTS = [
  // Clinical Departments
  "Anesthesiology",
  "Blood Bank",
  "Burn & Plastic Surgery",
  "Cardiology",
  "Cardiothoracic & Vascular Surgery",
  "Clinical Hematology",
  "Critical Care Medicine",
  "Dermatology & Venereology",
  "Emergency Medicine & Trauma",
  "Endocrinology & Metabolism",
  "ENT (Ear, Nose & Throat)",
  "Forensic Medicine",
  "Gastroenterology",
  "General Medicine",
  "General Surgery",
  "Geriatrics",
  "Gynecological Oncology",
  "Hematology",
  "Hepatology",
  "Infectious Disease",
  "Internal Medicine",
  "Interventional Radiology",
  "Medical Oncology",
  "Neonatology",
  "Nephrology",
  "Neurology",
  "Neurophysiology",
  "Neurosurgery",
  "Nuclear Medicine",
  "Obstetrics & Gynecology",
  "Ophthalmology",
  "Oral & Maxillofacial Surgery",
  "Orthopedics & Traumatology",
  "Pediatric Surgery",
  "Pediatrics",
  "Physical Medicine & Rehabilitation",
  "Psychiatry",
  "Pulmonology & Sleep Medicine",
  "Radiation Oncology",
  "Radiology & Imaging",
  "Rheumatology",
  "Spine Surgery",
  "Surgical Gastroenterology",
  "Surgical Oncology",
  "Transplant Surgery",
  "Urology",
  "Vascular Surgery",
  // Diagnostic & Allied Departments
  "Biochemistry",
  "Cytology",
  "Histopathology",
  "Medical Genetics",
  "Microbiology",
  "Pathology",
  "Transfusion Medicine",
  // Support Departments
  "Dietetics & Nutrition",
  "Hospital Administration",
  "ICU Administration",
  "Medical Records",
  "Nursing Administration",
  "Pharmacy",
  "Physiotherapy & Occupational Therapy",
  "Social Work",
  "Sterilization & CSSD",
] as const;

export type Department = (typeof DEPARTMENTS)[number];

export function isValidDepartment(value: string): value is Department {
  return (DEPARTMENTS as readonly string[]).includes(value);
}

export function normalizeDepartment(value: string): Department | "" {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const match = DEPARTMENTS.find(
    (d) => d.toLowerCase() === trimmed.toLowerCase(),
  );
  return match ?? "";
}
