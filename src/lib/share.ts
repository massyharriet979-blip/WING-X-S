import { LIMITS, type LinkItem, type Profile } from "./types";
import { isHttpUrl, normalizeUrl } from "./validation";

function toBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(token: string): string | null {
  try {
    const padded = token.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(padded + "===".slice((padded.length + 3) % 4));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return null;
  }
}

/** Compact payload: {n: name, b: bio, l: [[title, url], ...]} */
export function encodeProfile(profile: Profile): string {
  const payload = {
    v: 1,
    n: profile.name.trim(),
    b: profile.bio.trim(),
    l: profile.links.map((link) => [link.title.trim(), normalizeUrl(link.url)]),
  };
  return toBase64Url(JSON.stringify(payload));
}

/** Validates unknown input (from storage or URL) and returns a safe profile. */
export function sanitizeProfile(raw: unknown): Profile | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as Record<string, unknown>;

  const rawName =
    typeof record.name === "string" ? record.name : typeof record.n === "string" ? record.n : "";
  const name = rawName.trim().slice(0, LIMITS.name);
  if (!name) return null;

  const rawBio =
    typeof record.bio === "string" ? record.bio : typeof record.b === "string" ? record.b : "";
  const bio = rawBio.trim().slice(0, LIMITS.bio);

  const rawLinks = Array.isArray(record.links)
    ? record.links
    : Array.isArray(record.l)
      ? record.l
      : [];

  const links: LinkItem[] = [];
  rawLinks.slice(0, LIMITS.links).forEach((entry) => {
    let title = "";
    let url = "";
    if (Array.isArray(entry)) {
      title = typeof entry[0] === "string" ? entry[0] : "";
      url = typeof entry[1] === "string" ? entry[1] : "";
    } else if (entry && typeof entry === "object") {
      const item = entry as Record<string, unknown>;
      title = typeof item.title === "string" ? item.title : "";
      url = typeof item.url === "string" ? item.url : "";
    }
    const cleanTitle = title.trim().slice(0, LIMITS.title);
    const cleanUrl = normalizeUrl(url);
    if (!cleanTitle || !cleanUrl || cleanUrl.length > LIMITS.url || !isHttpUrl(cleanUrl)) return;
    links.push({ id: `l${links.length}-${cleanTitle.length}`, title: cleanTitle, url: cleanUrl });
  });

  return { name, bio, links };
}

export function decodeProfile(token: string): Profile | null {
  const trimmed = token.trim();
  if (!trimmed) return null;
  const json = fromBase64Url(trimmed);
  if (!json) return null;
  try {
    return sanitizeProfile(JSON.parse(json));
  } catch {
    return null;
  }
}

export function buildPagePath(id: string, profile: Profile): string {
  return `/p/${encodeURIComponent(id)}?d=${encodeProfile(profile)}`;
}

export function buildPageUrl(origin: string, id: string, profile: Profile): string {
  return `${origin.replace(/\/$/, "")}${buildPagePath(id, profile)}`;
}
