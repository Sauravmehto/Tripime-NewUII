/**
 * Admin session helpers.
 *
 * The session itself is an HttpOnly cookie the browser sends automatically; JavaScript never sees
 * it. All we hold here is the CSRF token, in memory only, which the API requires on every write.
 * After a page reload it is re-read from `GET /api/admin/session` (see `loadAdminSession`).
 */
import { apiClient } from "@/lib/api/client";
import type { AdminSessionResponse, AdminSessionUser } from "@/types";

const LEGACY_TOKEN_KEY = "tripime_admin_token";

let csrfToken: string | null = null;
let adminUser: AdminSessionUser | null = null;

/** Remove the bearer token older versions kept in localStorage. */
export function purgeLegacyAdminToken(): void {
  try {
    window.localStorage.removeItem(LEGACY_TOKEN_KEY);
  } catch {
    /* storage unavailable */
  }
}

export function getAdminCsrf(): string | null {
  return csrfToken;
}

export function setAdminCsrf(token: string | null): void {
  csrfToken = token;
}

export function getAdminUser(): AdminSessionUser | null {
  return adminUser;
}

export function setAdminUser(user: AdminSessionUser | null): void {
  adminUser = user;
}

export function clearAdminSession(): void {
  csrfToken = null;
  adminUser = null;
  if (typeof window !== "undefined") purgeLegacyAdminToken();
}

/** Asks the server whether the cookie is a valid admin session; remembers its CSRF token. */
export async function loadAdminSession(): Promise<AdminSessionResponse> {
  try {
    const { data } = await apiClient.get<AdminSessionResponse>("/api/admin/session");
    csrfToken = data.authenticated ? data.csrfToken : null;
    adminUser = data.authenticated ? data.user : null;
    return data;
  } catch {
    csrfToken = null;
    adminUser = null;
    return {
      authenticated: false,
      csrfToken: null,
      expiresAt: null,
      user: null,
    };
  }
}

export function canAccessAdminPage(permission: string): boolean {
  const user = adminUser;
  if (!user) return false;
  if (user.isSuperAdmin) return true;
  return user.permissions.includes(permission);
}
