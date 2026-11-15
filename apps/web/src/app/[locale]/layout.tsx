import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { AuthProvider } from "@/components/auth-provider";
import { StudioUploadProvider } from "@/components/studio-upload-provider";
import { Header, Footer, StoreToolbar } from "@/components/shell";
import type { Metadata } from "next";
import "../globals.css";
import "../account-auth.css";
import "../drive.css";
import "../studio-experience.css";
import "../community.css";
import "../profile.css";
import "../profile-layout.css";
import "../progression.css";
export const metadata: Metadata = {
  title: "GAVIX — Play. Create. Connect.",
  description: "Khám phá, sáng tạo và chia sẻ game cùng GAVIX.",
  icons: { icon: "/brand/gavix-original.png" },
  robots: { index: false, follow: false },
};
export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} data-scroll-behavior="smooth">
      <body>
        <AuthProvider>
          <StudioUploadProvider locale={locale}>
          <a className="skip-link" href="#main">
            {locale === "vi" ? "Đến nội dung chính" : "Skip to content"}
          </a>
          <Header locale={locale} />
          <StoreToolbar locale={locale} />
          <main id="main" tabIndex={-1}>{children}</main>
          <Footer locale={locale} />
          </StudioUploadProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
