/** JSON payload encoded in OPD token QR codes. */
export function buildTokenQrPayload(patientId: string, tokenNumber: string): string {
  return JSON.stringify({
    patient_id: patientId,
    token: tokenNumber,
  });
}
