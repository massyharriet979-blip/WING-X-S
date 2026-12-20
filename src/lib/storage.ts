import { LIMITS, type LinkItem, type Profile } from "./types";
import { isHttpUrl, normalizeUrl } from "./validation";

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface PageRecord {
  id: string;
  profile: Profile;
  updatedAt: number;
}

export const DRAFT_KEY = "quicklink.draft.v1";
export const PAGES_KEY = "quicklink.pages.v1";
export const THEME_KEY = "quicklink.theme.v1";

function defaultStorage(): StorageLike | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  } catch {
    // storage can be blocked (private mode / sandboxed frames)
  }
  return null;
}

export function createId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function emptyProfile(): Profile {
  return { name: "", bio: "", links: [] };
}

export function newLink(): LinkItem {
  return { id: createId(), title: "", url: "" };
}

/** Keeps raw user input, including links that are still being typed. */
export function normalizeDraft(raw: unknown): Profile | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  if (typeof record.name !== "string") return null;
  const bio = typeof record.bio === "string" ? record.bio : "";
  const rawLinks = Array.isArray(record.links) ? record.links : [];
  const links: LinkItem[] = [];
  for (const entry of rawLinks.slice(0, LIMITS.links)) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    links.push({
      id: typeof item.id === "string" && item.id ? item.id : createId(),
      title: typeof item.title === "string" ? item.title.slice(0, LIMITS.title * 2) : "",
      url: typeof item.url === "string" ? item.url.slice(0, LIMITS.url * 2) : "",
    });
  }
  return {
    name: record.name.slice(0, LIMITS.name * 2),
    bio: bio.slice(0, LIMITS.bio * 2),
    links,
  };
}

export function loadDraft(storage: StorageLike | null = defaultStorage()): Profile | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(DRAFT_KEY);
    if (!raw) return null;
    return normalizeDraft(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function saveDraft(profile: Profile, storage: StorageLike | null = defaultStorage()): void {
  if (!storage) return;
  try {
    storage.setItem(DRAFT_KEY, JSON.stringify(profile));
  } catch {
    // ignore quota errors — the builder stays usable in memory
  }
}

export function loadPages(storage: StorageLike | null = defaultStorage()): Record<string, PageRecord> {
  if (!storage) return {};
  try {
    const raw = storage.getItem(PAGES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object") return {};
    const result: Record<string, PageRecord> = {};
    for (const [id, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!value || typeof value !== "object") continue;
      const record = value as Record<string, unknown>;
      const profile = sanitizeRecord(record.profile);
      if (!profile) continue;
      result[id] = {
        id,
        profile,
        updatedAt: typeof record.updatedAt === "number" ? record.updatedAt : Date.now(),
      };
    }
    return result;
  } catch {
    return {};
  }
}

function sanitizeRecord(raw: unknown): Profile | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;
  const name = typeof record.name === "string" ? record.name.trim().slice(0, LIMITS.name) : "";
  if (!name) return null;
  const bio = typeof record.bio === "string" ? record.bio.trim().slice(0, LIMITS.bio) : "";
  const rawLinks = Array.isArray(record.links) ? record.links : [];
  const links: LinkItem[] = [];
  rawLinks.slice(0, LIMITS.links).forEach((entry) => {
    if (!entry || typeof entry !== "object") return;
    const item = entry as Record<string, unknown>;
    const title = typeof item.title === "string" ? item.title.trim().slice(0, LIMITS.title) : "";
    const url = typeof item.url === "string" ? normalizeUrl(item.url) : "";
    if (!title || !url || url.length > LIMITS.url || !isHttpUrl(url)) return;
    links.push({
      id: typeof item.id === "string" && item.id ? item.id : createId(),
      title,
      url,
    });
  });
  return { name, bio, links };
}

export function savePage(
  id: string,
  profile: Profile,
  updatedAt: number = Date.now(),
  storage: StorageLike | null = defaultStorage(),
): PageRecord {
  const record: PageRecord = { id, profile, updatedAt };
  if (!storage) return record;
  try {
    const pages = loadPages(storage);
    pages[id] = record;
    storage.setItem(PAGES_KEY, JSON.stringify(pages));
  } catch {
    // ignore storage failures
  }
  return record;
}

export function getPage(id: string, storage: StorageLike | null = defaultStorage()): PageRecord | null {
  if (!id) return null;
  return loadPages(storage)[id] ?? null;
}

export function slugifyName(name: string): string {
  const base = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  return base || "my-links";
}

export function createPageId(name: string): string {
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${slugifyName(name)}-${suffix}`;
}
