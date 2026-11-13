import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { type Locale, words } from "@/lib/i18n";

/** Platform introduction remains accurate before and after the first reviewed release. */
export function StoreFeatured({ locale }: { locale: Locale }) {
  const t = words(locale);
  return (
    <section className="store-featured" aria-labelledby="featured-title">
      <div className="featured-cover">
        <span className="cover-label">{t.communityGames}</span>
        <div className="cover-identity">
          <div className="brand feature-brand" role="img" aria-label="GAVIX">
            <span className="brand-art" aria-hidden="true" />
          </div>
          <p>{t.storeTagline}</p>
        </div>
        <div className="cover-caption"><Download size={18} />{t.featuredPlaceholder}</div>
      </div>
      <div className="featured-details">
        <span className="featured-status">{t.waiting}</span>
        <h2 id="featured-title">{t.slot}</h2>
        <p>{t.slotText}</p>
        <div className="feature-tags"><span>Windows / macOS / Linux</span><span>Indie</span><span>{t.aiTag}</span></div>
        <div className="featured-actions">
          <Link className="button primary" href={`/${locale}/studio`}>{t.prepareGame}<ArrowRight size={16} /></Link>
          <Link className="text-link" href={`/${locale}/about`}>{t.learn}<ArrowRight size={14} /></Link>
        </div>
      </div>
    </section>
  );
}
