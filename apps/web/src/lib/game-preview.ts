export type PreviewVideo = { src: string; sourceUrl: string; credit: string };

// Verified on the publisher homepage, 2026-11-13. Optional: other games keep still images.
export const demoPreviewVideos: Readonly<Record<string, PreviewVideo>> = {
  "freetogame-3": {
    src: "https://warframe-web-assets.nyc3.cdn.digitaloceanspaces.com/mainframe/dynamic-config/homepage/11/493320c5-8700-401d-99b9-ac203a0cb836.mp4",
    sourceUrl: "https://www.warframe.com/en",
    credit: "Digital Extremes",
  },
};

export function previewMediaPolicy(pathname: string) {
  const sources = /^\/(vi|en)\/demo(?:\/|$)/.test(pathname)
    ? Object.values(demoPreviewVideos).map((video) => video.src) : [];
  return ["media-src 'self'", ...sources].join(" ");
}

export function previewCanAutoplay(preferences: { reducedMotion: boolean; saveData: boolean; finePointer: boolean }) {
  return !preferences.reducedMotion && !preferences.saveData && preferences.finePointer;
}

export function previewPosition(anchor: { left: number; right: number; top: number; bottom: number },
  panel: { width: number; height: number }, viewport: { width: number; height: number }) {
  const gap = 12;
  const maxLeft = Math.max(gap, viewport.width - panel.width - gap);
  const maxTop = Math.max(gap, viewport.height - panel.height - gap);
  let left = anchor.right + gap, top = anchor.top;
  if (left > maxLeft) {
    left = anchor.left - panel.width - gap;
    if (left < gap) {
      left = anchor.left;
      top = anchor.bottom + gap <= maxTop ? anchor.bottom + gap : anchor.top - panel.height - gap;
    }
  }
  return { left: Math.max(gap, Math.min(left, maxLeft)), top: Math.max(gap, Math.min(top, maxTop)) };
}
