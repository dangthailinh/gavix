import { describe, expect, it } from "vitest";
import { demoPreviewVideos, previewCanAutoplay, previewMediaPolicy, previewPosition } from "./game-preview";

describe("game preview boundaries", () => {
  it("keeps a popup within desktop and narrow viewport edges", () => {
    const panel = { width: 360, height: 460 };
    expect(previewPosition({ left: 900, right: 1200, top: 700, bottom: 800 }, panel, { width: 1280, height: 900 }))
      .toEqual({ left: 528, top: 428 });
    expect(previewPosition({ left: 16, right: 304, top: 700, bottom: 780 }, { width: 296, height: 600 }, { width: 320, height: 740 }))
      .toEqual({ left: 12, top: 88 });
  });
  it("requires motion, bandwidth and pointer consent before automatic playback", () => {
    const allowed = { reducedMotion: false, saveData: false, finePointer: true };
    expect(previewCanAutoplay(allowed)).toBe(true);
    expect(previewCanAutoplay({ ...allowed, reducedMotion: true })).toBe(false);
    expect(previewCanAutoplay({ ...allowed, saveData: true })).toBe(false);
    expect(previewCanAutoplay({ ...allowed, finePointer: false })).toBe(false);
  });
  it("allows only the curated video URL on demo routes, never auth or lookalike routes", () => {
    const src = demoPreviewVideos["freetogame-3"].src;
    expect(previewMediaPolicy("/vi/demo")).toContain(src);
    expect(previewMediaPolicy("/en/demo/freetogame-3")).toContain(src);
    for (const path of ["/vi", "/vi/login", "/en/demo-evil", "/en/studio"]) {
      expect(previewMediaPolicy(path)).toBe("media-src 'self'");
    }
  });
});
