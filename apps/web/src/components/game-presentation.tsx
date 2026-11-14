"use client";
import Image from "next/image";
import type { Locale } from "@/lib/i18n";
import type { Presentation } from "@/lib/studio-experience";
import { studioWords } from "@/lib/studio-experience-i18n";
export function GamePresentationView({locale,presentation}:{locale:Locale;presentation?:Presentation}){
  const t=studioWords(locale);if(!presentation)return null;
  return <section className="game-presentation" aria-label={t.presentation}>
    {presentation.coverId&&<Image unoptimized width={1280} height={720} className="presentation-cover" src={"/api/v1/game-media/"+presentation.coverId} alt={t.cover}/>}
    {presentation.devices.length>0&&<div className="tags" aria-label={t.devices}>{presentation.devices.map(device=><span key={device}>{t[device]}</span>)}</div>}
    {presentation.instructions&&<div><h3>{t.instructions}</h3><p className="user-text">{presentation.instructions}</p></div>}
    {presentation.changelog&&<div><h3>{t.changelog}</h3><p className="user-text">{presentation.changelog}</p></div>}
    {presentation.screenshotIds.length>0&&<div className="presentation-gallery">{presentation.screenshotIds.map((id,index)=><Image unoptimized key={id} width={800} height={450} src={"/api/v1/game-media/"+id} alt={t.screenshots+" "+(index+1)}/>)}</div>}
  </section>;
}
