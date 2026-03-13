import { api } from "@/lib/axios";
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  User,
} from "@/types/api";

const AUTH_BASE = "/api/auth";

/**
 * Login with email and password.
 * Backend may return { success, data: { token, user } }; we unwrap to { token, user }.
 */
export async function login(
  payload: LoginRequest
): Promise<LoginResponse> {
  const { data: raw } = await api.post<LoginResponse | { success?: boolean; data?: LoginResponse }>(
    `${AUTH_BASE}/login`,
    payload
  );
  const data =
    raw &&
    typeof raw === "object" &&
    "data" in raw &&
    raw.data != null &&
    typeof raw.data === "object"
      ? (raw as { data: LoginResponse }).data
      : (raw as LoginResponse);
  return data;
}

/**
 * Register a new user.
 * @returns LoginResponse on success (backend may return tokens after register)
 * or User if backend only returns user without tokens
 */
export async function register(
  payload: RegisterRequest
): Promise<LoginResponse | User> {
  const { data } = await api.post<LoginResponse | User>(
    `${AUTH_BASE}/register`,
    payload
  );
  return data;
}
