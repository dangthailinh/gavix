"use client";
import { useEffect,useRef,useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import { api } from "@/lib/api";
import type { Locale } from "@/lib/i18n";
import { emptyPresentation,type Presentation } from "@/lib/studio-experience";
import { studioWords,studioError } from "@/lib/studio-experience-i18n";
import { GamePresentationView } from "./game-presentation";
import { StudioDialog } from "./studio-dialog";
import { StudioFileDropzone } from "./studio-file-dropzone";
export function StudioPresentationEditor({locale,gameId,value,onChange,title,description,disabled=false}:{
  locale:Locale;gameId?:string;value?:Presentation;onChange:(value:Presentation)=>void;title:string;description:string;disabled?:boolean;
}){
  const t=studioWords(locale),presentation=value??emptyPresentation();
  const [busy,setBusy]=useState(false),[error,setError]=useState(""),[previewOpen,setPreviewOpen]=useState(false);
  const [coverFiles,setCoverFiles]=useState<File[]>([]),[screenshotFiles,setScreenshotFiles]=useState<File[]>([]);
  const latest=useRef(presentation),uploading=useRef(false);
  useEffect(()=>{latest.current=presentation;},[presentation]);
  function update(next:Presentation){latest.current=next;onChange(next);}
  async function upload(files:File[],cover:boolean){
    if(!files.length||!gameId||uploading.current||disabled)return;
    uploading.current=true;setError("");setBusy(true);
    try{
      if(cover&&files.length!==1)throw new Error("IMAGE_COVER_SINGLE");
      if(!cover&&files.length+latest.current.screenshotIds.length>5)throw new Error("IMAGE_SCREENSHOT_LIMIT");
      for(const file of files){
        if(file.size>2*1048576)throw new Error("IMAGE_TOO_LARGE");
        if(!["image/png","image/jpeg"].includes(file.type))throw new Error("IMAGE_FORMAT_UNSUPPORTED");
      }
      if(cover)setCoverFiles(files);else setScreenshotFiles(files);
      for(const file of files){
        const image=await api<{id:string}>("/studio/library/"+gameId+"/media",{method:"POST",body:file,headers:{"Content-Type":file.type}});
        const previous=latest.current;
        update({...previous,...(cover?{coverId:image.id}:{screenshotIds:[...new Set([...previous.screenshotIds,image.id])]})});
      }
    }catch(ex){setError(studioError(ex instanceof Error?ex.message:"",locale));}
    finally{uploading.current=false;setBusy(false);}
  }
  return <details className="presentation-editor">
    <summary>{t.presentation}</summary><p className="muted">{t.presentationHelp}</p>
    <label>{t.instructions}<textarea name="instructions" maxLength={4000} rows={3} value={presentation.instructions} disabled={disabled} onChange={e=>update({...presentation,instructions:e.target.value})}/></label>
    <fieldset className="category-picker"><legend>{t.devices}</legend><div className="category-options">
      {(["DESKTOP","MOBILE","TABLET"] as const).map(device=><label className="category-option" key={device}><input type="checkbox" disabled={disabled} checked={presentation.devices.includes(device)}
        onChange={e=>update({...presentation,devices:e.target.checked?[...presentation.devices,device]:presentation.devices.filter(d=>d!==device)})}/>{t[device]}</label>)}</div></fieldset>
    <label>{t.changelog}<textarea name="changelog" maxLength={2000} rows={2} value={presentation.changelog} disabled={disabled} onChange={e=>update({...presentation,changelog:e.target.value})}/></label>
    {!gameId&&<p>{t.imageSaveFirst}</p>}
    {error&&<p className="notice error" role="alert">{error}</p>}{busy&&<p role="status">{t.uploadingImages}</p>}
    <div className="media-editor-grid">
      <div className="cover-editor"><StudioFileDropzone label={t.cover} prompt={t.dropCover} chooseLabel={t.chooseImage} help={t.imageHelp} accept="image/png,image/jpeg"
        disabled={!gameId||busy||disabled} files={coverFiles} onFiles={files=>void upload(files,true)}/>
        {presentation.coverId&&<div className="media-thumb"><Image unoptimized width={320} height={180} src={"/api/v1/game-media/"+presentation.coverId} alt={t.cover}/>
          <button type="button" className="icon-button" disabled={disabled||busy} aria-label={t.removeImage} onClick={()=>{update({...presentation,coverId:null});setCoverFiles([]);}}><X size={16}/></button></div>}</div>
      <div className="screenshots-editor"><StudioFileDropzone label={t.screenshots} prompt={t.dropScreenshots} chooseLabel={t.chooseImages} help={t.imageHelp} accept="image/png,image/jpeg" multiple
        disabled={!gameId||busy||disabled||presentation.screenshotIds.length>=5} files={screenshotFiles} onFiles={files=>void upload(files,false)}/>
        <p className="muted">{presentation.screenshotIds.length}/5 {t.screenshots.toLowerCase()}</p>
        <div className="media-thumbnails">{presentation.screenshotIds.map((id,index)=><div className="media-thumb" key={id}><Image unoptimized width={160} height={90} src={"/api/v1/game-media/"+id} alt={t.screenshots+" "+(index+1)}/>
          <button type="button" className="icon-button" disabled={disabled||busy} aria-label={t.removeImage+" "+(index+1)} onClick={()=>update({...presentation,screenshotIds:presentation.screenshotIds.filter(item=>item!==id)})}><X size={16}/></button></div>)}</div></div>
    </div>
    <button type="button" className="button secondary" onClick={()=>setPreviewOpen(true)}>{t.previewPage}</button>
    <StudioDialog open={previewOpen} onClose={()=>setPreviewOpen(false)} title={t.previewPage} closeLabel={t.close} footerLabel={t.backToEditor}>
      <h2>{title}</h2><p className="user-text">{description}</p><GamePresentationView locale={locale} presentation={presentation}/>
    </StudioDialog>
  </details>;
}
