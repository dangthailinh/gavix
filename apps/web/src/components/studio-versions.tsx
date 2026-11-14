"use client";
import { useEffect,useRef,useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { GameRelease,ReleasePage } from "@/lib/drive-upload";
import type { Locale } from "@/lib/i18n";
import { studioWords,studioError } from "@/lib/studio-experience-i18n";
import { formatBytes,isStalled,stateLabel,type StudioEvent } from "@/lib/studio-experience";
import { useStudioResource,studioChanged } from "@/lib/use-studio-resource";
import { useStudioUpload } from "./studio-upload-provider";
import { StudioPrivatePreview } from "./studio-private-preview";
import { GamePresentationView } from "./game-presentation";
export function StudioVersions({gameId,focusRelease,currentReleaseId,locale,origin,onResume,onVersion}:{
  gameId:string;focusRelease?:string|null;currentReleaseId:string|null;locale:Locale;origin:string|null;onResume:(release:GameRelease)=>void;onVersion:(release:GameRelease)=>void;
}){
  const t=studioWords(locale),[page,setPage]=useState(0);
  const versions=useStudioResource<ReleasePage>("/studio/library/"+gameId+"/versions?page="+page);
  const focused=useStudioResource<GameRelease>(focusRelease&&/^[a-f0-9-]{36}$/.test(focusRelease)?"/studio/releases/"+focusRelease:null);
  const scrolled=useRef<string|null>(null);
  const selected=focused.data?.gameId===gameId?focused.data:undefined;
  const items=versions.data?.items??[];
  const displayed=selected&&!items.some(build=>build.id===selected.id)?[selected,...items]:items;
  useEffect(()=>{
    if(!selected||scrolled.current===selected.id)return;
    const card=document.getElementById("release-"+selected.id);
    if(card){card.scrollIntoView({block:"center",behavior:"instant"});card.focus({preventScroll:true});scrolled.current=selected.id;}
  },[selected,versions.data]);
  return <section className="studio-versions" aria-label={t.versions}>
    <div className="section-heading"><h2>{t.versions}</h2><span className="muted">{t.online}</span></div>
    {versions.error&&<p role="alert">{t.offline}<button className="text-link" onClick={versions.reload}>{t.retry}</button></p>}
    {!versions.data&&!versions.error&&<p role="status">{t.refreshing}</p>}
    {focused.error&&<p role="alert">{t.genericError}<button className="text-link" onClick={focused.reload}>{t.retry}</button></p>}
    <div className="release-list">{displayed.map(build=><VersionCard key={build.id} build={build} currentReleaseId={currentReleaseId}
      locale={locale} origin={origin} onResume={onResume} onVersion={onVersion}/>)}</div>
    <div className="draft-actions">{page>0&&<button className="button secondary" onClick={()=>setPage(page-1)}>{t.previous}</button>}
      {versions.data?.hasMore&&<button className="button secondary" onClick={()=>setPage(page+1)}>{t.loadMore}</button>}</div>
  </section>;
}
function VersionCard({build,currentReleaseId,locale,origin,onResume,onVersion}:{
  build:GameRelease;currentReleaseId:string|null;locale:Locale;origin:string|null;onResume:(r:GameRelease)=>void;onVersion:(r:GameRelease)=>void;
}){
  const t=studioWords(locale),upload=useStudioUpload();
  const [expanded,setExpanded]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const events=useStudioResource<StudioEvent[]>(expanded?"/studio/releases/"+build.id+"/events":null);
  const needsFix=["DELETE_PENDING","DELETED","REJECTED"].includes(build.state)&&build.reason!=="WITHDRAWN";
  async function mutate(action:"activate"|"remove"){
    if(!window.confirm(action==="activate"?t.activateConfirm:t.withdraw+"?"))return;
    setBusy(true);setError("");
    try{await api(action==="activate"?"/studio/releases/"+build.id+"/activate":"/creator/game-builds/"+build.id,
      {method:action==="activate"?"POST":"DELETE",...(action==="activate"?{body:JSON.stringify({expectedCurrentReleaseId:currentReleaseId})}:{})});studioChanged();}
    catch(ex){setError(studioError(ex instanceof Error?ex.message:"",locale));}finally{setBusy(false);}
  }
  const states=["QUEUED","SCANNING","AWAITING_REVIEW","PUBLISHED"];
  const stage=build.state==="PUBLISHING"?2:states.indexOf(build.state);
  return <article className="version-card" tabIndex={-1} id={"release-"+build.id}>
    <div className="section-heading"><div><h3>{build.versionLabel}</h3><p>{build.fileName} · {formatBytes(build.bytes)} · {build.platform}</p></div>
      <span className={"studio-badge "+(needsFix?"needs-attention":build.state==="PUBLISHED"?"is-published":"")}>{stateLabel(build.state,build.reason,locale)}</span></div>
    {currentReleaseId===build.id&&build.state==="PUBLISHED"&&<p className="current-version">{t.current}</p>}
    {stage>=0&&<ol className="release-timeline" aria-label={t.statusStep}>
      {[t.queued,t.scanning,t.reviewing,t.published].map((label,index)=><li key={label} aria-current={index===stage?"step":undefined} className={index<=stage?"reached":""}>{label}</li>)}</ol>}
    {build.jobStage==="PREPARING_HTML5"&&build.state==="SCANNING"&&<p>{t.preparingHtml}</p>}
    {isStalled(build)&&<p className="notice">{t.stalled}</p>}
    {build.reason&&<p className="notice">{needsFix?studioError(build.reason,locale):build.reason==="WITHDRAWN"?t.withdrawn:t.retrying}</p>}
    {build.reviewNote&&<p className="user-text"><strong>{t.reviewNote}: </strong>{build.reviewNote}</p>}
    {build.state==="DELETE_PENDING"&&<p className="muted">{t.cleanupNote}</p>}
    {build.reason&&!needsFix&&build.state!=="DELETE_PENDING"&&build.nextAttemptAt&&<p className="muted">{t.nextRetry}: {new Date(build.nextAttemptAt).toLocaleString(locale)} · {t.attempts}: {build.attempts}</p>}
    <p className="muted">{t.updated}: {new Date(build.updatedAt??build.createdAt).toLocaleString(locale)}</p>
    {error&&<p className="notice error" role="alert">{error}</p>}
    <div className="draft-actions">
      {build.state==="UPLOADING"&&<><button className="button primary" disabled={busy||upload.busy} onClick={()=>onResume(build)}>{t.continueTask}</button>
        <button className="button secondary" disabled={busy||upload.busy} onClick={()=>void upload.confirm(build)}>{t.confirmReceipt}</button></>}
      {build.htmlReady&&build.platform==="HTML5"&&["AWAITING_REVIEW","PUBLISHING","PUBLISHED"].includes(build.state)&&<StudioPrivatePreview locale={locale} origin={origin} build={build}/>}
      {build.state==="PUBLISHED"&&currentReleaseId===build.id&&<Link className="button primary" href={"/"+locale+"/games/"+build.gameId}>{t.viewGame}</Link>}
      {(build.state==="PUBLISHED"||needsFix)&&<button className="button secondary" disabled={busy||upload.busy} onClick={()=>onVersion(build)}>{needsFix?t.fixBuild:t.version+" +"}</button>}
      {build.state==="PUBLISHED"&&currentReleaseId!==build.id&&<button className="button secondary" disabled={busy} onClick={()=>void mutate("activate")}>{t.activate}</button>}
      {!["DELETE_PENDING","DELETED"].includes(build.state)&&<button className="button ghost" disabled={busy||upload.busy} onClick={()=>void mutate("remove")}>{t.withdraw}</button>}
    </div>
    <details onToggle={e=>setExpanded(e.currentTarget.open)}><summary>{t.timeline}</summary>
      {events.error&&<p role="alert">{t.offline}</p>}
      <ol className="event-history">{events.data?.map(event=><li key={event.id}><time>{new Date(event.createdAt).toLocaleString(locale)}</time><span>{stateLabel(event.state,event.reason,locale)}</span></li>)}</ol>
      <GamePresentationView locale={locale} presentation={build.presentation}/>
    </details>
  </article>;
}
