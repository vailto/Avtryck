"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/**
 * Visar sitt innehåll överallt utom i den interna intervjudelen (/intervju),
 * som har en egen enkel ram och inte ska visa demons meny, sidfot eller guide.
 */
export function PublicOnly({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/intervju" || pathname?.startsWith("/intervju/")) return null;
  return <>{children}</>;
}
