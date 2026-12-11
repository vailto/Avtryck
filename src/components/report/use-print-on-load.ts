"use client";

import { useEffect } from "react";

/** Öppnar utskriftsdialogen (Spara som PDF) när sidan öppnas med `?pdf=1`, t.ex. från För företag. */
export function usePrintOnLoad() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("pdf") !== "1") return;
    // Vänta tills typsnitt och bilder har laddats, så att PDF:en blir komplett.
    const t = window.setTimeout(() => {
      void document.fonts.ready.then(() => window.print());
    }, 600);
    return () => window.clearTimeout(t);
  }, []);
}
