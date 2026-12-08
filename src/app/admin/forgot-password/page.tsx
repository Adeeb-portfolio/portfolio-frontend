"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { forgotAdminPassword } from "@/services/admin/auth-service";
import { ApiClientError } from "@/services/api-client";
import { adminForgotPasswordSchema } from "@/validators/admin";
import type { z } from "zod";

type ForgotValues = z.infer<typeof adminForgotPasswordSchema>;

export default function AdminForgotPasswordPage() {
  const [statusState, setStatusState] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(adminForgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotValues) => {
    setStatusState(null);
    try {
      const message = await forgotAdminPassword(values.email);
      setStatusState({ type: "success", message });
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Unable to send password reset request.";
      setStatusState({ type: "error", message });
    }
  };

  return (
    <div className="architectural-grid min-h-screen flex flex-col">
      <header className="flex h-16 items-center justify-between border-b border-border bg-surface/90 px-6 backdrop-blur-md">
        <Link
          href="/admin/login"
          className="font-mono text-xs uppercase tracking-wider text-foreground-secondary hover:text-foreground"
        >
          ← Back to Sign In
        </Link>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-3 text-center">
            <div className="flex justify-center">
              <Badge variant="champagne">Account Recovery</Badge>
            </div>
            <h1 className="editorial-heading text-4xl font-semibold text-foreground">
              Reset Password
            </h1>
            <p className="text-sm text-foreground-secondary">
              Enter your administrator email to receive a single-use password reset link.
            </p>
          </div>

          <Card elevated className="p-6 sm:p-8 space-y-5">
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <Input
                id="forgot-email"
                type="email"
                label="Administrator Email"
                placeholder="admin@domain.com"
                error={errors.email?.message}
                {...register("email")}
              />

              {statusState ? (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 rounded-sm border p-3.5 text-xs text-foreground ${
                    statusState.type === "success"
                      ? "border-success/40 bg-success/10"
                      : "border-danger/40 bg-danger/10"
                  }`}
                >
                  {statusState.type === "success" ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-success"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertCircle
                      className="mt-0.5 h-4 w-4 shrink-0 text-danger"
                      aria-hidden="true"
                    />
                  )}
                  <p className="leading-relaxed">{statusState.message}</p>
                </div>
              ) : null}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={isSubmitting}
                className="w-full"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? "Sending Link..." : "Send Reset Link"}</span>
              </Button>
            </form>
          </Card>
        </div>
      </main>
    </div>
  );
}
