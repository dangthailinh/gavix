import { notFound } from "next/navigation";
import { AiGameCatalog } from "@/components/ai-games/ai-game-catalog";
import { aiQuery } from "@/lib/ai-games";
import { isLocale } from "@/lib/i18n";

export default async function Page({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AiGameCatalog locale={locale} query={aiQuery(await searchParams)} />;
}
