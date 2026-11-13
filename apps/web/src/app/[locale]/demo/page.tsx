import { notFound } from "next/navigation";
import { Storefront } from "@/components/storefront";
import { DemoCatalog, DemoCollection, DemoNotice } from "@/components/demo-catalog";
import { DemoFeatured } from "@/components/demo-featured";
import { demoGames } from "@/lib/demo-games";
import { isLocale } from "@/lib/i18n";

export default async function DemoStore({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const query = await searchParams;
  const search = typeof query.q === "string" ? query.q.slice(0, 100) : "";
  const category = typeof query.genre === "string" && ["action", "adventure", "puzzle", "casual", "simulation"].includes(query.genre) ? query.genre : undefined;
  const type = query.type === "browser" || query.type === "ai" || query.type === "new" ? query.type : "";
  return <Storefront locale={locale} query={query} demo={{
    notice: <DemoNotice locale={locale} />,
    featured: <DemoFeatured locale={locale} games={demoGames.slice(0, 5)} />,
    collection: <DemoCollection locale={locale} />,
    catalog: <DemoCatalog locale={locale} search={search} category={category} type={type} />,
  }} />;
}
