import { type ReactNode } from "react";
import { Gamepad2, Play } from "lucide-react";
import { displayText } from "../lib/store-selection";

export function InstantShelf({ locale, browse, children }: { locale: "vi" | "en"; browse: ReactNode; children: ReactNode }) {
  const t = displayText(locale);
  return <section className="gx-shelf" aria-label={t.instant}>
    <header><h2><Gamepad2 aria-hidden="true" size={23}/>{t.instant}</h2>{browse}</header>
    <div className="gx-picks">{children}</div>
  </section>;
}

export function InstantCard({ image, genre, title, source }: { image: ReactNode; genre: string; title: string; source: string }) {
  return <><span className="gx-pick-media">{image}<span className="gx-ribbon"><Play size={12} aria-hidden="true"/>{genre}</span></span>
    <strong>{title}</strong><small>{source}</small></>;
}
