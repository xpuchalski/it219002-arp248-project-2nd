import { SessionRecord } from "@/lib/types";

const SESSION_STORAGE_KEY = "research_sessions_v1";

export function getStoredSessions(): SessionRecord[] {
  if (typeof window === "undefined") {
    return [];
  }

  const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as SessionRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSessionRecord(record: SessionRecord): void {
  if (typeof window === "undefined") {
    return;
  }

  const existing = getStoredSessions();
  window.localStorage.setItem(
    SESSION_STORAGE_KEY,
    JSON.stringify([...existing, record]),
  );
}
