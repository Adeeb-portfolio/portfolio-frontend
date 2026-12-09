import { SITE_CONFIG } from "@/config/site";

export interface PublicFetchResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export async function fetchPublicEndpoint<T>(
  path: string,
  options: { revalidateSeconds?: number; timeoutMs?: number } = {}
): Promise<PublicFetchResult<T>> {
  const { revalidateSeconds = 30, timeoutMs = 8000 } = options;
  const proxyTarget = process.env.API_PROXY_TARGET?.trim();
  const baseUrl = proxyTarget
    ? `${proxyTarget.replace(/\/$/, "").replace(/\/api\/v1$/i, "")}/api/v1`
    : SITE_CONFIG.apiUrl.replace(/\/$/, "");
  const normalized = path.startsWith("/") ? path : `/${path}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${baseUrl}${normalized}`, {
      method: "GET",
      signal: controller.signal,
      next: {
        revalidate: revalidateSeconds,
        tags: ["portfolio"],
      },
    });

    const json = await res.json().catch(() => null);
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        data: null,
        message: json?.message || `HTTP ${res.status}`,
      };
    }

    return {
      ok: true,
      status: res.status,
      data: (json?.data ?? null) as T | null,
      message: json?.message,
    };
  } catch {
    return {
      ok: false,
      status: 503,
      data: null,
      message: "Backend API is unreachable.",
    };
  } finally {
    clearTimeout(timer);
  }
}
