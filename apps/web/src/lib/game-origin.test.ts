import { describe, expect, it } from "vitest";
import { gameOrigin, safePlayUrl } from "./game-origin";
describe("isolated game URLs", () => {
  it("rejects injected CSP sources and non-origin config", () => {
    for (const value of ["https://play.example/path", "https://play.example; https://evil.test", "javascript:alert(1)", "http://play.example", "https://user:pass@play.example"]) expect(gameOrigin(value)).toBeNull();
    expect(gameOrigin("https://play.example")).toBe("https://play.example");
    expect(gameOrigin("http://localhost:8091")).toBe("http://localhost:8091");
  });
  it("only embeds the configured immutable release entrypoint", () => {
    const id = "4ba7b841-66d1-4f14-9f25-b73c80a99e93", origin = "https://games.example";
    expect(safePlayUrl(`${origin}/${id}/index.html`, origin, id)).toBe(`${origin}/${id}/index.html`);
    for (const value of [`${origin}/${id}/index.html?redirect=x`, `https://evil.example/${id}/index.html`, "javascript:alert(1)", "/local.html"]) expect(safePlayUrl(value, origin, id)).toBeNull();
    expect(safePlayUrl(`${origin}/${id}/index.html`, null, id)).toBeNull();
  });
});
