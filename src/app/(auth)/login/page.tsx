"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { BookOpenIcon, EyeIcon, EyeOffIcon } from "lucide-react";

import { useAppDispatch } from "@/store";
import { setCredentials } from "@/store/slices/authSlice";
import { AUTH_ACCESS_TOKEN_KEY, AUTH_REFRESH_TOKEN_KEY, AUTH_USER_KEY } from "@/lib/auth-constants";
import { setAuthCookie } from "@/lib/auth-cookie";
import { login } from "@/services/auth.service";
import type { LoginResponse, User } from "@/types/api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const loginSchema = z.object({
  email: z.string().min(1, "Email wajib diisi").email("Format email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function buildUserFromResponse(
  data: LoginResponse,
  email: string
): User {
  if (data.user && data.user.id) return data.user;
  return {
    id: "",
    name: data.user?.name ?? "",
    email: data.user?.email ?? email,
    phone: data.user?.phone,
    photo: data.user?.photo,
    role: data.user?.role,
  };
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data: LoginResponse, variables) => {
      console.log("FULL_RESPONSE:", data);
      const token = data?.token;
      if (!token) {
        toast.error("Login gagal: token tidak diterima.");
        return;
      }
      const user = buildUserFromResponse(data, variables.email);
      dispatch(
        setCredentials({
          accessToken: token,
          refreshToken: data.refreshToken,
          user,
        })
      );
      if (typeof window !== "undefined") {
        window.localStorage.setItem(AUTH_ACCESS_TOKEN_KEY, token);
        if (data.refreshToken) {
          window.localStorage.setItem(AUTH_REFRESH_TOKEN_KEY, data.refreshToken);
        }
        window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
        setAuthCookie(token);
      }
      toast.success("Login berhasil");

      const callbackUrl = searchParams.get("callbackUrl");
      const allowedCallback =
        callbackUrl &&
        callbackUrl.startsWith("/") &&
        !callbackUrl.startsWith("//");
      const path = user.role === "ADMIN"
        ? "/admin/dashboard"
        : allowedCallback
          ? callbackUrl
          : "/";
      router.replace(path);
    },
    onError: (error: Error & { response?: { data?: { message?: string } } }) => {
      const message =
        error.response?.data?.message ??
        error.message ??
        "Login gagal. Periksa email dan password.";
      toast.error(message);
    },
  });

  function onSubmit(values: LoginFormValues) {
    mutation.mutate(values);
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <Card className="w-full max-w-[400px] border-0 shadow-none bg-transparent">
        <CardHeader className="gap-5 px-0 pt-0">
          <div className="flex items-center gap-[11.786px]">
            <div className="flex size-[33px] items-center justify-center overflow-hidden rounded-md bg-primary text-primary-foreground">
              <BookOpenIcon className="size-5" aria-hidden />
            </div>
            <span className="text-[25px] font-bold leading-[33px] tracking-[-0.5px] text-foreground">
              Booky
            </span>
          </div>
          <div className="space-y-1">
            <CardTitle className="text-[28px] font-bold leading-[38px] tracking-[-0.56px] text-foreground">
              Login
            </CardTitle>
            <CardDescription className="text-base font-semibold leading-[30px] tracking-[-0.32px] text-muted-foreground">
              Sign in to manage your library account.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <div className="space-y-2">
              <Label
                htmlFor="login-email"
                className="text-sm font-bold leading-7 tracking-[-0.28px] text-foreground"
              >
                Email
              </Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="johndoe@email.com"
                aria-invalid={!!form.formState.errors.email}
                className="h-12 rounded-xl border-border px-4 py-2 text-base font-semibold tracking-[-0.32px] placeholder:text-muted-foreground aria-invalid:border-[#ee1d52] aria-invalid:ring-3 aria-invalid:ring-[#ee1d52]/20"
                {...form.register("email")}
              />
              {form.formState.errors.email && (
                <p
                  role="alert"
                  className="text-sm font-medium leading-7 tracking-[-0.42px] text-[#ee1d52]"
                >
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="login-password"
                className="text-sm font-bold leading-7 tracking-[-0.28px] text-foreground"
              >
                Password
              </Label>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  aria-invalid={!!form.formState.errors.password}
                  className="h-12 rounded-xl border-border px-4 py-2 pr-12 text-base font-semibold tracking-[-0.32px] placeholder:text-muted-foreground aria-invalid:border-[#ee1d52] aria-invalid:ring-3 aria-invalid:ring-[#ee1d52]/20"
                  {...form.register("password")}
                />
                <button
                  type="button"
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? (
                    <EyeOffIcon className="size-5" />
                  ) : (
                    <EyeIcon className="size-5" />
                  )}
                </button>
              </div>
              {form.formState.errors.password && (
                <p
                  role="alert"
                  className="text-sm font-medium leading-7 tracking-[-0.42px] text-[#ee1d52]"
                >
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="h-12 w-full rounded-full text-base font-bold leading-[30px] tracking-[-0.32px]"
            >
              {mutation.isPending ? "Memproses..." : "Login"}
            </Button>
            <p className="flex items-center justify-center gap-1 text-center text-base font-semibold leading-[30px] tracking-[-0.32px] text-foreground">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="font-bold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                Register
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
