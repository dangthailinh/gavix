import { existsSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";
import { OfflineGames } from "@/components/offline-games";
import { isLocale } from "@/lib/i18n";
import { offlineGames } from "@/lib/offline-ai";

export default async function Page({ params, searchParams }: {
  params: Promise<{locale: string}>; searchParams: Promise<{q?: string; game?: string}>;
}) {
  const { locale } = await params;
  const { q, game } = await searchParams;
  if (!isLocale(locale) || game && !offlineGames.some(item => item.slug === game)) notFound();
  const path = "/downloads/GAVIX-Launcher-x64-setup.exe";
  const installer = existsSync(join(process.cwd(), "public", path)) ? path : undefined;
  return <OfflineGames locale={locale} query={typeof q === "string" ? q.slice(0, 100) : ""} selected={game} installer={installer}/>;
}
