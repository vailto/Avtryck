"use client";

import { useState } from "react";
import type { Result } from "@/data/store";
import { cn } from "@/lib/cn";

/** Visar utfallet av en åtgärd i demon: bekräftelse eller felmeddelande. */
export function useAction() {
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const handle = (res: Result, okText: string) => setMessage(res.ok ? { ok: true, text: okText } : { ok: false, text: res.message });
  const node = message && (
    <p role="status" className={cn("text-sm", message.ok ? "text-forest-700" : "text-critical")}>
      {message.text}
    </p>
  );
  return { handle, node };
}
