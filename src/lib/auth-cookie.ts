/**
 * Auth cookie helpers for middleware.
 * Cookie is set on login and cleared on logout so middleware can protect routes.
 */

import { AUTH_COOKIE_NAME } from "@/lib/auth-constants";

const COOKIE_MAX_AGE_DAYS = 7;

export function setAuthCookie(token: string): void {
  if (typeof document === "undefined") return;
  const maxAge = COOKIE_MAX_AGE_DAYS * 24 * 60 * 60;
  document.cookie = `${AUTH_COOKIE_NAME}=${encodeURIComponent(token)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

export function clearAuthCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${AUTH_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
}

export { AUTH_COOKIE_NAME };
