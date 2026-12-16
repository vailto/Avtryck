import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, randomUUID } from "node:crypto";
import { clampStep } from "@/domain/interview/steps";
import { emptyAnswers, normalizeAnswers, type InterviewRecord, type InterviewStatus } from "@/domain/interview/types";

/**
 * Lagring av företagsintervjuer i SQLite (Nodes inbyggda node:sqlite, inga extra beroenden).
 *
 * Demon har ingen databas; den här delen är det enda som sparas på servern.
 * Filen ligger i INTERVJU_DB_PATH, i produktion på Flys volym (/data), lokalt i ./data.
 * Varje sparning är en egen transaktion och bekräftas först när den skrivits till disk.
 */

export type StoredInterview = InterviewRecord & { revision: number };

let db: DatabaseSync | null = null;

function dbPath(): string {
  if (process.env.INTERVJU_DB_PATH) return process.env.INTERVJU_DB_PATH;
  return process.env.NODE_ENV === "production" ? "/data/intervju.sqlite" : join(process.cwd(), "data", "intervju.sqlite");
}

function open(): DatabaseSync {
  if (db) return db;
  const path = dbPath();
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const d = new DatabaseSync(path);
  d.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = FULL;
    CREATE TABLE IF NOT EXISTS interviews (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      answers TEXT NOT NULL,
      internal_notes TEXT NOT NULL DEFAULT '',
      follow_up INTEGER NOT NULL DEFAULT 0,
      step INTEGER NOT NULL DEFAULT 0,
      revision INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      completed_at TEXT
    );
  `);
  // Formulär som skickas som länk: en hemlig nyckel per formulär, och varifrån svaren kom.
  const cols = new Set((d.prepare("PRAGMA table_info(interviews)").all() as { name: string }[]).map((c) => c.name));
  if (!cols.has("share_token")) d.exec("ALTER TABLE interviews ADD COLUMN share_token TEXT");
  if (!cols.has("source")) d.exec("ALTER TABLE interviews ADD COLUMN source TEXT NOT NULL DEFAULT 'interview'");
  d.exec("CREATE UNIQUE INDEX IF NOT EXISTS interviews_share_token ON interviews (share_token)");
  db = d;
  return d;
}

/** Endast för tester: byt till en ny databas. */
export function resetStoreForTests(path = ":memory:") {
  db?.close();
  db = null;
  process.env.INTERVJU_DB_PATH = path;
}

type Row = {
  id: string;
  status: string;
  answers: string;
  internal_notes: string;
  follow_up: number;
  step: number;
  revision: number;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  share_token: string | null;
  source: string;
};

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function fromRow(r: Row): StoredInterview {
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(r.answers);
  } catch {
    parsed = null;
  }
  return {
    id: r.id,
    status: r.status === "completed" ? "completed" : "in_progress",
    answers: normalizeAnswers(parsed, r.created_at.slice(0, 10)),
    internalNotes: r.internal_notes,
    followUp: r.follow_up === 1,
    step: r.step,
    revision: r.revision,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    completedAt: r.completed_at,
    source: r.source === "form" ? "form" : "interview",
    shareToken: r.share_token,
  };
}

export function listInterviews(): StoredInterview[] {
  const rows = open().prepare("SELECT * FROM interviews ORDER BY updated_at DESC").all() as unknown as Row[];
  return rows.map(fromRow);
}

export function getInterview(id: string): StoredInterview | null {
  const row = open().prepare("SELECT * FROM interviews WHERE id = ?").get(id) as unknown as Row | undefined;
  return row ? fromRow(row) : null;
}

export function createInterview(interviewer = "", opts: { form?: boolean; companyName?: string } = {}): StoredInterview {
  const now = new Date().toISOString();
  const id = randomUUID();
  const answers = emptyAnswers(today());
  answers.company.interviewer = interviewer.slice(0, 200);
  if (opts.companyName) answers.company.name = opts.companyName.slice(0, 200);
  // 144 slumpbitar: länken går inte att gissa.
  const token = opts.form ? randomBytes(18).toString("base64url") : null;
  open()
    .prepare("INSERT INTO interviews (id, status, answers, created_at, updated_at, share_token, source) VALUES (?, 'in_progress', ?, ?, ?, ?, ?)")
    .run(id, JSON.stringify(answers), now, now, token, opts.form ? "form" : "interview");
  return getInterview(id)!;
}

export function getInterviewByToken(token: string): StoredInterview | null {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const row = open().prepare("SELECT * FROM interviews WHERE share_token = ?").get(token) as unknown as Row | undefined;
  return row ? fromRow(row) : null;
}

/** Det den som fyller i formuläret får se: bara svaren, aldrig interna anteckningar eller id. */
export function publicForm(r: StoredInterview): StoredInterview {
  return { ...r, id: r.shareToken ?? "", internalNotes: "", followUp: false, shareToken: null, answers: { ...r.answers, finalNotes: "" } };
}

export type FormSaveResult = SaveResult | { ok: false; reason: "submitted" };

/**
 * Sparar svar från enkäten. Ett inskickat formulär går inte att ändra via länken.
 * Mottagaren kan bara ändra företagsnamn och roll bland företagsuppgifterna; det som fyllts i internt
 * (kontaktperson, bransch, ort, antal anställda) bevaras. Mallversion, intervjuare och interna fält går inte att ändra.
 * Enkäten ägs av mottagaren tills den skickats in, så en samtidig intern ändring av företagsuppgifterna ger ingen konflikt.
 */
export function saveForm(token: string, input: SaveInput): FormSaveResult {
  const current = getInterviewByToken(token);
  if (!current) return { ok: false, reason: "not_found" };
  if (current.status === "completed") return { ok: false, reason: "submitted" };
  const incoming = normalizeAnswers(input.answers, current.createdAt.slice(0, 10));
  const answers = {
    ...incoming,
    version: current.answers.version,
    finalNotes: current.answers.finalNotes,
    company: { ...current.answers.company, name: incoming.company.name, role: incoming.company.role, roleTitle: incoming.company.roleTitle },
  };
  return saveInterview(current.id, { ...input, baseRevision: current.revision, answers });
}

export type SaveInput = {
  answers: unknown;
  step: number;
  status: InterviewStatus;
  /** Versionen klienten utgick från. Är servern nyare har intervjun ändrats någon annanstans. */
  baseRevision: number;
};

export type SaveResult = { ok: true; interview: StoredInterview } | { ok: false; reason: "not_found" } | { ok: false; reason: "conflict"; interview: StoredInterview };

export function saveInterview(id: string, input: SaveInput): SaveResult {
  const d = open();
  const current = getInterview(id);
  if (!current) return { ok: false, reason: "not_found" };
  if (input.baseRevision !== current.revision) return { ok: false, reason: "conflict", interview: current };
  const now = new Date().toISOString();
  const answers = normalizeAnswers(input.answers, current.createdAt.slice(0, 10));
  const completedAt = input.status === "completed" ? (current.completedAt ?? now) : current.completedAt;
  const res = d
    .prepare(
      "UPDATE interviews SET answers = ?, step = ?, status = ?, completed_at = ?, updated_at = ?, revision = revision + 1 WHERE id = ? AND revision = ?",
    )
    .run(JSON.stringify(answers), clampStep(input.step), input.status, completedAt, now, id, current.revision);
  if (res.changes !== 1) return { ok: false, reason: "conflict", interview: getInterview(id)! };
  return { ok: true, interview: getInterview(id)! };
}

/** Interna anteckningar och uppföljningsmarkering ändras separat och påverkar inte intervjuns version. */
export function updateMeta(id: string, meta: { internalNotes?: string; followUp?: boolean }): StoredInterview | null {
  const current = getInterview(id);
  if (!current) return null;
  open()
    .prepare("UPDATE interviews SET internal_notes = ?, follow_up = ? WHERE id = ?")
    .run(
      meta.internalNotes !== undefined ? String(meta.internalNotes).slice(0, 20_000) : current.internalNotes,
      meta.followUp !== undefined ? (meta.followUp ? 1 : 0) : current.followUp ? 1 : 0,
      id,
    );
  return getInterview(id);
}

export function deleteInterview(id: string): boolean {
  return open().prepare("DELETE FROM interviews WHERE id = ?").run(id).changes === 1;
}
