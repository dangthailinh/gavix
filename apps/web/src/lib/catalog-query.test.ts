import { describe, expect, it } from "vitest";
import { catalogHref, readCatalogQuery } from "./catalog-query";

describe("catalog URL state", () => {
  it("retains other filters when changing one selection or presentation", () => {
    const query = readCatalogQuery({ q: "Forge & friends", genre: "simulation", type: "browser", sort: "title", view: "grid" }, true);
    const url = new URL(catalogHref("/vi/demo", query, { genre: "" }), "https://gavix.example");
    expect(url.searchParams.get("q")).toBe("Forge & friends");
    expect(url.searchParams.has("genre")).toBe(false);
    expect(url.searchParams.get("type")).toBe("browser");
    expect(readCatalogQuery(Object.fromEntries(url.searchParams), true)).toEqual({ ...query, genre: "" });
    expect(url.hash).toBe("#catalog");
  });
  it("rejects unsupported real-catalog filters and malformed query values", () => {
    expect(readCatalogQuery({ q: ["one", "two"], genre: "unknown", type: "windows", sort: "title", view: "invalid" })).toEqual({
      q: "", genre: "", type: "", sort: "newest", view: "list",
    });
    expect(readCatalogQuery({ q: "x".repeat(300) }).q).toHaveLength(100);
    expect(readCatalogQuery({ type: "windows", sort: "oldest" }, true)).toMatchObject({ type: "windows", sort: "oldest" });
  });
});
