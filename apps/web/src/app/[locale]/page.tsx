import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { Storefront } from "@/components/storefront";
export default async function Store({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <Storefront locale={locale} query={await searchParams} />;
}
