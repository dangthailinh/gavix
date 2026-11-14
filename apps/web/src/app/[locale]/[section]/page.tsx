import { notFound } from "next/navigation";
import { Suspense } from "react";
import { isLocale } from "@/lib/i18n";
import { Login } from "@/components/login";
import { LibraryPage } from "@/components/game-library";
import { AccountPage } from "@/components/account";
import { DriveStudio } from "@/components/drive-studio";
import { gameOrigin } from "@/lib/game-origin";
import { InfoPage } from "@/components/info-page";
import { GameModeration } from "@/components/game-moderation";
import { AdminPage } from "@/components/admin/admin-page";
export default async function Section({
  params,
}: {
  params: Promise<{ locale: string; section: string }>;
}) {
  const { locale, section } = await params;
  if (!isLocale(locale)) notFound();
  if (["login", "register", "forgot-password"].includes(section))
    return (
      <Suspense>
        <Login
          key={section}
          locale={locale}
          mode={
            section === "register"
              ? "register"
              : section === "forgot-password"
                ? "forgot"
                : "login"
          }
        />
      </Suspense>
    );
  if (section === "account") return <AccountPage locale={locale} />;
  if (section === "library") return <LibraryPage locale={locale} />;
  if (section === "studio") return <Suspense><DriveStudio locale={locale} gameOrigin={gameOrigin(process.env.GAVIX_GAME_ORIGIN)}/></Suspense>;
  if (section === "moderation") return <GameModeration locale={locale} origin={gameOrigin(process.env.GAVIX_GAME_ORIGIN)}/>;
  if (section === "admin") return <AdminPage locale={locale} />;
  if (["about", "community", "privacy", "terms"].includes(section))
    return (
      <InfoPage
        locale={locale}
        page={section as "about" | "community" | "privacy" | "terms"}
      />
    );
  notFound();
}
