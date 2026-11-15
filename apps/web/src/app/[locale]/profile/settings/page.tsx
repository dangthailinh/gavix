import { notFound } from "next/navigation";
import { ProfileSettingsPage } from "@/components/profile/profile-settings";
import { isLocale } from "@/lib/i18n";
export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <ProfileSettingsPage locale={locale} />;
}
