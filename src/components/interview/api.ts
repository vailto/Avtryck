"use client";

import type { InterviewRecord } from "@/domain/interview/types";

export type StoredInterview = InterviewRecord & { revision: number };

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body?: unknown,
  ) {
    super(message);
  }
}

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, cache: "no-store", headers: { "content-type": "application/json", ...(init?.headers ?? {}) } });
  if (res.status === 401) {
    // Hel omladdning efter in-/utloggning, så att cookien gäller från början.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/intervju/logga-in?next=${encodeURIComponent(window.location.pathname)}`);
    throw new ApiError(401, "Inte inloggad");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, (body as { error?: string } | null)?.error ?? `Fel ${res.status}`, body);
  return body as T;
}

export const api = {
  list: () => call<{ interviews: StoredInterview[] }>("/intervju/api/interviews").then((r) => r.interviews),
  get: (id: string) => call<{ interview: StoredInterview }>(`/intervju/api/interviews/${id}`).then((r) => r.interview),
  create: (interviewer: string, opts: { form?: boolean; companyName?: string } = {}) =>
    call<{ interview: StoredInterview }>("/intervju/api/interviews", { method: "POST", body: JSON.stringify({ interviewer, ...opts }) }).then((r) => r.interview),
  save: (id: string, body: { answers: unknown; step: number; status: string; baseRevision: number }) =>
    call<{ interview: StoredInterview }>(`/intervju/api/interviews/${id}`, { method: "PUT", body: JSON.stringify(body) }).then((r) => r.interview),
  meta: (id: string, meta: { internalNotes?: string; followUp?: boolean }) =>
    call<{ interview: StoredInterview }>(`/intervju/api/interviews/${id}`, { method: "PATCH", body: JSON.stringify(meta) }).then((r) => r.interview),
  remove: (id: string) => call<{ ok: boolean }>(`/intervju/api/interviews/${id}`, { method: "DELETE" }),
  logout: () => call<{ ok: boolean }>("/intervju/api/logout", { method: "POST" }),
};

/** Formulär som skickas som länk. Ingen inloggning; nyckeln i länken används som id. */
async function callPublic<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, { ...init, cache: "no-store", headers: { "content-type": "application/json", ...(init?.headers ?? {}) } });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, (body as { error?: string } | null)?.error ?? `Fel ${res.status}`, body);
  return body as T;
}

export type DocClient = Pick<typeof api, "get" | "save" | "meta">;

export const formApi: DocClient = {
  get: (token: string) => callPublic<{ interview: StoredInterview }>(`/intervju/api/formular/${encodeURIComponent(token)}`).then((r) => r.interview),
  save: (token: string, body: { answers: unknown; step: number; status: string; baseRevision: number }) =>
    callPublic<{ interview: StoredInterview }>(`/intervju/api/formular/${encodeURIComponent(token)}`, { method: "PUT", body: JSON.stringify(body) }).then((r) => r.interview),
  meta: () => Promise.reject(new ApiError(403, "Inte tillgängligt i formuläret")),
};

/** Länken som skickas till den som ska fylla i formuläret. */
export function formUrl(token: string): string {
  return `${window.location.origin}/intervju/formular/${token}`;
}

export function exportUrl(id?: string, ids?: string[]): string {
  if (id) return `/intervju/api/export?id=${encodeURIComponent(id)}`;
  if (ids) return `/intervju/api/export?ids=${ids.map(encodeURIComponent).join(",")}`;
  return "/intervju/api/export";
}

const INTERVIEWER_KEY = "avtryck-intervju:intervjuare";
export function rememberedInterviewer(): string {
  try {
    return localStorage.getItem(INTERVIEWER_KEY) ?? "";
  } catch {
    return "";
  }
}
export function rememberInterviewer(name: string) {
  try {
    localStorage.setItem(INTERVIEWER_KEY, name);
  } catch {
    // Privat läge e.d., inte kritiskt.
  }
}
