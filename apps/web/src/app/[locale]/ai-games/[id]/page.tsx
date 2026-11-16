import { notFound } from "next/navigation";
import { AiGameDetail } from "@/components/ai-games/ai-game-detail";
import { aiGameIdPattern } from "@/lib/ai-games";
import { isLocale } from "@/lib/i18n";

export default async function Page({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !new RegExp(`^${aiGameIdPattern}$`).test(id)) notFound();
  return <AiGameDetail locale={locale} id={id} />;
}
