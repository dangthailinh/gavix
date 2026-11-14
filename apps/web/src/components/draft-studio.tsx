"use client";
import { useEffect,useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { driveWords } from "@/lib/drive-i18n";
import { studioWords,studioError } from "@/lib/studio-experience-i18n";
import type { SavedGameDraft,GameSubmission } from "@/lib/game-drafts";
import { useGameAutosave,validMetadata } from "@/lib/use-game-autosave";
import { CategoryPicker } from "./category-picker";
import { StudioPresentationEditor } from "./studio-presentation-editor";

export function DraftStudio({locale,initial,uploadEnabled,html5,disabled,onUpload,onDirtyChange,onReload}:{
  locale:Locale;initial?:SavedGameDraft;uploadEnabled:boolean;html5:boolean;disabled:boolean;
  onUpload:(target:GameSubmission)=>void;onDirtyChange:(dirty:boolean)=>void;onReload:(gameId:string)=>void;
}){
  const t=studioWords(locale),labels=driveWords(locale),draft=useGameAutosave(initial,t.discardConfirm),[submitting,setSubmitting]=useState(false);
  const [validation,setValidation]=useState("");
  const {metadata,change}=draft;
  useEffect(()=>{onDirtyChange(draft.dirty);},[draft.dirty,onDirtyChange]);
  const allowed=uploadEnabled&&(metadata.platform!=="HTML5"||html5);
  async function proceed(){
    if(!validMetadata(metadata)){setValidation(t.unsaved);return;}
    setValidation("");setSubmitting(true);
    try{
      let saved=await draft.flush();
      // Edits can arrive while an earlier autosave was in flight.
      if(saved)saved=await draft.flush();
      if(saved)onUpload({...metadata,gameId:saved.gameId});
      else if(!draft.current&&draft.lastError()==="DRAFT_LIMIT_REACHED")onUpload(metadata);
    }finally{setSubmitting(false);}
  }
  return <section className="draft-workspace">
    <div className="autosave-line" role="status"><span className={draft.error?"autosave-dot error":draft.saving?"autosave-dot pending":"autosave-dot"}/>
      {draft.error?t.saveFailed:draft.saving?t.saving:draft.dirty?t.unsaved:draft.current?t.savedAt+" "+new Date(draft.current.updatedAt).toLocaleTimeString(locale):t.autoSave}</div>
    {draft.error&&<p className="notice error" role="alert">{studioError(draft.error,locale)} <button className="text-link" onClick={()=>void draft.flush()} disabled={draft.saving}>{t.retry}</button>
      {draft.error==="DRAFT_VERSION_CONFLICT"&&<button className="text-link" onClick={()=>{if(draft.current)onReload(draft.current.gameId);}}>{t.reloadDraft}</button>}</p>}
    {!allowed&&<p className="notice">{labels.disabled}</p>}
    {validation&&<p role="alert">{validation}</p>}
    <form className="studio-panel drive-form draft-editor" onSubmit={event=>{event.preventDefault();void proceed();}}>
      <fieldset disabled={disabled||submitting}>
        <legend>{t.details}</legend>
        <label>{labels.titleLabel}<input name="title" required minLength={2} maxLength={80} value={metadata.title} onChange={e=>change({...metadata,title:e.target.value})}/></label>
        <label>{labels.description}<textarea name="description" required minLength={10} maxLength={2000} rows={4} value={metadata.description} onChange={e=>change({...metadata,description:e.target.value})}/></label>
        <CategoryPicker locale={locale} value={metadata.categories} onChange={categories=>change({...metadata,categories,category:categories[0]??metadata.category})}/>
        <label>{labels.platform}<select name="platform" value={metadata.platform} onChange={e=>change({...metadata,platform:e.target.value as typeof metadata.platform})}>
          {["HTML5","WINDOWS","LINUX","MACOS"].map(platform=><option key={platform}>{platform}</option>)}</select></label>
        <label className="checkbox-row"><input type="checkbox" checked={metadata.aiAssisted} onChange={e=>change({...metadata,aiAssisted:e.target.checked})}/>{labels.ai}</label>
        <StudioPresentationEditor locale={locale} gameId={draft.current?.gameId} title={metadata.title} description={metadata.description}
          disabled={disabled||submitting} value={metadata.presentation} onChange={presentation=>change({...metadata,presentation})}/>
        <div className="draft-actions"><button className="button primary" type="submit" disabled={!allowed||draft.error==="DRAFT_VERSION_CONFLICT"}>{t.fileStep}<ArrowRight size={18} aria-hidden="true"/></button>
          <button className="button secondary" type="button" disabled={draft.saving||!draft.dirty} onClick={()=>void draft.flush()}>{t.saveNow}</button></div>
      </fieldset>
    </form>
  </section>;
}
