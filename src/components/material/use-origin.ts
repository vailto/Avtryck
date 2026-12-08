"use client";

import { useSyncExternalStore } from "react";

/** Webbplatsens adress i webbläsaren, för QR-koder och delningslänkar. */
export function useOrigin(): string {
  return useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  );
}
