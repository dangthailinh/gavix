"use client";
import { useEffect,useRef,useState } from "react";
import { Play } from "lucide-react";
import type { components } from "@gavix/api-contract";
import { api } from "@/lib/api";
import type { Locale } from "@/lib/i18n";
import type { GameRelease } from "@/lib/drive-upload";
import { StudioDialog } from "./studio-dialog";
import { entryPath } from "@/lib/studio-experience";
import { studioWords,studioError } from "@/lib/studio-experience-i18n";
export function StudioPrivatePreview({build,locale,origin}:{build:GameRelease;locale:Locale;origin:string|null}){
  const t=studioWords(locale),request=useRef<AbortController|null>(null);
  const [openDialog,setOpenDialog]=useState(false);
  useEffect(()=>()=>request.current?.abort(),[]);
  function close(){request.current?.abort();request.current=null;setOpenDialog(false);setBusy(false);setPreview(undefined);}
  const [preview,setPreview]=useState<components["schemas"]["StudioPreview"]>(),[error,setError]=useState(""),[busy,setBusy]=useState(false);
  const expires=preview?.expiresAt;
  useEffect(()=>{
    if(!expires)return;
    const timer=setTimeout(()=>{setPreview(undefined);setError(t.previewExpired);},Math.max(0,Date.parse(expires)-Date.now()));
    return()=>clearTimeout(timer);
  },[expires,t.previewExpired]);
  useEffect(()=>{
    if(!preview)return;
    const abort=new AbortController();
    const check=async()=>{
      try{const response=await fetch(preview.playUrl,{method:"HEAD",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",cache:"no-store",signal:abort.signal});
        if(!response.ok&&!abort.signal.aborted){setPreview(undefined);setError(t.previewExpired);}
      }catch{if(!abort.signal.aborted){setPreview(undefined);setError(t.previewExpired);}}
    };
    const timer=setInterval(()=>void check(),30000);
    window.addEventListener("focus",check);
    return()=>{abort.abort();clearInterval(timer);window.removeEventListener("focus",check);};
  },[preview,t.previewExpired]);
  async function open(){
    const abort=new AbortController();request.current=abort;
    setBusy(true);setError("");setPreview(undefined);setOpenDialog(true);
    try{
      const result=await api<components["schemas"]["StudioPreview"]>("/studio/releases/"+build.id+"/preview",{method:"POST",signal:abort.signal});
      abort.signal.throwIfAborted();
      const url=new URL(result.playUrl),prefix="/preview/";
      const parts=url.pathname.slice(prefix.length).split("/");
      const entry=entryPath(build.entryPoint);
      if(!origin||url.origin!==origin||url.search||url.hash||url.username||url.password||!url.pathname.startsWith(prefix)
        ||!/^[A-Za-z0-9_-]{43}$/.test(parts[0])||parts[1]!==build.id||!entry||parts.slice(2).join("/")!==entry)throw new Error("INVALID_PREVIEW_URL");
      const head=await fetch(result.playUrl,{method:"HEAD",credentials:"omit",redirect:"error",referrerPolicy:"no-referrer",cache:"no-store",signal:abort.signal});
      if(!head.ok||!head.headers.get("content-type")?.includes("text/html"))throw new Error("PREVIEW_NOT_READY");
      abort.signal.throwIfAborted();
      setPreview(result);
    }catch(ex){if(!abort.signal.aborted)setError(studioError(ex instanceof Error?ex.message:"",locale));}
    finally{if(request.current===abort){request.current=null;setBusy(false);}}
  }
  return <>
    <button type="button" className="button secondary" disabled={busy||!origin} onClick={()=>void open()}><Play size={16}/>{t.privatePreview}</button>
    <StudioDialog open={openDialog} onClose={close} title={build.title+" · "+build.versionLabel} closeLabel={t.close} footerLabel={t.backToStudio} description={t.previewHelp} className="playtest-dialog">
      {busy&&<p role="status">{t.preparing}</p>}{error&&<p role="alert">{error}</p>}
      {preview&&<><p>{t.previewUntil} {new Date(preview.expiresAt).toLocaleTimeString(locale)}</p>
        <iframe title={t.privatePreview+" · "+build.title} src={preview.playUrl} sandbox="allow-scripts" referrerPolicy="no-referrer"
          allow="camera 'none'; microphone 'none'; geolocation 'none'; payment 'none'; clipboard-read 'none'; clipboard-write 'none'"/></>}
    </StudioDialog>
  </>;
}
