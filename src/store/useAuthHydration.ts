"use client";

import { useEffect, useState } from "react";
import { useAppDispatch } from "@/store";
import { setCredentials } from "@/store/slices/authSlice";
import type { User } from "@/types/api";
import {
  AUTH_ACCESS_TOKEN_KEY,
  AUTH_REFRESH_TOKEN_KEY,
  AUTH_USER_KEY,
} from "@/lib/auth-constants";

function parseStoredUser(raw: string | null): User | null {
  if (!raw || typeof raw !== "string") return null;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (
      parsed &&
      typeof parsed === "object" &&
      "name" in parsed &&
      "email" in parsed &&
      typeof (parsed as User).name === "string" &&
      typeof (parsed as User).email === "string"
    ) {
      return parsed as User;
    }
  } catch {
    // ignore invalid JSON
  }
  return null;
}

/**
 * Restores auth state from localStorage on first client run.
 * Call once at app root (e.g. inside Providers). Children should only render
 * after hydration is done so guards see the correct isAuthenticated.
 */
export function useAuthHydration() {
  const dispatch = useAppDispatch();
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const accessToken = window.localStorage.getItem(AUTH_ACCESS_TOKEN_KEY);
    if (!accessToken) {
      setHasHydrated(true);
      return;
    }

    const user = parseStoredUser(window.localStorage.getItem(AUTH_USER_KEY));
    if (!user) {
      setHasHydrated(true);
      return;
    }

    const refreshToken = window.localStorage.getItem(AUTH_REFRESH_TOKEN_KEY) ?? undefined;
    dispatch(
      setCredentials({
        accessToken,
        refreshToken,
        user,
      })
    );
    setHasHydrated(true);
  }, [dispatch]);

  return hasHydrated;
}
