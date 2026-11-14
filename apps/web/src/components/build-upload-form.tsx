"use client";
import { useState } from "react";
import { Upload } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import type { GameSubmission } from "@/lib/game-drafts";
import type { GameRelease } from "@/lib/drive-upload";
import { studioWords,studioError } from "@/lib/studio-experience-i18n";
import { formatBytes } from "@/lib/studio-experience";
import { useArchiveCheck } from "@/lib/use-archive-check";
import { useStudioResource } from "@/lib/use-studio-resource";
import { useStudioUpload } from "./studio-upload-provider";
import { StudioFileDropzone } from "./studio-file-dropzone";
export function BuildUploadForm({locale,target,resume,onBack}:{locale:Locale;target:GameSubmission;resume?:GameRelease;onBack:()=>void}){
  const t=studioWords(locale),upload=useStudioUpload();
  const [file,setFile]=useState<File>(),[selected,setSelected]=useState<{file:File;entry:string}>(),[confirmed,setConfirmed]=useState<File>();
  const check=useArchiveCheck(file,target.platform==="HTML5");
  const duplicates=useStudioResource<GameRelease[]>(check.report&&!resume?"/studio/duplicates?sha256="+check.report.sha256:null,0);
  const entry=selected?.file===file?selected?.entry:resume?.entryPoint??check.report?.defaultEntry;
  const duplicate=Boolean(duplicates.data?.length);
  const ready=Boolean(file&&check.report&&!check.error&&(target.platform!=="HTML5"||entry)&&(!duplicate||confirmed===file));
  const mismatch=resume&&check.report&&(resume.sha256!==check.report.sha256||resume.bytes!==file?.size);
  return <form className="studio-panel drive-form build-upload-form" onSubmit={event=>{
    event.preventDefault();if(!ready||mismatch||!file)return;
    const version=String(new FormData(event.currentTarget).get("version"));
    if(resume)void upload.resume(resume,file);else void upload.start(target,file,version,entry);
  }}>
    <fieldset disabled={upload.busy}>
      <legend>{t.fileStep}</legend>
      <div className="build-game-summary"><div><h2>{target.title}</h2><p>{target.platform}</p><p>{target.description}</p></div>
        <button type="button" className="button secondary" onClick={onBack}>{t.edit}</button></div>
      <label>{t.version}<input name="version" required maxLength={40} pattern="[A-Za-z0-9][A-Za-z0-9._\-]{0,39}" readOnly={Boolean(resume)} defaultValue={resume?.versionLabel??""} placeholder="1.0.0"/></label>
      {resume&&<p>{t.selectAgain}</p>}
      <StudioFileDropzone className="zip-dropzone" label={t.chooseZip} prompt={t.dropZip} chooseLabel={t.chooseZip} name="archive" accept=".zip,application/zip"
        disabled={upload.busy} files={file?[file]:[]} onFiles={files=>setFile(files[0])}/>
      {check.checking&&<p role="status">{t.preparing}…</p>}
      {check.error&&<p role="alert" className="notice error">{studioError(check.error,locale)}</p>}
      {mismatch&&<p role="alert" className="notice error">{studioError("FILE_HASH_MISMATCH",locale)}</p>}
      {check.report&&<section className="archive-report" aria-label={t.preflight}>
        <p>{t.preflightPassed}</p><p>{check.report.entries} {t.files} · {t.expanded}: {formatBytes(check.report.expandedBytes)}</p>
        {target.platform==="HTML5"&&<label>{t.entry}<select name="entryPoint" required value={entry??""} disabled={Boolean(resume)}
          onChange={e=>setSelected({file:file!,entry:e.target.value})}><option value="">{t.chooseEntry}</option>
          {check.report.htmlFiles.map(path=><option key={path} value={path}>{path}</option>)}</select></label>}
        {target.platform==="HTML5"&&!entry&&<p role="status">{t.requiredEntry}</p>}

      </section>}
      {duplicate&&<div className="notice"><p>{t.duplicate} {duplicates.data?.map(d=>d.title+" "+d.versionLabel).join(", ")}</p>
        <label className="checkbox-row"><input type="checkbox" checked={confirmed===file} onChange={e=>setConfirmed(e.target.checked?file:undefined)}/>{t.duplicateConfirm}</label></div>}
      {duplicates.error&&<p className="muted">{t.offline}</p>}
      <button type="submit" className="button primary" disabled={!ready||Boolean(mismatch)}><Upload size={18}/>{resume?t.continueTask:t.confirmUpload}</button>
    </fieldset>
    {upload.busy&&<p role="status">{t.uploadBusy}</p>}
  </form>;
}
