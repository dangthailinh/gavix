import Link from "next/link";
import type { Locale } from "@/lib/i18n";

export function Brand({
  locale,
  large = false,
}: {
  locale: Locale;
  large?: boolean;
}) {
  return (
    <Link
      href={`/${locale}`}
      className={`brand ${large ? "brand-large" : ""}`}
      aria-label="GAVIX"
    >
      <span className="brand-art" aria-hidden="true" />
    </Link>
  );
}
