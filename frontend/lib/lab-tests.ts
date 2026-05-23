/**
 * Common laboratory test codes used in Indian hospitals.
 * Used for searchable dropdown in lab order forms.
 */

export interface LabTest {
  code: string;
  name: string;
  category: string;
}

export const LAB_TESTS: LabTest[] = [
  // Hematology
  { code: "CBC", name: "CBC — Complete Blood Count", category: "Hematology" },
  { code: "HB", name: "Hemoglobin (Hb)", category: "Hematology" },
  { code: "PBS", name: "Peripheral Blood Smear", category: "Hematology" },
  { code: "ESR", name: "ESR — Erythrocyte Sedimentation Rate", category: "Hematology" },
  { code: "PT_INR", name: "PT/INR — Prothrombin Time / INR", category: "Hematology" },
  { code: "APTT", name: "APTT — Activated Partial Thromboplastin Time", category: "Hematology" },
  { code: "BT_CT", name: "Bleeding Time / Clotting Time", category: "Hematology" },
  { code: "BLOOD_GROUP", name: "Blood Group & Rh Typing", category: "Hematology" },
  { code: "CROSS_MATCH", name: "Cross Match", category: "Hematology" },
  { code: "RETICULOCYTE", name: "Reticulocyte Count", category: "Hematology" },
  { code: "BME", name: "Bone Marrow Examination", category: "Hematology" },
  // Biochemistry — Liver
  { code: "LFT", name: "LFT — Liver Function Test", category: "Biochemistry" },
  { code: "S_BILI", name: "Serum Bilirubin (Total, Direct, Indirect)", category: "Biochemistry" },
  { code: "SGOT", name: "SGOT — Serum Glutamic Oxaloacetic Transaminase (AST)", category: "Biochemistry" },
  { code: "SGPT", name: "SGPT — Serum Glutamic Pyruvic Transaminase (ALT)", category: "Biochemistry" },
  { code: "ALP", name: "ALP — Alkaline Phosphatase", category: "Biochemistry" },
  { code: "GGT", name: "GGT — Gamma-Glutamyl Transferase", category: "Biochemistry" },
  { code: "S_PROTEIN", name: "Serum Total Protein & Albumin", category: "Biochemistry" },
  // Biochemistry — Kidney
  { code: "KFT", name: "KFT — Kidney Function Test", category: "Biochemistry" },
  { code: "RFT", name: "RFT — Renal Function Test", category: "Biochemistry" },
  { code: "S_CREAT", name: "Serum Creatinine", category: "Biochemistry" },
  { code: "BUN", name: "BUN — Blood Urea Nitrogen", category: "Biochemistry" },
  { code: "S_URIC_ACID", name: "Serum Uric Acid", category: "Biochemistry" },
  { code: "S_ELEC", name: "Serum Electrolytes (Na, K, Cl)", category: "Biochemistry" },
  { code: "S_CALCIUM", name: "Serum Calcium", category: "Biochemistry" },
  { code: "S_PHOSPHORUS", name: "Serum Phosphorus", category: "Biochemistry" },
  { code: "S_MAGNESIUM", name: "Serum Magnesium", category: "Biochemistry" },
  // Biochemistry — Diabetes
  { code: "FBS", name: "FBS — Fasting Blood Sugar", category: "Biochemistry" },
  { code: "PPBS", name: "PPBS — Post Prandial Blood Sugar", category: "Biochemistry" },
  { code: "RBS", name: "RBS — Random Blood Sugar", category: "Biochemistry" },
  { code: "HBA1C", name: "HbA1c — Glycated Haemoglobin", category: "Biochemistry" },
  { code: "GTT", name: "GTT — Glucose Tolerance Test", category: "Biochemistry" },
  // Biochemistry — Cardiac
  { code: "LIPID", name: "Lipid Profile (Cholesterol, TG, HDL, LDL, VLDL)", category: "Biochemistry" },
  { code: "TROP_I", name: "Troponin I", category: "Biochemistry" },
  { code: "TROP_T", name: "Troponin T", category: "Biochemistry" },
  { code: "CPK_MB", name: "CPK-MB (Creatine Phosphokinase MB)", category: "Biochemistry" },
  { code: "LDH", name: "LDH — Lactate Dehydrogenase", category: "Biochemistry" },
  { code: "BNP", name: "BNP — B-type Natriuretic Peptide", category: "Biochemistry" },
  { code: "NT_PRO_BNP", name: "NT-proBNP", category: "Biochemistry" },
  // Biochemistry — Thyroid / Hormones
  { code: "THYROID", name: "Thyroid Profile (T3, T4, TSH)", category: "Biochemistry" },
  { code: "TSH", name: "TSH — Thyroid Stimulating Hormone", category: "Biochemistry" },
  { code: "FT3_FT4", name: "Free T3 / Free T4", category: "Biochemistry" },
  { code: "CORTISOL", name: "Serum Cortisol", category: "Biochemistry" },
  { code: "INSULIN", name: "Serum Insulin / C-Peptide", category: "Biochemistry" },
  { code: "PSA", name: "PSA — Prostate Specific Antigen", category: "Biochemistry" },
  { code: "BETA_HCG", name: "Beta hCG — Quantitative", category: "Biochemistry" },
  { code: "LH_FSH", name: "LH / FSH", category: "Biochemistry" },
  { code: "PROLACTIN", name: "Prolactin", category: "Biochemistry" },
  // Biochemistry — Inflammation / Others
  { code: "CRP", name: "CRP — C-Reactive Protein", category: "Biochemistry" },
  { code: "PCT", name: "PCT — Procalcitonin", category: "Biochemistry" },
  { code: "IL6", name: "IL-6 — Interleukin 6", category: "Biochemistry" },
  { code: "S_FERRITIN", name: "Serum Ferritin", category: "Biochemistry" },
  { code: "SERUM_IRON", name: "Serum Iron / TIBC", category: "Biochemistry" },
  { code: "VIT_D", name: "Vitamin D (25-OH)", category: "Biochemistry" },
  { code: "VIT_B12", name: "Vitamin B12", category: "Biochemistry" },
  { code: "FOLIC_ACID", name: "Folic Acid / Folate", category: "Biochemistry" },
  { code: "AMYLASE", name: "Serum Amylase", category: "Biochemistry" },
  { code: "LIPASE", name: "Serum Lipase", category: "Biochemistry" },
  // Microbiology / Serology
  { code: "BLOOD_CULT", name: "Blood Culture & Sensitivity", category: "Microbiology" },
  { code: "URINE_CULT", name: "Urine Culture & Sensitivity", category: "Microbiology" },
  { code: "SPUTUM_CULT", name: "Sputum Culture & Sensitivity", category: "Microbiology" },
  { code: "PUS_CULT", name: "Pus Culture & Sensitivity", category: "Microbiology" },
  { code: "AFB_SMEAR", name: "AFB Smear (Sputum for TB)", category: "Microbiology" },
  { code: "CBNAAT", name: "CBNAAT / GeneXpert (TB)", category: "Microbiology" },
  { code: "WIDAL", name: "Widal Test (Typhoid)", category: "Microbiology" },
  { code: "MALARIA_AG", name: "Malaria Antigen (PF/PV)", category: "Microbiology" },
  { code: "DENGUE", name: "Dengue NS1 / IgM / IgG", category: "Microbiology" },
  { code: "LEPTOSPIRA", name: "Leptospira IgM", category: "Microbiology" },
  { code: "SCRUB_TYPHUS", name: "Scrub Typhus IgM", category: "Microbiology" },
  { code: "HIV", name: "HIV 1 & 2 Screening (ELISA)", category: "Microbiology" },
  { code: "HBSAG", name: "HBsAg (Hepatitis B Surface Antigen)", category: "Microbiology" },
  { code: "HCV", name: "HCV Antibody (Hepatitis C)", category: "Microbiology" },
  { code: "VDRL", name: "VDRL / RPR (Syphilis)", category: "Microbiology" },
  { code: "MP_SMEAR", name: "Malarial Parasite Smear", category: "Microbiology" },
  { code: "COVID_RAT", name: "COVID-19 RAT (Rapid Antigen Test)", category: "Microbiology" },
  { code: "COVID_RTPCR", name: "COVID-19 RT-PCR", category: "Microbiology" },
  { code: "TORCH", name: "TORCH Panel (Toxoplasma, Rubella, CMV, HSV)", category: "Microbiology" },
  // Urine & Stool
  { code: "URINE_RE", name: "Urine R/E — Urine Routine Examination", category: "Urine & Stool" },
  { code: "URINE_24H_PROT", name: "24-Hour Urine Protein", category: "Urine & Stool" },
  { code: "URINE_24H_CREAT", name: "24-Hour Urine Creatinine Clearance", category: "Urine & Stool" },
  { code: "STOOL_RE", name: "Stool Routine Examination", category: "Urine & Stool" },
  { code: "STOOL_OB", name: "Stool Occult Blood", category: "Urine & Stool" },
  // Cytology / Pathology
  { code: "PAP_SMEAR", name: "PAP Smear (Cervical Cytology)", category: "Cytology" },
  { code: "FNAC", name: "FNAC — Fine Needle Aspiration Cytology", category: "Cytology" },
  { code: "HPE", name: "HPE — Histopathological Examination (Biopsy)", category: "Pathology" },
  { code: "FLUID_ANALYSIS", name: "Body Fluid Analysis (Pleural / Ascitic / CSF)", category: "Pathology" },
  { code: "CSF_RE", name: "CSF Routine Examination", category: "Pathology" },
  // Cardiac Investigations
  { code: "ECG", name: "ECG — Electrocardiogram", category: "Cardiology" },
  { code: "2D_ECHO", name: "2D Echocardiogram", category: "Cardiology" },
  { code: "HOLTER", name: "Holter Monitoring (24-hour ECG)", category: "Cardiology" },
  // Radiology / Imaging
  { code: "CXR", name: "Chest X-Ray (PA View)", category: "Radiology" },
  { code: "XRAY_AXR", name: "X-Ray Abdomen (AXR)", category: "Radiology" },
  { code: "XRAY_LS", name: "X-Ray Lumbosacral Spine", category: "Radiology" },
  { code: "XRAY_CS", name: "X-Ray Cervical Spine", category: "Radiology" },
  { code: "XRAY_KUB", name: "X-Ray KUB", category: "Radiology" },
  { code: "USG_ABD", name: "USG Abdomen & Pelvis", category: "Radiology" },
  { code: "USG_NECK", name: "USG Neck (Thyroid)", category: "Radiology" },
  { code: "CT_HEAD", name: "CT Scan Head (Plain)", category: "Radiology" },
  { code: "CT_CHEST", name: "CT Chest (HRCT)", category: "Radiology" },
  { code: "CT_ABD_PEL", name: "CT Abdomen & Pelvis (Contrast)", category: "Radiology" },
  { code: "MRI_BRAIN", name: "MRI Brain (Plain + Contrast)", category: "Radiology" },
  { code: "MRI_SPINE", name: "MRI Spine", category: "Radiology" },
  { code: "MRI_KNEE", name: "MRI Knee", category: "Radiology" },
  { code: "PET_CT", name: "PET-CT Scan (Whole Body)", category: "Radiology" },
  { code: "BONE_SCAN", name: "Bone Scan (Nuclear Medicine)", category: "Radiology" },
  // Pulmonology
  { code: "PFT", name: "PFT — Pulmonary Function Test (Spirometry)", category: "Pulmonology" },
  { code: "ABG", name: "ABG — Arterial Blood Gas Analysis", category: "Pulmonology" },
  // Gastroenterology
  { code: "OGD", name: "OGD — Oesophago-Gastro-Duodenoscopy (Upper GI Endoscopy)", category: "Gastroenterology" },
  { code: "COLONOSCOPY", name: "Colonoscopy", category: "Gastroenterology" },
  { code: "ERCP", name: "ERCP — Endoscopic Retrograde Cholangiopancreatography", category: "Gastroenterology" },
  // Neurology
  { code: "EEG", name: "EEG — Electroencephalogram", category: "Neurology" },
  { code: "EMG", name: "EMG / NCV — Electromyography / Nerve Conduction Velocity", category: "Neurology" },
  { code: "LP", name: "LP — Lumbar Puncture / CSF Analysis", category: "Neurology" },
];

/** Flat list of test codes for AutocompleteSelect */
export const LAB_TEST_CODES: readonly string[] = LAB_TESTS.map((t) => t.code);

/** Full display labels "CODE — Name" for AutocompleteSelect */
export const LAB_TEST_LABELS: readonly string[] = LAB_TESTS.map((t) => t.name);

export const LAB_TEST_CATEGORIES = [
  "Hematology",
  "Biochemistry",
  "Microbiology",
  "Urine & Stool",
  "Cytology",
  "Pathology",
  "Cardiology",
  "Radiology",
  "Pulmonology",
  "Gastroenterology",
  "Neurology",
] as const;

export function getLabTestByCode(code: string): LabTest | undefined {
  return LAB_TESTS.find((t) => t.code === code);
}

export function normalizeTestCode(value: string): string {
  const trimmed = value.trim().toUpperCase();
  const match = LAB_TESTS.find(
    (t) => t.code.toUpperCase() === trimmed,
  );
  return match?.code ?? value.trim();
}
