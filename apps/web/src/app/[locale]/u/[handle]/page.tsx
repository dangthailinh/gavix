import { notFound } from "next/navigation";
import { ProfilePage } from "@/components/profile/profile-page";
import { isLocale } from "@/lib/i18n";
export default async function Page({ params, searchParams }: {
  params: Promise<{ locale: string; handle: string }>; searchParams: Promise<{ section?: string }>;
}) {
  const { locale, handle } = await params;
  if (!isLocale(locale)) notFound();
  const { section } = await searchParams;
  return <ProfilePage key={handle + (section ?? "")} locale={locale} handle={handle.toLowerCase()} initialSection={section} />;
}
