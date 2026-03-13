"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { BookOpenIcon, EyeIcon, EyeOffIcon } from "lucide-react";

import { register } from "@/services/auth.service";
import type { RegisterRequest } from "@/types/api";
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

const registerSchema = z
  .object({
    name: z.string().min(1, "Nama wajib diisi"),
    email: z.string().min(1, "Email wajib diisi").email("Format email tidak valid"),
    phone: z
      .string()
      .optional()
      .refine(
        (val) => !val || (val.length >= 8 && val.length <= 20),
        "Nomor handphone 8–20 karakter jika diisi"
      ),
    password: z.string().min(6, "Password minimal 6 karakter"),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Konfirmasi password harus sama dengan password",
    path: ["confirmPassword"],
  });

type RegisterFormValues = z.infer<typeof registerSchema>;

const inputClassName =
  "h-12 rounded-xl border-border px-4 py-2 text-base font-semibold tracking-[-0.32px] placeholder:text-muted-foreground aria-invalid:border-[#ee1d52] aria-invalid:ring-3 aria-invalid:ring-[#ee1d52]/20";
const labelClassName = "text-sm font-bold leading-7 tracking-[-0.28px] text-foreground";
const errorClassName =
  "text-sm font-medium leading-7 tracking-[-0.42px] text-[#ee1d52]";

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  const mutation = useMutation({
    mutationFn: (payload: RegisterRequest) => register(payload),
    onSuccess: () => {
      toast.success("Akun berhasil dibuat");
      router.replace("/login");
    },
    onError: (error: Error & { response?: { data?: { message?: string | string[] } } }) => {
      const raw = error.response?.data?.message;
      const message = Array.isArray(raw)
        ? raw.join(", ")
        : raw ?? error.message ?? "Registrasi gagal. Periksa data Anda.";
      toast.error(message);
    },
  });

  function onSubmit(values: RegisterFormValues) {
    mutation.mutate({
      name: values.name,
      email: values.email,
      phone: values.phone && values.phone.trim() !== "" ? values.phone.trim() : undefined,
      password: values.password,
    });
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-8">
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
              Register
            </CardTitle>
            <CardDescription className="text-base font-semibold leading-[30px] tracking-[-0.32px] text-muted-foreground">
              Create your account to start borrowing books.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <div className="space-y-2">
              <Label htmlFor="register-name" className={labelClassName}>
                Name
              </Label>
              <Input
                id="register-name"
                type="text"
                autoComplete="name"
                placeholder="John Doe"
                aria-invalid={!!form.formState.errors.name}
                className={inputClassName}
                {...form.register("name")}
              />
              {form.formState.errors.name && (
                <p role="alert" className={errorClassName}>
                  {form.formState.errors.name.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-email" className={labelClassName}>
                Email
              </Label>
              <Input
                id="register-email"
                type="email"
                autoComplete="email"
                placeholder="johndoe@email.com"
                aria-invalid={!!form.formState.errors.email}
                className={inputClassName}
                {...form.register("email")}
              />
              {form.formState.errors.email && (
                <p role="alert" className={errorClassName}>
                  {form.formState.errors.email.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-phone" className={labelClassName}>
                Nomor Handphone
              </Label>
              <Input
                id="register-phone"
                type="tel"
                autoComplete="tel"
                placeholder="081234567890"
                aria-invalid={!!form.formState.errors.phone}
                className={inputClassName}
                {...form.register("phone")}
              />
              {form.formState.errors.phone && (
                <p role="alert" className={errorClassName}>
                  {form.formState.errors.phone.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-password" className={labelClassName}>
                Password
              </Label>
              <div className="relative">
                <Input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  aria-invalid={!!form.formState.errors.password}
                  className={`${inputClassName} pr-12`}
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
                <p role="alert" className={errorClassName}>
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-confirm-password" className={labelClassName}>
                Confirm Password
              </Label>
              <div className="relative">
                <Input
                  id="register-confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  aria-invalid={!!form.formState.errors.confirmPassword}
                  className={`${inputClassName} pr-12`}
                  {...form.register("confirmPassword")}
                />
                <button
                  type="button"
                  aria-label={
                    showConfirmPassword ? "Sembunyikan konfirmasi password" : "Tampilkan konfirmasi password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                >
                  {showConfirmPassword ? (
                    <EyeOffIcon className="size-5" />
                  ) : (
                    <EyeIcon className="size-5" />
                  )}
                </button>
              </div>
              {form.formState.errors.confirmPassword && (
                <p role="alert" className={errorClassName}>
                  {form.formState.errors.confirmPassword.message}
                </p>
              )}
            </div>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="h-12 w-full rounded-full text-base font-bold leading-[30px] tracking-[-0.32px]"
            >
              {mutation.isPending ? "Memproses..." : "Submit"}
            </Button>
            <p className="flex items-center justify-center gap-1 text-center text-base font-semibold leading-[30px] tracking-[-0.32px] text-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-bold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
              >
                Log In
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
