import { describe, expect, it } from "vitest";
import {
  DRAFT_KEY,
  PAGES_KEY,
  THEME_KEY,
  createPageId,
  emptyProfile,
  getPage,
  loadDraft,
  loadPages,
  saveDraft,
  savePage,
  slugifyName,
  type StorageLike,
} from "./storage";

class MemoryStorage implements StorageLike {
  private map = new Map<string, string>();
  getItem(key: string): string | null {
    return this.map.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.map.set(key, value);
  }
  removeItem(key: string): void {
    this.map.delete(key);
  }
}

describe("slugifyName", () => {
  it("creates a URL-safe slug", () => {
    expect(slugifyName("Alex Rivera!")).toBe("alex-rivera");
  });

  it("falls back for empty names", () => {
    expect(slugifyName("   ")).toBe("my-links");
  });
});

describe("draft persistence", () => {
  it("saves and reloads unfinished work, even invalid URLs", () => {
    const storage = new MemoryStorage();
    const draft = {
      ...emptyProfile(),
      name: "Half done",
      links: [{ id: "x", title: "Draft link", url: "not a url yet" }],
    };
    saveDraft(draft, storage);
    expect(storage.getItem(DRAFT_KEY)).toBeTruthy();
    expect(loadDraft(storage)).toEqual(draft);
  });

  it("returns null when nothing or garbage is stored", () => {
    const storage = new MemoryStorage();
    expect(loadDraft(storage)).toBeNull();
    storage.setItem(DRAFT_KEY, "not json");
    expect(loadDraft(storage)).toBeNull();
  });
});

describe("published pages", () => {
  it("stores and retrieves a page by id with normalized links", () => {
    const storage = new MemoryStorage();
    const profile = {
      ...emptyProfile(),
      name: "Alex",
      links: [{ id: "1", title: "Site", url: "example.com" }],
    };
    savePage("alex", profile, 1234, storage);
    const saved = getPage("alex", storage);
    expect(saved?.profile.name).toBe("Alex");
    expect(saved?.profile.links[0].url).toBe("https://example.com");
    expect(saved?.updatedAt).toBe(1234);
    expect(getPage("missing", storage)).toBeNull();
  });

  it("loads stored pages by id and ignores corrupt entries", () => {
    const storage = new MemoryStorage();
    savePage("first", { ...emptyProfile(), name: "First" }, 1000, storage);
    savePage("second", { ...emptyProfile(), name: "Second" }, 2000, storage);
    const raw = JSON.parse(storage.getItem(PAGES_KEY)!);
    raw.broken = { nope: true };
    raw.emptyName = { profile: { ...emptyProfile(), name: "  " }, updatedAt: 3000 };
    storage.setItem(PAGES_KEY, JSON.stringify(raw));

    const pages = loadPages(storage);
    expect(Object.keys(pages)).toEqual(["first", "second"]);
    expect(pages.broken).toBeUndefined();
    expect(pages.emptyName).toBeUndefined();
    expect(pages.second.profile.name).toBe("Second");
  });

  it("drops unsafe links when loading pages", () => {
    const storage = new MemoryStorage();
    savePage(
      "safe",
      {
        ...emptyProfile(),
        name: "Safe",
        links: [{ id: "1", title: "Bad", url: "javascript:alert(1)" }],
      },
      1000,
      storage,
    );
    expect(getPage("safe", storage)?.profile.links).toEqual([]);
  });

  it("generates unique slug-based ids", () => {
    const a = createPageId("Alex Rivera");
    const b = createPageId("Alex Rivera");
    expect(a).toMatch(/^alex-rivera-[a-z0-9]+$/);
    expect(a).not.toBe(b);
  });
});

describe("theme key", () => {
  it("is namespaced under quicklink", () => {
    expect(THEME_KEY.startsWith("quicklink.")).toBe(true);
  });
});
