import { describe, expect, it } from "vitest";
import type { Profile } from "./types";
import {
  buildPagePath,
  buildPageUrl,
  decodeProfile,
  encodeProfile,
  sanitizeProfile,
} from "./share";

const profile: Profile = {
  name: "Zoë ✨ Rivera",
  bio: "Designer & baker — café lover.",
  links: [
    { id: "1", title: "Portfolio", url: "https://example.com/a?b=1" },
    { id: "2", title: "News", url: "example.org/news" },
  ],
};

describe("encodeProfile / decodeProfile", () => {
  it("round-trips unicode text and normalizes URLs", () => {
    const token = encodeProfile(profile);
    expect(token).toMatch(/^[A-Za-z0-9_-]+$/);
    const decoded = decodeProfile(token);
    expect(decoded).not.toBeNull();
    expect(decoded!.name).toBe(profile.name);
    expect(decoded!.bio).toBe(profile.bio);
    expect(decoded!.links.map((link) => link.url)).toEqual([
      "https://example.com/a?b=1",
      "https://example.org/news",
    ]);
    expect(decoded!.links.map((link) => link.title)).toEqual(["Portfolio", "News"]);
  });

  it("returns null for missing or corrupted tokens", () => {
    expect(decodeProfile("")).toBeNull();
    expect(decodeProfile("!!!not-base64!!!")).toBeNull();
    expect(decodeProfile(encodeProfile(profile).slice(0, 8))).toBeNull();
  });

  it("rejects a payload without a usable name", () => {
    const token = btoa(JSON.stringify({ n: "", b: "hi", l: [] }));
    expect(decodeProfile(token)).toBeNull();
  });
});

describe("sanitizeProfile", () => {
  it("keeps valid links and drops unsafe ones", () => {
    const sanitized = sanitizeProfile({
      name: "Jo",
      b: "Hi",
      l: [
        ["Good", "example.com"],
        ["Bad", "javascript:alert(1)"],
        ["", "example.com"],
        ["No url", ""],
      ],
    });
    expect(sanitized).not.toBeNull();
    expect(sanitized!.links).toHaveLength(1);
    expect(sanitized!.links[0].url).toBe("https://example.com");
  });

  it("returns null for non-objects and blank names", () => {
    expect(sanitizeProfile(null)).toBeNull();
    expect(sanitizeProfile("hello")).toBeNull();
    expect(sanitizeProfile({ n: "   " })).toBeNull();
  });
});

describe("URL builders", () => {
  it("builds a path with the encoded profile parameter", () => {
    const path = buildPagePath("alex-rivera", profile);
    expect(path.startsWith("/p/alex-rivera?d=")).toBe(true);
    expect(decodeProfile(path.split("?d=")[1])?.name).toBe(profile.name);
  });

  it("builds an absolute URL on the given origin", () => {
    const url = buildPageUrl("https://app.example.com/", "my-page", profile);
    expect(url.startsWith("https://app.example.com/p/my-page?d=")).toBe(true);
  });
});
