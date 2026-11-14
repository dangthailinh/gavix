"use client";

import { Download } from "lucide-react";
import { type Locale, words } from "@/lib/i18n";
import { driveWords } from "@/lib/drive-i18n";
import type { StorageConfig } from "@/lib/drive-upload";
import { useResource } from "@/lib/use-resource";
import { AccountGate } from "./account";
import { CreatorBuilds } from "./creator-builds";

export function DriveStudio({ locale,gameOrigin=null }: { locale: Locale;gameOrigin?:string|null }) {
  const t = driveWords(locale);
  const config = useResource<StorageConfig>("/storage/config");
  return <section className="content-width drive-studio">
    <div className="page-heading"><span className="eyebrow"><Download size={16} /> CREATOR STUDIO</span><h1>{t.title}</h1><p>{t.intro}</p></div>
    {config.error ? <div className="notice error" role="alert">{t.error}<button className="button secondary" onClick={config.reload}>{t.refresh}</button></div>
      : !config.data ? <p role="status">{words(locale).loading}</p>
        : config.data.enabled ? <>{!config.data.scanEnabled && <p className="notice">{t.scanOff}</p>}</> : <p className="notice">{t.disabled}</p>}
    <AccountGate locale={locale}>{(user) => <CreatorBuilds key={user.id} user={user} locale={locale} config={config.data} gameOrigin={gameOrigin}/>}</AccountGate>
  </section>;
}
