export async function triggerPortfolioRevalidation(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    await fetch("/api/revalidate", { method: "POST" });
  } catch {
    // Non-blocking: public cache expires automatically via revalidate window
  }
}
