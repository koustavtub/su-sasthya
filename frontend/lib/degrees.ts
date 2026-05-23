/**
 * Medical degrees and qualifications for Indian doctors.
 * Used for searchable dropdown in doctor registration forms.
 */

export interface MedicalDegree {
  code: string;
  name: string;
  level: "undergraduate" | "postgraduate_diploma" | "postgraduate_degree" | "superspecialty" | "fellowship" | "doctorate";
}

export const MEDICAL_DEGREES: MedicalDegree[] = [
  // Undergraduate
  { code: "MBBS", name: "MBBS — Bachelor of Medicine and Bachelor of Surgery", level: "undergraduate" },
  { code: "BDS", name: "BDS — Bachelor of Dental Surgery", level: "undergraduate" },
  { code: "BAMS", name: "BAMS — Bachelor of Ayurvedic Medicine & Surgery", level: "undergraduate" },
  { code: "BHMS", name: "BHMS — Bachelor of Homeopathic Medicine & Surgery", level: "undergraduate" },
  { code: "BUMS", name: "BUMS — Bachelor of Unani Medicine & Surgery", level: "undergraduate" },
  { code: "BNYS", name: "BNYS — Bachelor of Naturopathy & Yogic Sciences", level: "undergraduate" },
  // Postgraduate Diplomas
  { code: "DA", name: "DA — Diploma in Anaesthesiology", level: "postgraduate_diploma" },
  { code: "DCH", name: "DCH — Diploma in Child Health", level: "postgraduate_diploma" },
  { code: "DCFM", name: "DCFM — Diploma in Clinical & Forensic Medicine", level: "postgraduate_diploma" },
  { code: "DCP", name: "DCP — Diploma in Clinical Pathology", level: "postgraduate_diploma" },
  { code: "DDV", name: "DDV — Diploma in Dermatology & Venereology", level: "postgraduate_diploma" },
  { code: "DGO", name: "DGO — Diploma in Gynaecology & Obstetrics", level: "postgraduate_diploma" },
  { code: "DHM", name: "DHM — Diploma in Hospital Management", level: "postgraduate_diploma" },
  { code: "DIH", name: "DIH — Diploma in Industrial Health", level: "postgraduate_diploma" },
  { code: "DLO", name: "DLO — Diploma in Laryngology & Otology", level: "postgraduate_diploma" },
  { code: "DMR", name: "DMR — Diploma in Medical Radiology", level: "postgraduate_diploma" },
  { code: "DMRD", name: "DMRD — Diploma in Medical Radio-Diagnosis", level: "postgraduate_diploma" },
  { code: "DMRT", name: "DMRT — Diploma in Medical Radio-Therapy", level: "postgraduate_diploma" },
  { code: "DO", name: "DO — Diploma in Ophthalmology", level: "postgraduate_diploma" },
  { code: "DOrth", name: "DOrth — Diploma in Orthopaedics", level: "postgraduate_diploma" },
  { code: "DPM", name: "DPM — Diploma in Psychological Medicine", level: "postgraduate_diploma" },
  { code: "DPH", name: "DPH — Diploma in Public Health", level: "postgraduate_diploma" },
  { code: "DTM&H", name: "DTM&H — Diploma in Tropical Medicine & Hygiene", level: "postgraduate_diploma" },
  // Postgraduate Degrees (MD/MS/MDS)
  { code: "MD", name: "MD — Doctor of Medicine", level: "postgraduate_degree" },
  { code: "MS", name: "MS — Master of Surgery", level: "postgraduate_degree" },
  { code: "MDS", name: "MDS — Master of Dental Surgery", level: "postgraduate_degree" },
  { code: "MD_Anaes", name: "MD (Anaesthesiology)", level: "postgraduate_degree" },
  { code: "MD_Biochem", name: "MD (Biochemistry)", level: "postgraduate_degree" },
  { code: "MD_ClinPharm", name: "MD (Clinical Pharmacology)", level: "postgraduate_degree" },
  { code: "MD_Derm", name: "MD (Dermatology)", level: "postgraduate_degree" },
  { code: "MD_FM", name: "MD (Family Medicine)", level: "postgraduate_degree" },
  { code: "MD_Gen_Med", name: "MD (General Medicine)", level: "postgraduate_degree" },
  { code: "MD_Micro", name: "MD (Microbiology)", level: "postgraduate_degree" },
  { code: "MD_OBG", name: "MD (Obstetrics & Gynaecology)", level: "postgraduate_degree" },
  { code: "MD_Paeds", name: "MD (Paediatrics)", level: "postgraduate_degree" },
  { code: "MD_Path", name: "MD (Pathology)", level: "postgraduate_degree" },
  { code: "MD_Pharma", name: "MD (Pharmacology)", level: "postgraduate_degree" },
  { code: "MD_Physio", name: "MD (Physiology)", level: "postgraduate_degree" },
  { code: "MD_Psych", name: "MD (Psychiatry)", level: "postgraduate_degree" },
  { code: "MD_Radio", name: "MD (Radio-Diagnosis)", level: "postgraduate_degree" },
  { code: "MD_Radio_Ther", name: "MD (Radiotherapy)", level: "postgraduate_degree" },
  { code: "MD_TB", name: "MD (TB & Chest Diseases)", level: "postgraduate_degree" },
  { code: "MS_ENT", name: "MS (ENT)", level: "postgraduate_degree" },
  { code: "MS_Gen_Surg", name: "MS (General Surgery)", level: "postgraduate_degree" },
  { code: "MS_Ophth", name: "MS (Ophthalmology)", level: "postgraduate_degree" },
  { code: "MS_Ortho", name: "MS (Orthopaedics)", level: "postgraduate_degree" },
  { code: "MS_OBG", name: "MS (Obstetrics & Gynaecology)", level: "postgraduate_degree" },
  { code: "DNB", name: "DNB — Diplomate of National Board", level: "postgraduate_degree" },
  { code: "DrNB", name: "DrNB — Doctorate of National Board (Superspecialty)", level: "superspecialty" },
  // Superspecialty
  { code: "DM", name: "DM — Doctorate of Medicine (Superspecialty)", level: "superspecialty" },
  { code: "DM_Card", name: "DM (Cardiology)", level: "superspecialty" },
  { code: "DM_Endo", name: "DM (Endocrinology)", level: "superspecialty" },
  { code: "DM_Gastro", name: "DM (Gastroenterology)", level: "superspecialty" },
  { code: "DM_Haem", name: "DM (Haematology)", level: "superspecialty" },
  { code: "DM_Nephro", name: "DM (Nephrology)", level: "superspecialty" },
  { code: "DM_Neuro", name: "DM (Neurology)", level: "superspecialty" },
  { code: "DM_Onco", name: "DM (Medical Oncology)", level: "superspecialty" },
  { code: "DM_Pulmo", name: "DM (Pulmonology)", level: "superspecialty" },
  { code: "DM_Rheum", name: "DM (Rheumatology)", level: "superspecialty" },
  { code: "MCh", name: "MCh — Magister Chirurgiae (Superspecialty Surgery)", level: "superspecialty" },
  { code: "MCh_CardVasc", name: "MCh (Cardio-Vascular & Thoracic Surgery)", level: "superspecialty" },
  { code: "MCh_Neuro", name: "MCh (Neurosurgery)", level: "superspecialty" },
  { code: "MCh_PaedSurg", name: "MCh (Paediatric Surgery)", level: "superspecialty" },
  { code: "MCh_Plast", name: "MCh (Plastic Surgery)", level: "superspecialty" },
  { code: "MCh_SurgOnco", name: "MCh (Surgical Oncology)", level: "superspecialty" },
  { code: "MCh_Uro", name: "MCh (Urology)", level: "superspecialty" },
  // International / Fellowship
  { code: "FRCS", name: "FRCS — Fellow of the Royal College of Surgeons", level: "fellowship" },
  { code: "FRCP", name: "FRCP — Fellow of the Royal College of Physicians", level: "fellowship" },
  { code: "FRCOG", name: "FRCOG — Fellow of the Royal College of Obstetricians & Gynaecologists", level: "fellowship" },
  { code: "MRCP", name: "MRCP — Member of the Royal College of Physicians", level: "fellowship" },
  { code: "MRCS", name: "MRCS — Member of the Royal College of Surgeons", level: "fellowship" },
  { code: "FRCR", name: "FRCR — Fellow of the Royal College of Radiologists", level: "fellowship" },
  { code: "FACC", name: "FACC — Fellow of the American College of Cardiology", level: "fellowship" },
  { code: "FACS", name: "FACS — Fellow of the American College of Surgeons", level: "fellowship" },
  { code: "FIAMS", name: "FIAMS — Fellow of the Indian Academy of Medical Sciences", level: "fellowship" },
  { code: "FCPS", name: "FCPS — Fellow of the College of Physicians & Surgeons", level: "fellowship" },
  // Doctorate
  { code: "PhD", name: "PhD — Doctor of Philosophy (Medical)", level: "doctorate" },
  { code: "DSc", name: "DSc — Doctor of Science", level: "doctorate" },
  { code: "MD_Res", name: "MD (Research) — Doctor of Medicine by Research", level: "doctorate" },
];

/** Flat list of degree codes for use in AutocompleteSelect */
export const DEGREE_CODES: readonly string[] = MEDICAL_DEGREES.map((d) => d.code);

/** Full display labels "CODE — Full Name" for use in AutocompleteSelect */
export const DEGREE_LABELS: readonly string[] = MEDICAL_DEGREES.map((d) => d.name);

export function getDegreeByCode(code: string): MedicalDegree | undefined {
  return MEDICAL_DEGREES.find((d) => d.code === code);
}

export function normalizeDegree(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";
  const match = MEDICAL_DEGREES.find(
    (d) =>
      d.code.toLowerCase() === trimmed.toLowerCase() ||
      d.name.toLowerCase() === trimmed.toLowerCase(),
  );
  return match?.code ?? trimmed;
}
