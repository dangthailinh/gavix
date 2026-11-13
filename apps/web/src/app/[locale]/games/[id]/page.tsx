import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { gameOrigin } from "@/lib/game-origin";
import { GameDetail } from "@/components/game-detail";
export default async function GamePage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)) notFound();
  return <GameDetail key={id} locale={locale} id={id} gameOrigin={gameOrigin(process.env.GAVIX_GAME_ORIGIN)} />;
}
