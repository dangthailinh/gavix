"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { displayText } from "../lib/store-selection";

export type FeatureItem = { id: string; title: string; category?: string; description: string; creator: string };

export function DiscoverySpotlight<T extends FeatureItem>({ items, locale, image, action }: {
  items: T[]; locale: "vi" | "en";
  image: (item: T, large: boolean) => ReactNode;
  action: (item: T) => ReactNode;
}) {
  const [selection, select] = useState<string>();
  const panel = useId(), t = displayText(locale);
  const index = Math.max(0, items.findIndex(item => item.id === selection));
  const current = items[index];
  if (!current) return null;
  function step(delta: number) {
    select(items[(index + delta + items.length) % items.length].id);
  }
  return <section className="gx-feature" aria-label={t.spotlight}>
    <article className="gx-stage" id={panel}>
      <div className="gx-stage-image" key={current.id}>{image(current, true)}</div>
      <div className="gx-stage-copy">
        <small>{[current.creator, current.category].filter(Boolean).join(" · ")}</small>
        <h2>{current.title}</h2>
        {current.description && <p>{current.description}</p>}
        {action(current)}
      </div>
      {items.length > 1 && <div className="gx-stepper">
        <button type="button" aria-label={t.previous} aria-controls={panel} onClick={() => step(-1)}><ChevronLeft size={18}/></button>
        <span aria-live="polite" aria-atomic="true">{index + 1} / {items.length}</span>
        <button type="button" aria-label={t.next} aria-controls={panel} onClick={() => step(1)}><ChevronRight size={18}/></button>
      </div>}
    </article>
    <div className="gx-choices" role="group" aria-label={t.choose}>
      {items.map(item => <button type="button" key={item.id} aria-controls={panel}
        aria-pressed={item.id === current.id} onClick={() => select(item.id)}>
        <span className="gx-choice-pic">{image(item, false)}</span>
        <span><strong>{item.title}</strong><small>{item.category}</small></span>
      </button>)}
    </div>
  </section>;
}
