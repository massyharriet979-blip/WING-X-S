import { describe, expect, it } from "vitest";
import type { Profile } from "./types";
import { cleanProfile, hasErrors, isHttpUrl, normalizeUrl, validateProfile } from "./validation";

const complete: Profile = {
  name: "Alex Rivera",
  bio: "Product designer & weekend baker.",
  links: [
    { id: "a", title: "Portfolio", url: "example.com/work" },
    { id: "b", title: "Newsletter", url: "https://news.example.org" },
  ],
};

describe("normalizeUrl", () => {
  it("prepends https to bare domains and keeps the path", () => {
    expect(normalizeUrl("example.com/work")).toBe("https://example.com/work");
  });

  it("keeps an existing scheme", () => {
    expect(normalizeUrl("http://example.com")).toBe("http://example.com");
  });

  it("returns an empty string for blank input", () => {
    expect(normalizeUrl("   ")).toBe("");
  });
});

describe("isHttpUrl", () => {
  it("accepts http and https URLs", () => {
    expect(isHttpUrl("https://example.com")).toBe(true);
    expect(isHttpUrl("http://example.com/path?x=1#y")).toBe(true);
  });

  it("rejects unsafe or incomplete URLs", () => {
    expect(isHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isHttpUrl("data:text/html,hi")).toBe(false);
    expect(isHttpUrl("https://")).toBe(false);
    expect(isHttpUrl("https://localhost")).toBe(false);
    expect(isHttpUrl("mailto:hey@example.com")).toBe(false);
  });
});

describe("validateProfile", () => {
  it("passes a complete profile", () => {
    expect(hasErrors(validateProfile(complete))).toBe(false);
  });

  it("requires a display name", () => {
    const result = validateProfile({ ...complete, name: "   " });
    expect(result.name).toBeTruthy();
    expect(hasErrors(result)).toBe(true);
  });

  it("reports per-link errors for empty or unsafe links", () => {
    const result = validateProfile({
      name: "Alex",
      bio: "",
      links: [
        { id: "a", title: "", url: "" },
        { id: "b", title: "Scripts", url: "javascript:alert(1)" },
        { id: "c", title: "Good", url: "example.com" },
      ],
    });
    expect(result.links.a?.title).toBeTruthy();
    expect(result.links.a?.url).toBeTruthy();
    expect(result.links.b?.url).toBeTruthy();
    expect(result.links.c).toBeUndefined();
    expect(result.name).toBeUndefined();
  });

  it("rejects an over-long biography", () => {
    const result = validateProfile({ ...complete, bio: "x".repeat(181) });
    expect(result.bio).toBeTruthy();
  });
});

describe("cleanProfile", () => {
  it("trims text and normalizes URLs", () => {
    const clean = cleanProfile({
      name: "  Alex Rivera ",
      bio: "  Hello  ",
      links: [
        { id: "a", title: " Portfolio ", url: " example.com " },
        { id: "b", title: "Empty", url: "" },
      ],
    });
    expect(clean.name).toBe("Alex Rivera");
    expect(clean.bio).toBe("Hello");
    expect(clean.links).toEqual([{ id: "a", title: "Portfolio", url: "https://example.com" }]);
  });
});
