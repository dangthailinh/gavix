import { Gamepad2 } from "lucide-react";
import { DemoGameImage } from "../demo-game-image";
import { safeAiThumbnail } from "@/lib/ai-games";

export function AiGameImage({ src, fallback, eager = false, sizes = "(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 340px" }: { src: string | null; fallback: string; eager?: boolean; sizes?: string }) {
  const image = safeAiThumbnail(src);
  return image ? <DemoGameImage key={image} src={image} alt="" sizes={sizes} eager={eager} fallback={fallback} />
    : <div className="ai-image-empty" role="img" aria-label={fallback}><Gamepad2 size={36} /><span>{fallback}</span></div>;
}
