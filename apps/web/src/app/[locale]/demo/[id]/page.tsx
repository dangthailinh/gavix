import { notFound, redirect } from "next/navigation";
import { isLocale } from "@/lib/i18n";

export default async function DemoDetail({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !/^freetogame-\d+$/.test(id)) notFound();
  // Old bookmarks open the new collection; never map a retired game to an unrelated game.
  redirect(`/${locale}/demo/html5`);
}
