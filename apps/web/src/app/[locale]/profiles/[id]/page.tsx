import { notFound } from "next/navigation";
import { ProfilePage } from "@/components/profile/profile-page";
import { isLocale } from "@/lib/i18n";
export default async function Page({ params, searchParams }: {
  params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ section?: string }>;
}) {
  const { locale, id } = await params;
  if (!isLocale(locale) || !/^[0-9a-fA-F-]{36}$/.test(id)) notFound();
  const { section } = await searchParams;
  return <ProfilePage key={id + (section ?? "")} locale={locale} id={id} initialSection={section} />;
}
