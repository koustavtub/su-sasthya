/**
 * West Bengal government hospitals — official list from WB Health portal.
 * IDs match ddlHospitalName values in the state registration system.
 */

export interface Hospital {
  id: string;
  name: string;
  short_name?: string;
  type: "medical_college" | "district" | "super_specialty" | "central" | "private_aided";
  district: string;
}

function inferType(name: string): Hospital["type"] {
  const upper = name.toUpperCase();
  if (
    upper.includes("MEDICAL COLLEGE") ||
    upper.includes(" MCH") ||
    upper.includes("SSKM") ||
    upper.includes("IPGME&R") ||
    upper.includes("IPGMER")
  ) {
    return "medical_college";
  }
  if (upper.includes("CENTRE OF EXCELLENCE") || upper.includes("INSTitute OF")) return "super_specialty";
  if (upper.includes("DENTAL COLLEGE") || upper.includes("CANCER") || upper.includes("PSYCHIATRY")) {
    return "super_specialty";
  }
  if (upper.includes("SGH") || upper.includes("SDH") || upper.includes(" DH") || upper.includes("DISTRICT HOSPITAL")) {
    return "district";
  }
  return "district";
}

function inferDistrict(name: string): string {
  const upper = name.toUpperCase();
  if (
    upper.includes("KOLKATA") ||
    upper.includes("CALCUTTA") ||
    upper.includes("IPGMER") ||
    upper.includes("IPGME&R") ||
    upper.includes("SSKM") ||
    upper.includes("N.R.S") ||
    upper.includes("R.G KAR") ||
    upper.includes("SCHOOL OF TROPICAL")
  ) {
    return "Kolkata";
  }
  if (upper.includes("HOWRAH") || upper.includes("ULUBERIA")) return "Howrah";
  if (upper.includes("HOOGHLY") || upper.includes("IMAMBARA") || upper.includes("ARAMBAG")) return "Hooghly";
  if (upper.includes("PURULIA") || upper.includes("DEBEN MAHATA")) return "Purulia";
  if (upper.includes("JHARGRAM")) return "Jhargram";
  if (upper.includes("BANKURA") || upper.includes("BISHNUPUR")) return "Bankura";
  if (upper.includes("BURDWAN") || upper.includes("BARDHAMAN") || upper.includes("ASANSOL") || upper.includes("DURGAPUR")) {
    return "Paschim Bardhaman";
  }
  if (upper.includes("MIDNAPUR") || upper.includes("TAMRALIPTO") || upper.includes("CONTAI")) return "Purba Medinipur";
  if (upper.includes("MURSHIDABAD") || upper.includes("BERHAMPORE")) return "Murshidabad";
  if (upper.includes("NADIA") || upper.includes("KALYANI") || upper.includes("KRISHNANAGAR") || upper.includes("TEHATTA")) {
    return "Nadia";
  }
  if (upper.includes("BIRBHUM") || upper.includes("SURI") || upper.includes("RAMPURHAT") || upper.includes("BOLPUR")) {
    return "Birbhum";
  }
  if (upper.includes("MALDA")) return "Malda";
  if (upper.includes("RAIGANJ") || upper.includes("KALIYAGANJ") || upper.includes("BALURGHAT")) return "Uttar Dinajpur";
  if (upper.includes("COOCH") || upper.includes("DARJEELING") || upper.includes("SILIGURI") || upper.includes("KURSEONG") || upper.includes("NORTH BENGAL")) {
    return "Darjeeling";
  }
  if (upper.includes("ALIPURDUAR")) return "Alipurduar";
  if (upper.includes("JALPAIGURI")) return "Jalpaiguri";
  if (upper.includes("DIAMOND HARBOUR") || upper.includes("CANNING")) return "South 24 Parganas";
  if (upper.includes("BARASAT") || upper.includes("BASIRHAT") || upper.includes("HABRA") || upper.includes("BHATPARA") || upper.includes("BARAHA") || upper.includes("SALT LAKE") || upper.includes("SAGORE DUTTA")) {
    return "North 24 Parganas";
  }
  if (upper.includes("VIDYASAGAR")) return "South 24 Parganas";
  return "West Bengal";
}

function hospital(id: string, name: string, short_name?: string): Hospital {
  return { id, name, short_name, type: inferType(name), district: inferDistrict(name) };
}

/** Official WB Health portal hospital list (ddlHospitalName). */
export const WB_HOSPITALS: Hospital[] = [
  hospital("10156", "ASANSOL DH & SSH", "ASANSOL DH & SSH"),
  hospital("1786", "Balurghat DH & SSH"),
  hospital("1187", "Bankura Sammilani Medical College & Hospital"),
  hospital("1128", "BARAHA NAGAR SGH"),
  hospital("1120", "Barasat Government Medical College & Hospital"),
  hospital("5132", "Bardhaman Dental College & Hospital"),
  hospital("10226", "Basirhat DH & SSH"),
  hospital("1127", "BHATPARA SGH"),
  hospital("1330", "BIJAYGAR SGH"),
  hospital("8842", "Bishnupur DH & SSH"),
  hospital("1665", "Burdwan Medical College & Hospital"),
  hospital("2247", "Calcutta National Medical College & Hospital"),
  hospital("2344", "Calcutta Pavlov Hospital"),
  hospital("1325", "CANNING SDH"),
  hospital("3292", "Chittaranjan Seva Sadan"),
  hospital("7815", "College of Medicine & JNM Hospital"),
  hospital("3719", "College of Medicine & Sagore Dutta Hospital"),
  hospital("1382", "DARJEELING DISTRICT HOSPITAL"),
  hospital("8656", "Deben Mahata Government Medical College & Hospital(SSH Building),Hatuara,Purulia"),
  hospital("1103", "DH-Hooghly (Imambara Sadar)"),
  hospital("1380", "DH-Siliguri"),
  hospital("5549", "Diamond Harbour Govt. Medical College & Hospital"),
  hospital("1702", "District Hospital Alipurduar"),
  hospital("2355", "Dr. B.C Roy Post Graduate Institute of Paediatric Sciences"),
  hospital("2338", "DR. R AHMED DENTAL COLLEGE & HOSPITAL,KOLKATA"),
  hospital("1126", "HABRA SGH"),
  hospital("1283", "Howrah District Hospital"),
  hospital("2332", "ID & BG HOSPITAL"),
  hospital("4054", "INSTITUTE OF PSYCHIATRY-A CENTRE OF EXCELLENCE"),
  hospital("14425", "IPGME&R SSKMH, Centre of Excellence, Annex and Kolkata Police Hospital"),
  hospital("2351", "IPGMER & SSKMH Annex-1 Bangur Institute Of Neurosciences"),
  hospital("2251", "IPGMER & SSKMH Annex-2 Shambhu Nath Pandit"),
  hospital("2348", "IPGMER & SSKMH-CENTRE of EXCELLENCE  Annex-4 Ramrikdas Haralalka Hospital"),
  hospital("10269", "IPGMER & SSKMH-CENTRE of EXCELLENCE Annex-5 Khidirpore Maternity Home"),
  hospital("8696", "Jalpaiguri Goverment Medical College & Hospital MCH"),
  hospital("1498", "Jalpaiguri Government Medical College & Hospital"),
  hospital("8930", "Jhargram Govt. Medical College & Hospital"),
  hospital("8415", "Kaliyaganj State General Hospital"),
  hospital("1951", "Kurseong SDH"),
  hospital("2350", "Lady Dufferin Victoria Hospital Medical College,Kolkata"),
  hospital("9048", "M.R Bangur DH & SSH"),
  hospital("1598", "Maharaja Jitendra Narayan Medical College & Hospital"),
  hospital("3493", "Malda Medical College & Hospital"),
  hospital("2246", "Medical College and Hospital, Kolkata"),
  hospital("1666", "Midnapur Medical College & Hospital"),
  hospital("3717", "Murshidabad Medical College & Hospital"),
  hospital("2249", "N.R.S Medical College & Hospital"),
  hospital("1668", "Nadia DISTRICT HOSPITAL(SADHAR)"),
  hospital("2013", "North Bengal Medical College and Hospital"),
  hospital("20445", "Prafulla Chandra Sen Government Medical College & Hospital, Arambag"),
  hospital("1787", "Purulia Govt. Medical College & Hospital/ Deben Mahato (Sadar) Hospital"),
  hospital("2248", "R.G Kar Medical College & Hospital"),
  hospital("8412", "Raiganj Government Medical College & Hospital"),
  hospital("1788", "Rampurhat Govt. Medical College & Hospital"),
  hospital("2339", "Regional Institute of Opthalmology (RIO)"),
  hospital("2250", "S.S.K.M Hospital & IPGME&R", "SSKM & IPGME&R"),
  hospital("1124", "SALT LAKE SUB DIVISIONAL HOSPITAL"),
  hospital("1284", "Sarat Chandra Chattopadhyay Govt. Medical College & Hospital, Uluberia"),
  hospital("2335", "School of Tropical Medicine"),
  hospital("1287", "South Howrah SGH"),
  hospital("8843", "Suri DH & SSH"),
  hospital("1381", "Tamralipto Govt. Medical College & Hospital"),
  hospital("1671", "TEHATTA SDH"),
  hospital("1327", "Vidyasagar State General Hospital"),
];

export const HOSPITAL_NAMES: readonly string[] = WB_HOSPITALS.map((h) => h.name);

export const HOSPITAL_DISTRICTS = [
  ...new Set(WB_HOSPITALS.map((h) => h.district)),
].sort() as readonly string[];

export function getHospitalById(id: string): Hospital | undefined {
  return WB_HOSPITALS.find((h) => h.id === id);
}

export function getHospitalByName(name: string): Hospital | undefined {
  return WB_HOSPITALS.find(
    (h) =>
      h.name === name ||
      h.short_name === name ||
      h.name.toLowerCase() === name.toLowerCase(),
  );
}

export function getHospitalsByDistrict(district: string): Hospital[] {
  return WB_HOSPITALS.filter((h) => h.district === district);
}
