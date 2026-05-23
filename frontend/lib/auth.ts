import { authConfig, tokenUrl } from "./auth-config";

export interface AuthUser {
  sub: string;
  name?: string;
  preferred_username?: string;
  email?: string;
  given_name?: string;
  family_name?: string;
  realm_access?: { roles: string[] };
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  expires_at: number;
}

const TOKENS_KEY = "su_Swasthya_tokens";

function decodeJwt(token: string): AuthUser {
  const payload = token.split(".")[1];
  const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
  return JSON.parse(json) as AuthUser;
}

export function parseUser(token: string): AuthUser {
  return decodeJwt(token);
}

export function getRoles(user: AuthUser): string[] {
  return user.realm_access?.roles?.filter((r) => !r.startsWith("default-roles")) ?? [];
}

export function getDisplayName(user: AuthUser): string {
  if (user.name) return user.name;
  if (user.given_name) return `${user.given_name} ${user.family_name ?? ""}`.trim();
  return user.preferred_username ?? user.email ?? "User";
}

export function getPrimaryRole(roles: string[]): string {
  const priority = [
    "super_admin",
    "hospital_admin",
    "doctor",
    "nurse",
    "receptionist",
    "lab_tech",
    "front_desk_registrar",
  ];
  for (const role of priority) {
    if (roles.includes(role)) return role;
  }
  return roles[0] ?? "staff";
}

export function formatRole(role: string): string {
  return role.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function getStoredTokens(): AuthTokens | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(TOKENS_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthTokens;
  } catch {
    return null;
  }
}

export function storeTokens(tokens: AuthTokens): void {
  localStorage.setItem(TOKENS_KEY, JSON.stringify(tokens));
  localStorage.setItem("api_token", tokens.access_token);
}

export function clearTokens(): void {
  localStorage.removeItem(TOKENS_KEY);
  localStorage.removeItem("api_token");
}

export function getAccessToken(): string | null {
  const tokens = getStoredTokens();
  if (!tokens) return null;
  if (Date.now() >= tokens.expires_at - 30_000) return null;
  return tokens.access_token;
}

function tokensFromResponse(data: {
  access_token: string;
  refresh_token: string;
  expires_in: number;
}): AuthTokens {
  return {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + data.expires_in * 1000,
  };
}

async function tokenRequest(body: Record<string, string>): Promise<AuthTokens> {
  const res = await fetch(tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: authConfig.clientId,
      ...body,
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const message =
      (err as { error_description?: string }).error_description ??
      (err as { error?: string }).error ??
      "Authentication failed";
    throw new Error(message);
  }

  const data = await res.json();
  return tokensFromResponse(data);
}

export async function loginWithPassword(username: string, password: string): Promise<AuthUser> {
  const tokens = await tokenRequest({
    grant_type: "password",
    username,
    password,
    scope: "openid profile email",
  });
  storeTokens(tokens);
  return parseUser(tokens.access_token);
}

export async function refreshAccessToken(): Promise<AuthTokens | null> {
  const stored = getStoredTokens();
  if (!stored?.refresh_token) return null;

  try {
    const tokens = await tokenRequest({
      grant_type: "refresh_token",
      refresh_token: stored.refresh_token,
    });
    storeTokens(tokens);
    return tokens;
  } catch {
    clearTokens();
    return null;
  }
}

export async function ensureValidToken(): Promise<string | null> {
  const token = getAccessToken();
  if (token) return token;

  const refreshed = await refreshAccessToken();
  return refreshed?.access_token ?? null;
}

export function logout(): void {
  clearTokens();
}
