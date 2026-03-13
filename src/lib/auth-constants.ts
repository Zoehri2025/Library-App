/**
 * LocalStorage keys for auth persistence.
 * Used by login, logout, and useAuthHydration.
 */
export const AUTH_ACCESS_TOKEN_KEY = "accessToken";
export const AUTH_REFRESH_TOKEN_KEY = "refreshToken";
export const AUTH_USER_KEY = "authUser";

/** Cookie name for middleware auth check (must match lib/auth-cookie). */
export const AUTH_COOKIE_NAME = "auth-token";
