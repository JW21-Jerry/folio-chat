"use client";

import { useEffect } from "react";

export function VisitTracker() {
  useEffect(() => {
    try {
      const today = new Date().toISOString().slice(0, 10);
      const storageKey = `folio_visit_tracked_${today}`;
      if (window.sessionStorage.getItem(storageKey)) {
        return;
      }
      window.sessionStorage.setItem(storageKey, "1");
      void fetch("/api/stats/visit", { method: "POST" });
    } catch {
      // sessionStorage가 비활성화된 환경에서는 무시
    }
  }, []);

  return null;
}
