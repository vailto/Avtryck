"use client";

import { Lock } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { inputClass } from "./fields";

export function LoginForm() {
  const params = useSearchParams();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const next = params.get("next");
  const target = next && next.startsWith("/intervju") && !next.startsWith("//") ? next : "/intervju";

  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <form
        className="flex w-full max-w-sm flex-col gap-5 rounded-lg border border-line bg-surface p-6 shadow-soft sm:p-8"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError(null);
          try {
            const res = await fetch("/intervju/api/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ password }) });
            if (res.ok) {
              window.location.assign(target);
              return;
            }
            const body = (await res.json().catch(() => null)) as { error?: string } | null;
            setError(body?.error ?? "Kunde inte logga in.");
          } catch {
            setError("Ingen anslutning. Försök igen.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <Logo />
        <div className="flex flex-col gap-1">
          <h1 className="text-xl">Företagsintervjuer</h1>
          <p className="text-sm text-ink-muted">Internt verktyg för kundvalidering. Ange lösenordet för att fortsätta.</p>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">Lösenord</span>
          <input type="password" autoComplete="current-password" autoFocus className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        {error && (
          <p className="text-sm text-critical" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="h-12" disabled={busy || !password}>
          <Lock aria-hidden />
          {busy ? "Loggar in…" : "Logga in"}
        </Button>
      </form>
    </div>
  );
}
