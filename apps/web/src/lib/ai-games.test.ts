import { afterEach, describe, expect, it, vi } from "vitest";
import { aiEmbedUrl, aiQuery, aiSandboxFor, canPlayAi, isAiFrameViolation, safeCreatorUrl, safeAiThumbnail, validAiPolicy } from "./ai-games";
import { aiGameFrameSources } from "./ai-game-frame-policy";

const id = "5d1b1b75-25ec-4510-b392-0cdbf391ceec";
const policy = { origins: ["https://play.example"], playUrl: "https://play.example/game?level=1#start", version: 3 };
afterEach(() => vi.unstubAllGlobals());
describe("AI game isolation", () => {
  it("reports only enforced CSP blocking the current game frame", () => {
    const event = { effectiveDirective: "frame-src", disposition: "enforce" as const, blockedURI: "https://play.example/game" };
    expect(isAiFrameViolation(event, policy.origins)).toBe(true);
    expect(isAiFrameViolation({ ...event, blockedURI: "https://other.example" }, policy.origins)).toBe(false);
    expect(isAiFrameViolation({ ...event, disposition: "report" }, policy.origins)).toBe(false);
    expect(isAiFrameViolation({ ...event, effectiveDirective: "img-src" }, policy.origins)).toBe(false);
    expect(isAiFrameViolation({ ...event, blockedURI: "inline" }, policy.origins)).toBe(false);
  });
  it("permits gameplay forms only on the audited bid game, never navigation or popup permissions", () => {
    expect(aiSandboxFor({ playUrl: "https://structuralvacancy.com/play" })).toContain("allow-forms");
    for (const playUrl of ["https://structuralvacancy.com.evil.example/play", "https://structuralvacancy.com/other", "https://game.example/"]) {
      expect(aiSandboxFor({ playUrl })).not.toContain("allow-forms");
    }
    const moved = aiSandboxFor({ playUrl: "https://structuralvacancy.com/play", embedUrl: "https://other.example/play" });
    expect(moved).not.toContain("allow-forms");
    expect(moved).not.toMatch(/allow-top-navigation|allow-popups/);
  });
  it("uses the checked player and only credits safe creator links", () => {
    expect(aiEmbedUrl({ playUrl: "https://author.itch.io/game", embedUrl: "https://html-classic.itch.zone/html/1/a" })).toBe("https://html-classic.itch.zone/html/1/a");
    expect(aiEmbedUrl({ playUrl: policy.playUrl })).toBe(policy.playUrl);
    expect(safeCreatorUrl("https://x.com/jgrebski")).toBe("https://x.com/jgrebski");
    for (const url of ["javascript:alert(1)", "https://127.0.0.1/", "https://ai8games.com/games/thoon-run/", "https://tryaigame.com/", "https://user:pass@x.com/", null]) expect(safeCreatorUrl(url)).toBeNull();
  });
  it("allows unreviewed candidates but keeps source-only games out of the iframe", () => {
    const game: Parameters<typeof canPlayAi>[0] = { embedStatus: "CANDIDATE", accessStatus: "UNKNOWN", embedOrigins: ["https://play.example"] };
    expect(canPlayAi(game)).toBe(true);
    expect(canPlayAi({ ...game, embedStatus: "BLOCKED" })).toBe(false);
    expect(canPlayAi({ ...game, accessStatus: "LOGIN" })).toBe(false);
    expect(canPlayAi({ ...game, embedOrigins: [] })).toBe(false);
  });
  it("rejects platform origins, private literals and arbitrary thumbnail hosts", () => {
    expect(validAiPolicy(policy, "gavix.example")).toBe(true);
    for (const origin of ["https://gavix.example", "https://games.gavix.example", "https://127.0.0.1", "http://play.example", "https://play.example/path", "https://play.example https://evil.example"]) {
      expect(validAiPolicy({ ...policy, origins: [origin], playUrl: origin }, "gavix.example")).toBe(false);
    }
    expect(safeAiThumbnail("https://ai8games.com/shots/game.webp")).toBeTruthy();
    expect(safeAiThumbnail("https://ai8games.com/api/private.png")).toBeNull();
    expect(safeAiThumbnail("https://evil.example/game.webp")).toBeNull();
  });
  it("only fetches a policy for public game documents; removed admin previews stay closed", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify(policy))); vi.stubGlobal("fetch", fetch);
    expect(await aiGameFrameSources("/vi/ai-games", "gavix.example", "http://api")).toBe("");
    expect(await aiGameFrameSources(`/vi/admin/ai-games/${id}`, "gavix.example", "http://api")).toBe("");
    expect(fetch).not.toHaveBeenCalled();
    expect(await aiGameFrameSources(`/vi/ai-games/${id}`, "gavix.example", "http://api")).toBe(" https://play.example");
    expect(fetch.mock.calls[0][1].headers.get("Cookie")).toBeNull();
    fetch.mockResolvedValue(new Response(JSON.stringify(policy)));
    expect(await aiGameFrameSources(`/vi/admin/ai-games/${id}/preview`, "gavix.example", "http://api")).toBe("");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it("fails closed for denied, unavailable or invalid policies", async () => {
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    for (const status of [401, 403, 404, 503]) {
      fetch.mockResolvedValue(new Response("", { status }));
      expect(await aiGameFrameSources(`/en/ai-games/${id}`, "gavix.example", "http://api")).toBe("");
    }
    fetch.mockRejectedValue(new Error("offline"));
    expect(await aiGameFrameSources(`/en/ai-games/${id}`, "gavix.example", "http://api")).toBe("");
  });
  it("bounds query values and excludes arbitrary fields", () => {
    expect(aiQuery({ page: "-1", q: " test ", unsafe: "x", source: ["AI8GAMES"] })).toBe("q=test");
  });
});
