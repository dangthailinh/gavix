import { describe, expect, it } from "vitest";
import { y8EmbedUrl, y8FrameSources, y8Games, y8Sandbox } from "./y8-demo";

describe("Y8 publisher demo boundary", () => {
  it("only embeds reviewed catalog entries, never a user supplied URL", () => {
    for (const id of ["https://evil.test", "//y8.com", "../login", "puppy_match_html5?redirect=x", "puppy_match_html5#x", "unreviewed", "__proto__", "%2e%2e"]) {
      expect(y8EmbedUrl(id)).toBeNull();
    }
    expect(y8EmbedUrl("puppy_match_html5")).toBe("https://y8.com/embed/puppy_match_html5");
  });
  it("does not permit Y8 frames on account, admin, upload-player or generic demo pages", () => {
    for (const path of ["/vi/login", "/vi/admin", "/vi/games/a", "/vi/demo", "/vi/demo/html5", "/vi/demo/html5/unknown", "/fr/demo/html5/block_sort", "/vi/demo/html5/block_sort/extra"]) {
      expect(y8FrameSources(path)).toBe("");
    }
    expect(y8FrameSources("/vi/demo/html5/block_sort")).toBe(" https://y8.com/embed/block_sort https://www.y8.com/embed/block_sort https://vi.y8.com/embed/block_sort");
    expect(y8FrameSources("/en/demo/html5/block_sort/")).toBe(y8FrameSources("/vi/demo/html5/block_sort"));
  });
  it.each(["vi", "en"])("allows the Vietnamese Y8 redirect on %s pages only for the selected reviewed game", (locale) => {
    for (const game of y8Games) {
      const sources = y8FrameSources(`/${locale}/demo/html5/${game.id}`).trim().split(" ");
      expect(sources).toContain(`https://vi.y8.com/embed/${game.id}`);
      expect(sources).toHaveLength(3);
      expect(sources.every((source) => new URL(source).pathname === `/embed/${game.id}`)).toBe(true);
      expect(sources.some((source) => source.includes("*"))).toBe(false);
    }
    for (const path of [
      `/${locale}/demo/html5/animal_jigsaw_puzzle?redirect=https://vi.y8.com`,
      `/${locale}/demo/html5/animal_jigsaw_puzzle/../../login`,
      `/${locale}/demo/html5/%61nimal_jigsaw_puzzle`,
    ]) {
      expect(y8FrameSources(path)).toBe("");
    }
  });
  it("keeps every imported game cross-origin and denies popup/navigation/download sandbox powers", () => {
    for (const game of y8Games) {
      expect(y8EmbedUrl(game.id)).not.toBeNull();
      expect(new URL(game.sourceUrl).origin).toBe("https://www.y8.com");
      expect(game.thumbnail).toMatch(/^https:\/\/cdn2\.y8\.com\/cloudimage\/\d+\/file\/[\w-]+\.webp$/);
    }
    expect(y8Sandbox.split(" ")).toEqual(["allow-scripts", "allow-same-origin"]);
  });
});
