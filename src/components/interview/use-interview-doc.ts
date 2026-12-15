"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { InterviewAnswers, InterviewStatus } from "@/domain/interview/types";
import { api, ApiError, type DocClient, type StoredInterview } from "./api";

/**
 * Håller en intervju i minnet och sparar den automatiskt i databasen.
 *
 * - Varje ändring sparas efter en kort paus (eller direkt vid stegbyte).
 * - Osparade ändringar ligger också i webbläsarens lokala lagring tills servern har bekräftat dem,
 *   så att inget försvinner om nätet går ner eller fliken stängs mitt i en sparning.
 * - Bekräftad sparning = servern har skrivit till databasen och svarat med ny version.
 * - Har intervjun ändrats på en annan enhet sedan den öppnades visas en konflikt i stället för att skriva över.
 */

export type SaveState = "loading" | "saved" | "dirty" | "saving" | "offline" | "conflict" | "error";

type Pending = { answers: InterviewAnswers; step: number; status: InterviewStatus; baseRevision: number; at: string };

const pendingKey = (id: string) => `avtryck-intervju:osparat:${id}`;

function readPending(id: string): Pending | null {
  try {
    const raw = localStorage.getItem(pendingKey(id));
    return raw ? (JSON.parse(raw) as Pending) : null;
  } catch {
    return null;
  }
}
function writePending(id: string, p: Pending | null) {
  try {
    if (p) localStorage.setItem(pendingKey(id), JSON.stringify(p));
    else localStorage.removeItem(pendingKey(id));
  } catch {
    // Lokal lagring saknas; servern är fortfarande källan.
  }
}

function sameContent(a: { answers: unknown; step: number; status: string }, b: { answers: unknown; step: number; status: string }) {
  return a.status === b.status && JSON.stringify(a.answers) === JSON.stringify(b.answers);
}

export function useInterviewDoc(id: string, client: DocClient = api) {
  const [doc, setDoc] = useState<StoredInterview | null>(null);
  const [state, setState] = useState<SaveState>("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [serverCopy, setServerCopy] = useState<StoredInterview | null>(null);

  // Senaste lokala version och om den skiljer sig från den bekräftade.
  const docRef = useRef<StoredInterview | null>(null);
  const changeCounter = useRef(0);
  const savedCounter = useRef(0);
  const inFlight = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryDelay = useRef(2000);
  const conflict = useRef(false);
  const flushRef = useRef<() => Promise<void>>(async () => {});

  const flush = useCallback(async () => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    const d = docRef.current;
    if (!d || inFlight.current || conflict.current) return;
    if (changeCounter.current === savedCounter.current) return;
    inFlight.current = true;
    const sentCounter = changeCounter.current;
    setState("saving");
    try {
      const saved = await client.save(d.id, { answers: d.answers, step: d.step, status: d.status, baseRevision: d.revision });
      savedCounter.current = sentCounter;
      retryDelay.current = 2000;
      setLastSavedAt(saved.updatedAt);
      // Behåll lokala ändringar som gjorts under tiden, men ta över ny version och tider.
      const merged: StoredInterview =
        changeCounter.current === sentCounter
          ? saved
          : { ...docRef.current!, revision: saved.revision, updatedAt: saved.updatedAt, completedAt: saved.completedAt, internalNotes: saved.internalNotes, followUp: saved.followUp };
      docRef.current = merged;
      setDoc(merged);
      if (changeCounter.current === sentCounter) {
        writePending(d.id, null);
        setState("saved");
      } else {
        writePending(d.id, { answers: merged.answers, step: merged.step, status: merged.status, baseRevision: merged.revision, at: new Date().toISOString() });
        setState("dirty");
        timer.current = setTimeout(() => void flushRef.current(), 300);
      }
    } catch (e) {
      const server = e instanceof ApiError && e.status === 409 ? (e.body as { interview?: StoredInterview } | undefined)?.interview : undefined;
      if (server && sameContent(server, d)) {
        // Förra sparningen gick fram men svaret kom aldrig tillbaka. Ta över den nya versionen.
        docRef.current = { ...docRef.current!, revision: server.revision };
        setDoc(docRef.current);
        timer.current = setTimeout(() => void flushRef.current(), 0);
      } else if (e instanceof ApiError && e.status === 409) {
        conflict.current = true;
        setServerCopy(server ?? null);
        setState("conflict");
      } else if (e instanceof ApiError && e.status === 401) {
        setState("error");
      } else {
        // Nätverksfel eller serverfel: försök igen med ökande paus. Ändringarna ligger kvar lokalt.
        setState(navigator.onLine === false || !(e instanceof ApiError) ? "offline" : "error");
        const delay = retryDelay.current;
        retryDelay.current = Math.min(delay * 2, 30_000);
        timer.current = setTimeout(() => void flushRef.current(), delay);
      }
    } finally {
      inFlight.current = false;
    }
  }, [client]);
  useEffect(() => {
    flushRef.current = flush;
  }, [flush]);

  // Ladda intervjun och eventuella osparade lokala ändringar.
  useEffect(() => {
    let cancelled = false;
    client
      .get(id)
      .then((server) => {
        if (cancelled) return;
        const pending = readPending(id);
        if (pending && pending.baseRevision === server.revision) {
          const local = { ...server, answers: pending.answers, step: pending.step, status: pending.status };
          docRef.current = local;
          setDoc(local);
          changeCounter.current = 1;
          savedCounter.current = 0;
          setState("dirty");
          void flush();
        } else if (pending && pending.baseRevision < server.revision && !sameContent(server, pending)) {
          docRef.current = { ...server, answers: pending.answers, step: pending.step, status: pending.status };
          setDoc(docRef.current);
          changeCounter.current = 1;
          savedCounter.current = 0;
          conflict.current = true;
          setServerCopy(server);
          setState("conflict");
        } else {
          writePending(id, null);
          docRef.current = server;
          setDoc(server);
          setLastSavedAt(server.updatedAt);
          setState("saved");
        }
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        const pending = readPending(id);
        if (pending && !(e instanceof ApiError && e.status === 404)) {
          setLoadError("Kunde inte nå servern. Osparade svar finns kvar på den här enheten och sparas när anslutningen är tillbaka.");
        } else {
          setLoadError(e instanceof ApiError && e.status === 404 ? "Intervjun finns inte." : "Kunde inte hämta intervjun. Kontrollera anslutningen och ladda om sidan.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id, flush, client]);

  /** Ändra intervjun. Sparas automatiskt. */
  const update = useCallback(
    (fn: (d: StoredInterview) => StoredInterview, opts?: { immediate?: boolean }) => {
      const cur = docRef.current;
      if (!cur) return;
      const next = fn(cur);
      docRef.current = next;
      setDoc(next);
      changeCounter.current += 1;
      writePending(next.id, { answers: next.answers, step: next.step, status: next.status, baseRevision: next.revision, at: new Date().toISOString() });
      if (!conflict.current) {
        setState((s) => (s === "offline" || s === "error" ? s : "dirty"));
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => void flush(), opts?.immediate ? 0 : 800);
      }
    },
    [flush],
  );

  const setAnswers = useCallback(
    (fn: (a: InterviewAnswers) => InterviewAnswers, opts?: { immediate?: boolean }) => update((d) => ({ ...d, answers: fn(d.answers) }), opts),
    [update],
  );

  /** Lös en konflikt: behåll det som finns på den här enheten och skriv över, eller ta serverns version. */
  const resolveConflict = useCallback(
    (keep: "mine" | "server") => {
      const server = serverCopy;
      if (!server || !docRef.current) return;
      conflict.current = false;
      setServerCopy(null);
      if (keep === "server") {
        writePending(server.id, null);
        docRef.current = server;
        setDoc(server);
        savedCounter.current = changeCounter.current;
        setLastSavedAt(server.updatedAt);
        setState("saved");
      } else {
        docRef.current = { ...docRef.current, revision: server.revision };
        setDoc(docRef.current);
        setState("dirty");
        void flush();
      }
    },
    [serverCopy, flush],
  );

  const setMeta = useCallback(async (meta: { internalNotes?: string; followUp?: boolean }) => {
    const cur = docRef.current;
    if (!cur) return;
    const local = { ...cur, ...meta };
    docRef.current = local;
    setDoc(local);
    const saved = await client.meta(cur.id, meta);
    if (docRef.current) {
      docRef.current = { ...docRef.current, internalNotes: saved.internalNotes, followUp: saved.followUp };
      setDoc(docRef.current);
    }
  }, [client]);

  // Försök igen direkt när nätet kommer tillbaka, och spara när fliken göms.
  useEffect(() => {
    const online = () => {
      retryDelay.current = 2000;
      void flush();
    };
    const hide = () => {
      if (document.visibilityState === "hidden") void flush();
    };
    const beforeUnload = (e: BeforeUnloadEvent) => {
      if (changeCounter.current !== savedCounter.current) {
        void flush();
        e.preventDefault();
      }
    };
    window.addEventListener("online", online);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("beforeunload", beforeUnload);
    return () => {
      window.removeEventListener("online", online);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("beforeunload", beforeUnload);
    };
  }, [flush]);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return { doc, state, loadError, lastSavedAt, update, setAnswers, flush, resolveConflict, serverCopy, setMeta };
}
