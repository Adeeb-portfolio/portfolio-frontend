function normalizeConfiguredUrl(rawValue: string | undefined, fallback: string): string {
  const candidate = (rawValue || fallback).trim().replace(/\/$/, "");
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return fallback;
    }
    return candidate;
  } catch {
    return fallback;
  }
}

export function validateFrontendEnv(): {
  valid: boolean;
  missing: string[];
} {
  const missing: string[] = [];
  if (process.env.NODE_ENV === "production") {
    if (!process.env.NEXT_PUBLIC_SITE_URL?.trim()) {
      missing.push("NEXT_PUBLIC_SITE_URL");
    }
    if (!process.env.NEXT_PUBLIC_API_URL?.trim()) {
      missing.push("NEXT_PUBLIC_API_URL");
    }
  }
  return { valid: missing.length === 0, missing };
}

export const SITE_CONFIG = {
  name: "Mohammad Adeeb",
  designation: "Full Stack Developer | Data Science & AI/ML Enthusiast",
  location: "Nanded, Maharashtra, India",
  experience: "Software Developer Trainee at SoftGrid Info Pvt. Ltd., Pune (May 2026 – Present)",
  education: "Bachelor of Computer Applications (BCA), Swami Ramanand Teerth Marathwada University, Nanded (2023–2026)",
  tagline: "Architectural Precision Meets Digital Intelligence.",
  siteUrl: normalizeConfiguredUrl(
    process.env.NEXT_PUBLIC_SITE_URL,
    "http://localhost:3000"
  ),
  apiUrl: normalizeConfiguredUrl(
    process.env.NEXT_PUBLIC_API_URL,
    "http://localhost:5000/api/v1"
  ),
} as const;
