"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, KeyRound } from "lucide-react";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Button, buttonStyles } from "@/components/ui/Button";
import { AdminLoadingState } from "@/components/admin/common/AdminLoadingState";
import { resetAdminPassword } from "@/services/admin/auth-service";
import { ApiClientError } from "@/services/api-client";
import { adminResetPasswordSchema } from "@/validators/admin";
import type { z } from "zod";

type ResetValues = z.infer<typeof adminResetPasswordSchema>;

function ResetPasswordFormInner() {
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams.get("token") || "";
  const [resultState, setResultState] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(adminResetPasswordSchema),
    defaultValues: {
      token: tokenFromUrl,
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: ResetValues) => {
    setResultState(null);
    try {
      const result = await resetAdminPassword(values);
      setResultState({ type: "success", message: result.message });
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : "Unable to reset password.";
      setResultState({ type: "error", message });
    }
  };

  return (
    <Card elevated className="p-6 sm:p-8 space-y-5">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <Input
          id="reset-token"
          label="Reset Token"
          placeholder="Paste single-use reset token"
          error={errors.token?.message}
          {...register("token")}
        />
        <Input
          id="reset-new-password"
          type="password"
          label="New Password"
          placeholder="Minimum 8 characters"
          error={errors.newPassword?.message}
          {...register("newPassword")}
        />
        <Input
          id="reset-confirm-password"
          type="password"
          label="Confirm Password"
          placeholder="Repeat new password"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />

        {resultState ? (
          <div
            role="status"
            className={`flex items-start gap-2.5 rounded-sm border p-3.5 text-xs text-foreground ${
              resultState.type === "success"
                ? "border-success/40 bg-success/10"
                : "border-danger/40 bg-danger/10"
            }`}
          >
            {resultState.type === "success" ? (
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
            <p className="leading-relaxed">{resultState.message}</p>
          </div>
        ) : null}

        {resultState?.type === "success" ? (
          <Link
            href="/admin/login"
            className={`${buttonStyles({ variant: "primary", size: "lg" })} w-full`}
          >
            Proceed to Sign In
          </Link>
        ) : (
          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
            className="w-full"
          >
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? "Resetting..." : "Set New Password"}</span>
          </Button>
        )}
      </form>
    </Card>
  );
}

export default function AdminResetPasswordPage() {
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
              Set New Password
            </h1>
          </div>

          <Suspense fallback={<AdminLoadingState label="Loading reset form..." />}>
            <ResetPasswordFormInner />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
