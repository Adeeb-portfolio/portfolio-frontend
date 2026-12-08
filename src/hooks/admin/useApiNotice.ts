"use client";

import { useCallback, useState } from "react";

export interface ApiNoticeState {
  tone: "info" | "success" | "error";
  message: string;
}

export function useApiNotice() {
  const [notice, setNotice] = useState<ApiNoticeState | null>(null);

  const showNotice = useCallback(
    (message: string, tone: ApiNoticeState["tone"] = "success") => {
      setNotice({ tone, message });
    },
    []
  );

  const clearNotice = useCallback(() => {
    setNotice(null);
  }, []);

  return { notice, showNotice, clearNotice };
}
