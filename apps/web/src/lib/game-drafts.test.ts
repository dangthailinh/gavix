import { afterEach, describe, expect, it, vi } from "vitest";
import { categoriesFromForm, draftMetadata, saveGameDraft, type SavedGameDraft } from "./game-drafts";
import { ApiError } from "./api";

afterEach(() => vi.unstubAllGlobals());
const saved: SavedGameDraft = {
  id: "draft-1", gameId: "game-1", title: "Adventure", description: "A puzzle adventure game",
  category: "adventure", categories: ["adventure", "puzzle"], platform: "HTML5", aiAssisted: false,
  version: 7, createdAt: "2026-11-13T00:00:00Z", updatedAt: "2026-11-13T00:00:00Z",
};
const csrf = () => Response.json({ headerName: "X-CSRF-TOKEN", token: "test-token" });

describe("Studio draft API integration", () => {
  it("sends all selected categories with a fresh CSRF token and stable create key", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(csrf()).mockRejectedValueOnce(new TypeError("Connection lost"))
      .mockResolvedValueOnce(csrf()).mockResolvedValueOnce(Response.json(saved));
    vi.stubGlobal("fetch", fetcher);
    const metadata = { ...draftMetadata(saved), title: "  Adventure  " };
    await expect(saveGameDraft(metadata, "request-1")).rejects.toThrow("Connection lost");
    await expect(saveGameDraft(metadata, "request-1")).resolves.toEqual(saved);
    expect(fetcher.mock.calls[0][0]).toBe("/api/v1/auth/csrf");
    const first = fetcher.mock.calls[1], retry = fetcher.mock.calls[3];
    expect(first[0]).toBe("/api/v1/studio/games");
    expect(first[1].headers.get("X-CSRF-TOKEN")).toBe("test-token");
    expect(first[1].credentials).toBe("same-origin");
    expect(JSON.parse(first[1].body)).toEqual({ clientRequestId: "request-1", metadata: draftMetadata(saved) });
    expect(retry[1].body).toEqual(first[1].body);
    expect(first[1].body).not.toContain("ownerId");
  });
  it("updates with the loaded version and propagates 412 without retrying or mutating local input", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(csrf()).mockResolvedValueOnce(Response.json({ code: "DRAFT_VERSION_CONFLICT" }, { status: 412 }));
    vi.stubGlobal("fetch", fetcher);
    const metadata = { ...draftMetadata(saved), title: "My unsaved title" };
    await expect(saveGameDraft(metadata, "unused", saved)).rejects.toEqual(new ApiError("DRAFT_VERSION_CONFLICT", 412));
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher.mock.calls[1][0]).toBe("/api/v1/studio/games/draft-1");
    expect(fetcher.mock.calls[1][1].method).toBe("PATCH");
    expect(fetcher.mock.calls[1][1].headers.get("If-Match")).toBe('"7"');
    expect(JSON.parse(fetcher.mock.calls[1][1].body)).toEqual(metadata);
    expect(metadata.title).toBe("My unsaved title");
    expect(saved.title).toBe("Adventure");
  });
  it("does not send draft data when CSRF cannot be obtained", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response(null, { status: 503 }));
    vi.stubGlobal("fetch", fetcher);
    await expect(saveGameDraft(draftMetadata(saved), "request-1")).rejects.toEqual(new ApiError("CSRF_UNAVAILABLE", 503));
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("reads checkbox categories for upload without dropping secondary genres or trusting injected values", () => {
    const form = new FormData();
    form.append("categories", "puzzle"); form.append("categories", "adventure");
    form.append("categories", "puzzle"); form.append("categories", "unknown");
    expect(categoriesFromForm(form)).toEqual(["adventure", "puzzle"]);
    expect(categoriesFromForm(new FormData())).toEqual([]);
    const edit = draftMetadata(saved); edit.categories.push("action");
    expect(saved.categories).toEqual(["adventure", "puzzle"]);
  });
});
