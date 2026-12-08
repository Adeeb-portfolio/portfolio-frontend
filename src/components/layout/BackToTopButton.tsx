"use client";

import { ArrowUp } from "lucide-react";

export function BackToTopButton() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Back to top"
      className="inline-flex items-center gap-2 rounded-sm border border-border bg-surface px-3.5 py-2 font-mono text-xs uppercase tracking-widest text-foreground-secondary transition-colors hover:border-champagne hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne cursor-pointer"
    >
      <span>Back to Top</span>
      <ArrowUp className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
    </button>
  );
}
