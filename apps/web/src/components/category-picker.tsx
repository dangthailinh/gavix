"use client";

import { GAME_CATEGORIES, type GameCategory } from "@/lib/game-drafts";
import { type Locale, words } from "@/lib/i18n";
import { draftWords } from "@/lib/draft-i18n";

type Props = { locale: Locale } & (
  | { value: readonly GameCategory[]; onChange: (value: GameCategory[]) => void; defaultValue?: never }
  | { value?: never; onChange?: never; defaultValue?: readonly GameCategory[] }
);
export function CategoryPicker({ locale, value, onChange, defaultValue }: Props) {
  const t = words(locale);
  return <fieldset className="category-picker">
    <legend>{t.category}</legend>
    <p className="muted">{draftWords(locale).categoryHelp}</p>
    <div className="category-options">
      {GAME_CATEGORIES.map((category) => <label key={category} className="category-option">
        <input type="checkbox" name="categories" value={category}
          {...(value ? { checked: value.includes(category), onChange: (event: React.ChangeEvent<HTMLInputElement>) => onChange?.(
            GAME_CATEGORIES.filter((item) => item === category ? event.target.checked : value.includes(item)),
          ) } : { defaultChecked: (defaultValue ?? ["puzzle"]).includes(category) })} />
        <span>{t[category]}</span>
      </label>)}
    </div>
  </fieldset>;
}
