import { describe, expect, it } from "vitest";
import { validateArchive, exportDraft } from "./studio";

describe("creator preparation", () => {
  it("rejects unsupported and oversized builds before any transfer", () => {
    expect(validateArchive({ name: "game.exe", size: 20 })).toBe("format");
    expect(validateArchive({ name: "game.zip", size: 101 * 1024 * 1024 })).toBe(
      "size",
    );
    expect(validateArchive({ name: "game.zip", size: 0 })).toBe("empty");
    expect(validateArchive({ name: "GAME.ZIP", size: 1000 })).toBeNull();
  });
  it("exports metadata without pretending to publish or transfer a file", () => {
    const draft = exportDraft(
      {
        title: "My game",
        description: "Hello",
        category: "puzzle",
        categories: ["puzzle", "adventure"],
        aiAssisted: true,
      },
      "build.zip",
    );
    expect(draft.status).toBe("LOCAL_PREPARATION");
    expect(draft.categories).toEqual(["puzzle", "adventure"]);
    expect(draft.buildFilename).toBe("build.zip");
    expect(draft).not.toHaveProperty("publishedUrl");
  });
});
