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
  loadTheme,
  saveDraft,
  savePage,
  saveTheme,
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
  it("stores and retrieves a page by id", () => {
    const storage = new MemoryStorage();
    const profile = {
      ...emptyProfile(),
      name: "Alex",
      links: [{ id: "1", title: "Site", url: "example.com" }],
    };
    savePage("alex", profile, storage);
    const saved = getPage("alex", storage);
    expect(saved?.profile.name).toBe("Alex");
    expect(saved?.profile.links[0].url).toBe("example.com");
    expect(getPage("missing", storage)).toBeNull();
  });

  it("lists pages newest first and tolerates corrupt entries", () => {
    const storage = new MemoryStorage();
    savePage("first", { ...emptyProfile(), name: "First" }, storage, 1000);
    savePage("second", { ...emptyProfile(), name: "Second" }, storage, 2000);
    const raw = JSON.parse(storage.getItem(PAGES_KEY)!);
    raw.broken = { nope: true };
    storage.setItem(PAGES_KEY, JSON.stringify(raw));

    const pages = loadPages(storage);
    expect(pages.map((page) => page.id)).toEqual(["second", "first"]);
  });

  it("generates unique slug-based ids", () => {
    const a = createPageId("Alex Rivera");
    const b = createPageId("Alex Rivera");
    expect(a).toMatch(/^alex-rivera-[a-z0-9]+$/);
    expect(a).not.toBe(b);
  });
});

describe("theme persistence", () => {
  it("round-trips the selected theme", () => {
    const storage = new MemoryStorage();
    saveTheme("dark", storage);
    expect(storage.getItem(THEME_KEY)).toBe("dark");
    expect(loadTheme(storage)).toBe("dark");
    saveTheme("light", storage);
    expect(loadTheme(storage)).toBe("light");
  });

  it("ignores unknown theme values", () => {
    const storage = new MemoryStorage();
    storage.setItem(THEME_KEY, "nonsense");
    expect(loadTheme(storage)).toBeNull();
  });
});
