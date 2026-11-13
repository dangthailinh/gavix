import { notFound } from "next/navigation";
import { Storefront } from "@/components/storefront";
import { DemoCatalog, DemoNotice } from "@/components/demo-catalog";
import { DemoDiscovery } from "@/components/demo-discovery";
import { readCatalogQuery } from "@/lib/catalog-query";
import { DemoFeatured } from "@/components/demo-featured";
import { demoGames } from "@/lib/demo-games";
import { isLocale } from "@/lib/i18n";
import { GamePreviewProvider } from "@/components/game-preview";
import { DemoCreators } from "@/components/demo-creators";

export default async function DemoStore({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const query = await searchParams;
  const filters = readCatalogQuery(query, true);
  return <GamePreviewProvider key={JSON.stringify(filters)} locale={locale}><Storefront locale={locale} query={query} demo={{
    notice: <DemoNotice locale={locale} />,
    featured: <DemoFeatured locale={locale} games={demoGames.slice(0, 5)} />,
    collection: <DemoDiscovery locale={locale} />,
    creators: <DemoCreators locale={locale} />,
    catalog: <DemoCatalog locale={locale} query={filters} />,
  }} /></GamePreviewProvider>;
}
