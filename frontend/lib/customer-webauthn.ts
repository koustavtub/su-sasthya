/** WebAuthn / passkey helpers (client-side demo; production needs server challenges). */

const CREDENTIALS_KEY = "su_swasthya_webauthn_credentials";

export interface StoredPasskey {
  credentialId: string;
  customerId: string;
  phone: string;
  created_at: string;
}

function getRpId(): string {
  if (typeof window === "undefined") return "localhost";
  return window.location.hostname;
}

function getCredentials(): StoredPasskey[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(CREDENTIALS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as StoredPasskey[];
  } catch {
    return [];
  }
}

function saveCredentials(creds: StoredPasskey[]): void {
  localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(creds));
}

function bufferToBase64url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64urlToBuffer(base64url: string): ArrayBuffer {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

function randomChallenge(): ArrayBuffer {
  const buffer = new ArrayBuffer(32);
  crypto.getRandomValues(new Uint8Array(buffer));
  return buffer;
}

export function isWebAuthnSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    window.PublicKeyCredential !== undefined &&
    typeof window.PublicKeyCredential === "function"
  );
}

export function getPasskeysForPhone(phone: string): StoredPasskey[] {
  const normalized = phone.replace(/\D/g, "");
  return getCredentials().filter((c) => c.phone === normalized);
}

export function hasPasskeyForPhone(phone: string): boolean {
  return getPasskeysForPhone(phone).length > 0;
}

export async function registerPasskey(
  customerId: string,
  phone: string,
  displayName: string,
): Promise<void> {
  if (!isWebAuthnSupported()) {
    throw new Error("Passkeys are not supported on this device or browser.");
  }

  const userIdBytes = new TextEncoder().encode(customerId);
  const userIdBuffer = userIdBytes.buffer.slice(
    userIdBytes.byteOffset,
    userIdBytes.byteOffset + userIdBytes.byteLength,
  );
  const credential = (await navigator.credentials.create({
    publicKey: {
      challenge: randomChallenge(),
      rp: {
        name: "Su Swasthya Citizen Portal",
        id: getRpId(),
      },
      user: {
        id: userIdBuffer,
        name: phone.replace(/\D/g, ""),
        displayName,
      },
      pubKeyCredParams: [
        { type: "public-key", alg: -7 },
        { type: "public-key", alg: -257 },
      ],
      authenticatorSelection: {
        residentKey: "preferred",
        userVerification: "preferred",
      },
      timeout: 60_000,
      attestation: "none",
    },
  })) as PublicKeyCredential | null;

  if (!credential) {
    throw new Error("Passkey registration was cancelled.");
  }

  const credId = bufferToBase64url(credential.rawId);
  const all = getCredentials().filter((c) => c.credentialId !== credId);
  all.push({
    credentialId: credId,
    customerId,
    phone: phone.replace(/\D/g, ""),
    created_at: new Date().toISOString(),
  });
  saveCredentials(all);
}

export async function authenticateWithPasskey(): Promise<StoredPasskey | null> {
  if (!isWebAuthnSupported()) {
    throw new Error("Passkeys are not supported on this device or browser.");
  }

  const stored = getCredentials();
  if (stored.length === 0) {
    throw new Error("No passkey registered. Sign in with password or OTP first.");
  }

  const allowCredentials = stored.map((c) => ({
    type: "public-key" as const,
    id: base64urlToBuffer(c.credentialId),
  }));

  const assertion = (await navigator.credentials.get({
    publicKey: {
      challenge: randomChallenge(),
      rpId: getRpId(),
      allowCredentials,
      userVerification: "preferred",
      timeout: 60_000,
    },
  })) as PublicKeyCredential | null;

  if (!assertion) {
    throw new Error("Passkey sign-in was cancelled.");
  }

  const credId = bufferToBase64url(assertion.rawId);
  return stored.find((c) => c.credentialId === credId) ?? null;
}
