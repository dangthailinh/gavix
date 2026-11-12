import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { EmailAction } from "@/components/account/email-action";
export default async function EmailActionPage({
  params,
}: {
  params: Promise<{ locale: string; action: string }>;
}) {
  const { locale, action } = await params;
  if (!isLocale(locale) || (action !== "verify" && action !== "reset"))
    notFound();
  return <EmailAction locale={locale} action={action} />;
}
