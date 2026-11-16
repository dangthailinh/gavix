import { Gamepad2 } from "lucide-react";
import { DemoGameImage } from "../demo-game-image";
import { safeAiThumbnail } from "@/lib/ai-games";

export function AiGameImage({ src, fallback, eager = false }: { src: string | null; fallback: string; eager?: boolean }) {
  const image = safeAiThumbnail(src);
  return image ? <DemoGameImage src={image} alt="" sizes="(max-width: 640px) 90vw, (max-width: 1000px) 45vw, 340px" eager={eager} fallback={fallback} />
    : <div className="ai-image-empty" role="img" aria-label={fallback}><Gamepad2 size={36} /><span>{fallback}</span></div>;
}
