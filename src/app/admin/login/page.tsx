"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Eye, EyeOff, Lock } from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { useAdminAuth } from "@/components/admin/auth/AdminAuthProvider";
import { loginAdmin } from "@/services/admin/auth-service";
import { ApiClientError } from "@/services/api-client";
import { adminLoginSchema } from "@/validators/admin";
import type { z } from "zod";

type LoginFormValues = z.infer<typeof adminLoginSchema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const { refreshSession } = useAdminAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      await loginAdmin({
        email: values.email,
        password: values.password,
      });
      const verifiedAdmin = await refreshSession();
      if (!verifiedAdmin) {
        setServerError(
          "Sign-in succeeded, but the browser did not retain or send the session cookie. Allow cookies for this site (or disable third-party cookie blocking) and try again."
        );
        return;
      }
      router.replace("/admin/dashboard");
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.errors?.length) {
          error.errors.forEach((item) => {
            if (item.field === "email" || item.field === "password") {
              setError(item.field, { message: item.message });
            }
          });
        }
        setServerError(error.message);
      } else {
        setServerError("Unable to sign in. Please try again.");
      }
    }
  };

  return (
    <div className="architectural-grid min-h-screen flex flex-col">
      <header className="flex h-16 items-center justify-between border-b border-border bg-surface/90 px-6 backdrop-blur-md">
        <Link
          href="/"
          className="font-mono text-xs uppercase tracking-wider text-foreground-secondary hover:text-foreground"
        >
          ← Return to Portfolio
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-3 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-sm border border-champagne bg-navy-deep font-heading text-xl font-semibold text-champagne">
              MA
            </div>
            <div className="flex justify-center">
              <Badge variant="champagne">Portfolio CMS</Badge>
            </div>
            <h1 className="editorial-heading text-4xl font-semibold text-foreground">
              Administrator Sign In
            </h1>
            <p className="text-sm text-foreground-secondary">
              Authenticate with your Portfolio CMS administrator account.
            </p>
          </div>

          <Card elevated className="p-6 sm:p-8 space-y-6">
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="space-y-4"
            >
              <Input
                id="admin-email"
                type="email"
                label="Email Address"
                placeholder="admin@domain.com"
                autoComplete="email"
                error={errors.email?.message}
                {...register("email")}
              />

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-password"
                    className="block font-mono text-xs uppercase tracking-wider text-foreground-secondary"
                  >
                    Password
                  </label>
                  <Link
                    href="/admin/forgot-password"
                    className="font-mono text-[11px] uppercase tracking-wider text-navy dark:text-champagne hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter administrator password"
                    autoComplete="current-password"
                    className="w-full rounded-sm border border-border bg-surface-elevated px-3.5 py-2.5 pr-10 text-sm text-foreground placeholder:text-foreground-muted focus:border-champagne focus:outline-none focus:ring-1 focus:ring-champagne"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground-muted hover:text-foreground cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {errors.password ? (
                  <p className="text-xs text-danger">
                    {errors.password.message}
                  </p>
                ) : null}
              </div>

              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-foreground-secondary">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded-sm border-border accent-navy"
                  {...register("rememberMe")}
                />
                <span>Keep session cookie until expiry</span>
              </label>

              {serverError ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-sm border border-danger/40 bg-danger/10 p-3.5 text-xs text-foreground"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                    aria-hidden="true"
                  />
                  <p className="leading-relaxed">{serverError}</p>
                </div>
              ) : null}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
                className="w-full"
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? "Signing In..." : "Sign In"}</span>
              </Button>
            </form>
          </Card>
        </div>
      </main>
    </div>
  );
}
