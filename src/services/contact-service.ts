import { apiFetch, ApiClientError } from "@/services/api-client";
import type {
  ContactSubmissionPayload,
  ContactSubmissionResult,
} from "@/types/portfolio";

export interface ExtendedContactPayload extends ContactSubmissionPayload {
  website?: string;
}

/**
 * Submits visitor inquiry directly to POST /api/v1/public/contact.
 */
export async function submitContactMessage(
  payload: ExtendedContactPayload
): Promise<ContactSubmissionResult & { fieldErrors?: Array<{ field?: string; message: string }> }> {
  try {
    const response = await apiFetch<{ id: string; receivedAt: string }>(
      "/public/contact",
      {
        method: "POST",
        requiresCsrf: false,
        body: JSON.stringify({
          senderName: payload.name,
          email: payload.email,
          subject: payload.subject,
          message: payload.message,
          website: payload.website || "",
        }),
      }
    );

    return {
      submitted: true,
      status: "success",
      message: response.message || "Thank you. Your message has been received.",
    };
  } catch (error) {
    if (error instanceof ApiClientError) {
      return {
        submitted: false,
        status: error.status === 503 ? "backend_unavailable" : "error",
        message: error.message,
        fieldErrors: error.errors,
      };
    }

    return {
      submitted: false,
      status: "backend_unavailable",
      message:
        "Unable to reach the messaging service right now. Please try again shortly or use the direct email link.",
    };
  }
}
