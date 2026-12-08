"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Send } from "lucide-react";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  contactFormSchema,
  type ContactFormValues,
} from "@/lib/validations/contact";
import { submitContactMessage } from "@/services/contact-service";
import type { ContactSubmissionResult } from "@/types/portfolio";

export function ContactForm() {
  const [submissionResult, setSubmissionResult] = useState<
    (ContactSubmissionResult & {
      fieldErrors?: Array<{ field?: string; message: string }>;
    }) | null
  >(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      subject: "",
      message: "",
      website: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setSubmissionResult(null);
    const result = await submitContactMessage(values);

    if (result.fieldErrors?.length) {
      for (const issue of result.fieldErrors) {
        const fieldName =
          issue.field === "senderName" ? "name" : issue.field;
        if (
          fieldName === "name" ||
          fieldName === "email" ||
          fieldName === "subject" ||
          fieldName === "message"
        ) {
          setError(fieldName, { type: "server", message: issue.message });
        }
      }
    }

    setSubmissionResult(result);

    if (result.submitted) {
      reset();
    }
  };

  return (
    <Card elevated className="p-6 sm:p-8">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5"
      >
        <div className="sr-only" aria-hidden="true">
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...register("website")}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            id="contact-name"
            label="Name"
            placeholder="Your full name"
            autoComplete="name"
            error={errors.name?.message}
            {...register("name")}
          />

          <Input
            id="contact-email"
            type="email"
            label="Email"
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email?.message}
            {...register("email")}
          />
        </div>

        <Input
          id="contact-subject"
          label="Subject"
          placeholder="Project inquiry, collaboration, or engineering role"
          error={errors.subject?.message}
          {...register("subject")}
        />

        <Textarea
          id="contact-message"
          label="Message"
          rows={6}
          placeholder="Share context about your project, timeline, or question..."
          error={errors.message?.message}
          {...register("message")}
        />

        {submissionResult ? (
          <div
            role="status"
            aria-live="polite"
            className={
              submissionResult.status === "success"
                ? "flex items-start gap-3 rounded-sm border border-success/40 bg-success/10 p-4 text-sm text-foreground"
                : "flex items-start gap-3 rounded-sm border border-warning/50 bg-warning/10 p-4 text-sm text-foreground"
            }
          >
            {submissionResult.status === "success" ? (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-success"
                aria-hidden="true"
              />
            ) : (
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-warning"
                aria-hidden="true"
              />
            )}
            <p className="leading-relaxed">{submissionResult.message}</p>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p className="font-mono text-[11px] uppercase tracking-wider text-foreground-muted">
            Direct delivery to portfolio inbox · Protected against spam
          </p>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isSubmitting}
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? "Sending..." : "Send Message"}</span>
          </Button>
        </div>
      </form>
    </Card>
  );
}
