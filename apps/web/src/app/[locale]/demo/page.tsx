import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { readY8Query, y8CatalogHref } from "@/lib/y8-catalog";

export default async function DemoStore({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const raw = await searchParams;
  // Only puzzle has the same meaning in both catalogs. Drop legacy PC/AI filters.
  const query = readY8Query({ ...raw, category: raw.category ?? (raw.genre === "puzzle" ? "puzzle" : "") });
  redirect(y8CatalogHref(`/${locale}/demo/html5`, query));
}
