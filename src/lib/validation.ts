import { LIMITS, type Profile } from "./types";

export interface LinkFieldErrors {
  title?: string;
  url?: string;
}

export interface ProfileErrors {
  name?: string;
  bio?: string;
  links: Record<string, LinkFieldErrors>;
}

/** Adds a default https:// scheme when the user types a bare domain. */
export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed)) return trimmed;
  return `https://${trimmed.replace(/^\/+/, "")}`;
}

export function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    const host = url.hostname;
    if (!host) return false;
    return host === "localhost" || host.includes(".");
  } catch {
    return false;
  }
}

export function validateProfile(profile: Profile): ProfileErrors {
  const errors: ProfileErrors = { links: {} };
  const name = profile.name.trim();
  if (!name) {
    errors.name = "Please enter your display name.";
  } else if (name.length > LIMITS.name) {
    errors.name = `Name must be ${LIMITS.name} characters or fewer.`;
  }

  if (profile.bio.trim().length > LIMITS.bio) {
    errors.bio = `Bio must be ${LIMITS.bio} characters or fewer.`;
  }

  if (profile.links.length > LIMITS.links) {
    errors.bio = errors.bio ?? `You can add up to ${LIMITS.links} links.`;
  }

  for (const link of profile.links) {
    const linkErrors: LinkFieldErrors = {};
    const title = link.title.trim();
    const url = normalizeUrl(link.url);

    if (!title) {
      linkErrors.title = "Add a title for this link.";
    } else if (title.length > LIMITS.title) {
      linkErrors.title = `Keep titles under ${LIMITS.title} characters.`;
    }

    if (!url) {
      linkErrors.url = "Add a URL for this link.";
    } else if (url.length > LIMITS.url || !isHttpUrl(url)) {
      linkErrors.url = "Enter a valid web address, like example.com.";
    }

    if (linkErrors.title || linkErrors.url) {
      errors.links[link.id] = linkErrors;
    }
  }

  return errors;
}

export function hasErrors(errors: ProfileErrors): boolean {
  return Boolean(errors.name || errors.bio || Object.keys(errors.links).length > 0);
}

/** Trims fields and normalizes URLs into a publish-ready profile. */
export function cleanProfile(profile: Profile): Profile {
  return {
    name: profile.name.trim(),
    bio: profile.bio.trim(),
    links: profile.links.map((link) => ({
      id: link.id,
      title: link.title.trim(),
      url: normalizeUrl(link.url),
    })),
  };
}
