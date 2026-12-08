import { SITE_CONFIG } from "@/config/site";
import type { ApiResponse, PaginatedResponse } from "@/types";

export const ADMIN_UNAUTHORIZED_EVENT = "adeeb-admin-unauthorized";

export class ApiClientError extends Error {
  status: number;
  errors?: Array<{ field?: string; message: string }>;

  constructor(
    message: string,
    status: number,
    errors?: Array<{ field?: string; message: string }>
  ) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.errors = errors;
  }
}

export interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
  timeoutMs?: number;
  requiresCsrf?: boolean;
  _retriedCsrf?: boolean;
}

let csrfTokenInMemory: string | null = null;
let csrfInFlight: Promise<string> | null = null;

export function clearCsrfToken(): void {
  csrfTokenInMemory = null;
}

async function ensureCsrfToken(forceRefresh = false): Promise<string> {
  if (!forceRefresh && csrfTokenInMemory) {
    return csrfTokenInMemory;
  }

  if (csrfInFlight && !forceRefresh) {
    return csrfInFlight;
  }

  const baseUrl = SITE_CONFIG.apiUrl.replace(/\/$/, "");
  csrfInFlight = fetch(`${baseUrl}/auth/csrf-token`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
  })
    .then(async (res) => {
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.data?.csrfToken) {
        throw new ApiClientError(
          json?.message || "Failed to initialize CSRF security token.",
          res.status || 500
        );
      }
      csrfTokenInMemory = json.data.csrfToken as string;
      return csrfTokenInMemory;
    })
    .finally(() => {
      csrfInFlight = null;
    });

  return csrfInFlight;
}

function buildApiUrl(
  endpoint: string,
  params?: Record<string, string | number | boolean | undefined>
): string {
  const baseUrl = SITE_CONFIG.apiUrl.replace(/\/$/, "");
  const normalizedPath = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = new URL(`${baseUrl}${normalizedPath}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

const MUTATION_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export async function apiRequestRaw<TResponse>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<TResponse> {
  const {
    params,
    headers,
    timeoutMs = 15000,
    requiresCsrf,
    _retriedCsrf = false,
    method = "GET",
    body,
    signal,
    ...fetchOptions
  } = options;

  const upperMethod = method.toUpperCase();
  const isMutation = MUTATION_METHODS.has(upperMethod);
  const shouldAttachCsrf =
    requiresCsrf !== undefined
      ? requiresCsrf
      : isMutation &&
        (endpoint.startsWith("/admin") ||
          endpoint === "/auth/logout" ||
          endpoint === "/auth/invalidate-sessions");

  const finalHeaders = new Headers(headers);
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  if (!isFormData && !finalHeaders.has("Content-Type")) {
    finalHeaders.set("Content-Type", "application/json");
  }

  if (shouldAttachCsrf) {
    const token = await ensureCsrfToken(false);
    finalHeaders.set("X-CSRF-Token", token);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const onExternalAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId);
      throw new ApiClientError("Request cancelled.", 0);
    }
    signal.addEventListener("abort", onExternalAbort, { once: true });
  }

  try {
    const response = await fetch(buildApiUrl(endpoint, params), {
      method: upperMethod,
      credentials: "include",
      headers: finalHeaders,
      body,
      signal: controller.signal,
      cache: endpoint.startsWith("/admin") || endpoint.startsWith("/auth")
        ? "no-store"
        : fetchOptions.cache,
      ...fetchOptions,
    });

    const payload = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMessage =
        payload?.message || `Request failed with status ${response.status}`;

      // Refresh CSRF token once if expired/invalid and retry safely without infinite loops
      if (
        response.status === 403 &&
        shouldAttachCsrf &&
        !_retriedCsrf &&
        /csrf/i.test(errorMessage)
      ) {
        clearCsrfToken();
        await ensureCsrfToken(true);
        return apiRequestRaw<TResponse>(endpoint, {
          ...options,
          _retriedCsrf: true,
        });
      }

      if (
        response.status === 401 &&
        typeof window !== "undefined" &&
        endpoint.startsWith("/admin")
      ) {
        window.dispatchEvent(new Event(ADMIN_UNAUTHORIZED_EVENT));
      }

      throw new ApiClientError(errorMessage, response.status, payload?.errors);
    }

    return payload as TResponse;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiClientError(
        "Request timed out or was cancelled. Please check your connection.",
        408
      );
    }
    throw new ApiClientError(
      "Unable to reach the portfolio backend API. Please ensure the server is running.",
      503
    );
  } finally {
    clearTimeout(timeoutId);
    if (signal) {
      signal.removeEventListener("abort", onExternalAbort);
    }
  }
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<ApiResponse<T>> {
  return apiRequestRaw<ApiResponse<T>>(endpoint, options);
}

export async function apiFetchPaginated<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<PaginatedResponse<T>> {
  return apiRequestRaw<PaginatedResponse<T>>(endpoint, options);
}

export async function uploadWithProgress<T>(
  endpoint: string,
  formData: FormData,
  options: {
    method?: "POST" | "PUT";
    onProgress?: (percent: number) => void;
    signal?: AbortSignal;
    _retriedCsrf?: boolean;
  } = {}
): Promise<ApiResponse<T>> {
  const { method = "POST", onProgress, signal, _retriedCsrf = false } = options;
  const csrfToken = await ensureCsrfToken(false);
  const url = buildApiUrl(endpoint);

  const attemptUpload = (token: string) =>
    new Promise<ApiResponse<T>>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open(method, url, true);
      xhr.withCredentials = true;
      xhr.timeout = 60000;
      xhr.setRequestHeader("X-CSRF-Token", token);

      const onAbort = () => xhr.abort();
      if (signal) {
        if (signal.aborted) {
          reject(new ApiClientError("Upload cancelled.", 0));
          return;
        }
        signal.addEventListener("abort", onAbort, { once: true });
      }

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable && onProgress) {
          onProgress(Math.round((event.loaded / event.total) * 100));
        }
      };

      xhr.onload = () => {
        if (signal) signal.removeEventListener("abort", onAbort);
        let parsed: ApiResponse<T> | null = null;
        try {
          parsed = JSON.parse(xhr.responseText);
        } catch {
          parsed = null;
        }

        if (xhr.status >= 200 && xhr.status < 300 && parsed) {
          resolve(parsed);
          return;
        }

        const msg = parsed?.message || `Upload failed with status ${xhr.status}`;
        reject(new ApiClientError(msg, xhr.status));
      };

      xhr.onerror = () => {
        if (signal) signal.removeEventListener("abort", onAbort);
        reject(new ApiClientError("Network error while uploading file.", 503));
      };

      xhr.ontimeout = () => {
        if (signal) signal.removeEventListener("abort", onAbort);
        reject(new ApiClientError("Upload timed out.", 408));
      };

      xhr.onabort = () => {
        if (signal) signal.removeEventListener("abort", onAbort);
        reject(new ApiClientError("Upload cancelled.", 0));
      };

      xhr.send(formData);
    });

  try {
    return await attemptUpload(csrfToken);
  } catch (error) {
    if (
      error instanceof ApiClientError &&
      error.status === 403 &&
      !_retriedCsrf &&
      /csrf/i.test(error.message)
    ) {
      clearCsrfToken();
      await ensureCsrfToken(true);
      return uploadWithProgress<T>(endpoint, formData, {
        ...options,
        _retriedCsrf: true,
        onProgress,
        signal,
      });
    }
    if (
      error instanceof ApiClientError &&
      error.status === 401 &&
      typeof window !== "undefined"
    ) {
      window.dispatchEvent(new Event(ADMIN_UNAUTHORIZED_EVENT));
    }
    throw error;
  }
}
