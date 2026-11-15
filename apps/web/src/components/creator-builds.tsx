"use client";
import { useDeferredValue,useEffect,useRef,useState } from "react";
import { useSearchParams,useRouter } from "next/navigation";
import Link from "next/link";
import { Plus,Search,ArrowLeft,HardDrive } from "lucide-react";
import { api,type Account } from "@/lib/api";
import type { Locale } from "@/lib/i18n";
import { driveWords } from "@/lib/drive-i18n";
import { studioWords,studioError } from "@/lib/studio-experience-i18n";
import { formatBytes,stateLabel,type StudioGamePage,type StudioGame,type StudioUsage } from "@/lib/studio-experience";
import type { GameRelease,StorageConfig } from "@/lib/drive-upload";
import type { SavedGameDraft,GameSubmission } from "@/lib/game-drafts";
import { useStudioResource } from "@/lib/use-studio-resource";
import { useStudioUpload } from "./studio-upload-provider";
import { DraftStudio } from "./draft-studio";
import { BuildUploadForm } from "./build-upload-form";
import { StudioVersions } from "./studio-versions";
import { StudioProgression } from "./progression/studio-progression";

type StudioProps={user:Account;locale:Locale;config?:StorageConfig;gameOrigin:string|null};
export function CreatorBuilds(props:StudioProps){
  const params=useSearchParams();
  return <CreatorWorkspace key={(params.get("game")??"")+":"+(params.get("release")??"")} {...props}/>;
}
function CreatorWorkspace({user,locale,config,gameOrigin}:StudioProps){
  const t=studioWords(locale),labels=driveWords(locale),params=useSearchParams(),router=useRouter(),upload=useStudioUpload();
  const allowed=user.emailVerified&&user.roles.some(r=>r==="CREATOR"||r==="ADMIN");
  const raw=params.get("game"),selected=raw&&/^[a-f0-9-]{36}$/.test(raw)?raw:null;
  const [search,setSearch]=useState(""),query=useDeferredValue(search),[filter,setFilter]=useState("all"),[page,setPage]=useState(0);
  const library=useStudioResource<StudioGamePage>(allowed?"/studio/library?page="+page+"&q="+encodeURIComponent(query)+"&filter="+filter:null);
  const game=useStudioResource<StudioGame>(allowed&&selected?"/studio/library/"+selected:null);
  const usage=useStudioResource<StudioUsage>(allowed?"/studio/usage":null,10000);
  const [mode,setMode]=useState<"library"|"details"|"build">("library");
  const [initial,setInitial]=useState<SavedGameDraft>(),[target,setTarget]=useState<GameSubmission>(),[resume,setResume]=useState<GameRelease>();
  const [editorKey,setEditorKey]=useState(0),[dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const [flowStartedAt,setFlowStartedAt]=useState(()=>Date.now());
  const heading=useRef<HTMLHeadingElement>(null);
  const received=useRef<HTMLElement>(null);
  const completed=Boolean(upload.task?.stage==="queued"&&upload.task.startedAt>=flowStartedAt&&mode==="build"&&upload.task.gameId&&(target?.gameId===upload.task.gameId||!target?.gameId));
  useEffect(()=>{if(completed){received.current?.scrollIntoView({block:"center",behavior:"instant"});received.current?.focus({preventScroll:true});}},[completed]);
  function focus(){requestAnimationFrame(()=>{heading.current?.scrollIntoView({block:"start",behavior:"instant"});heading.current?.focus({preventScroll:true});});}
  function canLeave(){return !dirty||window.confirm(t.discardConfirm);}
  function newGame(){
    if(!canLeave())return;
    if(upload.task?.stage==="queued")upload.clear();
    setFlowStartedAt(Date.now());setInitial(undefined);setTarget(undefined);setResume(undefined);setEditorKey(v=>v+1);setDirty(false);setError("");setMode("details");focus();
  }
  async function edit(id:string){
    if(busy||!canLeave())return;
    setBusy(true);setError("");
    try{
      const draft=await api<SavedGameDraft>("/studio/library/"+id+"/draft",{method:"POST"});
      setFlowStartedAt(Date.now());setInitial(draft);setTarget(undefined);setResume(undefined);setEditorKey(v=>v+1);setDirty(false);setMode("details");focus();
    }catch(ex){setError(studioError(ex instanceof Error?ex.message:"",locale));}finally{setBusy(false);}
  }
  function back(){
    if(!canLeave())return;
    setMode("library");setDirty(false);setError("");focus();
  }
  function showGame(id:string){
    if(!canLeave())return;
    if(upload.task?.stage==="queued"&&upload.task.gameId===id)upload.clear();
    setMode("library");setDirty(false);router.push("/"+locale+"/studio?game="+id,{scroll:false});focus();
  }
  function chooseResume(build:GameRelease){
    if(!canLeave())return;
    setFlowStartedAt(Date.now());setTarget({...build,categories:build.categories??[build.category]});setResume(build);setDirty(false);setMode("build");focus();
  }
  if(!allowed)return <p className="notice">{labels.access}</p>;
  return <div className="drive-workspace">
    {user.roles.some(r=>r==="ADMIN"||r==="MODERATOR")&&<Link className="text-link" href={"/"+locale+"/moderation"}>{labels.moderation}</Link>}
    <div className="studio-overview">
      <div className="section-heading"><div><h2 ref={heading} tabIndex={-1}>{mode==="library"?selected?game.data?.title??t.library:t.library:t.newGame}</h2>
        {mode==="library"&&<p className="muted">{library.error?t.offline:t.online}{library.updatedAt?" · "+t.updated+" "+library.updatedAt.toLocaleTimeString(locale):""}</p>}</div>
        {mode==="library"&&<button className="button primary" disabled={busy||upload.busy} onClick={newGame}><Plus size={18}/>{t.newGame}</button>}</div>
      {mode==="library"&&usage.data&&<details className="storage-summary"><summary><HardDrive size={17}/>{t.usage}: {formatBytes(usage.data.usedBytes)} / {formatBytes(usage.data.quotaBytes)}</summary>
        <meter min={0} max={usage.data.quotaBytes} value={usage.data.usedBytes} aria-label={t.usage}/>
        <div className="storage-stats"><span>{t.cleanup}: {formatBytes(usage.data.cleanupBytes)}</span><span>{t.mediaUsage}: {formatBytes(usage.data.mediaBytes)}</span>
          <span>{t.pending}: {usage.data.pendingUploads} / {usage.data.maxPending}</span></div><p className="muted">{t.usageHelp}</p></details>}
      {mode==="library"&&usage.error&&<p className="muted">{t.offline}</p>}
    </div>
    {error&&<p className="notice error" role="alert">{error}</p>}
    {mode!=="library"&&<button className="button ghost studio-back" onClick={back}><ArrowLeft size={16}/>{t.back}</button>}
    {mode!=="library"&&<div className="creator-flow">
      <ol className="creator-steps" aria-label={t.statusStep}>{[t.details,t.fileStep,t.statusStep].map((label,index)=><li key={label} aria-current={index===(completed?2:mode==="details"?0:1)?"step":undefined}><span>{index+1}</span>{label}</li>)}</ol>
      <div hidden={mode!=="details"||Boolean(completed)}><DraftStudio key={editorKey} locale={locale} initial={initial} uploadEnabled={config?.enabled===true}
        html5={config?.html5Enabled===true} disabled={upload.busy} onDirtyChange={setDirty} onReload={id=>void edit(id)}
        onUpload={value=>{setTarget(value);setResume(undefined);setMode("build");focus();}}/></div>
      <div hidden={mode!=="build"||Boolean(completed)}>{target&&!completed&&<BuildUploadForm key={(resume?.id??target.gameId??"new")+target.platform} locale={locale} target={target} resume={resume} onBack={()=>resume?back():setMode("details")}/>}</div>
      {completed&&<section ref={received} tabIndex={-1} className="studio-panel submission-received" role="status"><h2>{t.queued}</h2><p>{t.received}</p>
        <button className="button primary" onClick={()=>showGame(upload.task!.gameId!)}>{t.statusStep}</button></section>}
    </div>}
    {mode==="library"&&selected?<section className="studio-game-detail">
      <div className="draft-actions"><button className="button ghost" onClick={()=>router.push("/"+locale+"/studio",{scroll:false})}><ArrowLeft size={16}/>{t.back}</button>
        <button className="button secondary" disabled={busy||upload.busy} onClick={()=>void edit(selected)}>{t.edit}</button></div>
      {game.error&&<p className="notice error" role="alert">{t.genericError}<button className="text-link" onClick={game.reload}>{t.retry}</button></p>}
      {game.data&&<StudioVersions gameId={selected} focusRelease={params.get("release")} currentReleaseId={game.data.currentReleaseId} locale={locale} origin={gameOrigin}
        onResume={chooseResume} onVersion={build=>void edit(build.gameId)}/>}
      {game.data?.platform === "HTML5" && <StudioProgression key={selected} gameId={selected} locale={locale} />}
    </section>:mode==="library"&&<section className="studio-library">
      <div className="studio-library-tools"><label className="studio-search"><Search size={18}/><input type="search" aria-label={t.search} placeholder={t.search} value={search} onChange={e=>{setSearch(e.target.value);setPage(0);}}/></label>
        <label className="sr-only" htmlFor="studio-filter">{t.all}</label><select id="studio-filter" value={filter} onChange={e=>{setFilter(e.target.value);setPage(0);}}>
          {(["all","draft","processing","published","attention"] as const).map(item=><option key={item} value={item}>{t[item]}</option>)}</select></div>
      {library.error&&<p className="notice" role="alert">{t.offline}<button className="text-link" onClick={library.reload}>{t.retry}</button></p>}
      {!library.data&&!library.error&&<p role="status">{t.refreshing}</p>}
      {library.data?.items.length===0&&<div className="studio-empty"><Plus size={32}/><p>{t.noGames}</p><button className="button primary" onClick={newGame}>{t.newGame}</button></div>}
      <div className="studio-game-grid">{library.data?.items.map(item=><article className="studio-game-card" key={item.gameId}>
        <div className="section-heading"><span className="outline-tag">{item.platform}</span><span className="studio-badge">{stateLabel(item.state,item.reason,locale)}</span></div>
        <h3><button className="game-title-button" onClick={()=>showGame(item.gameId)}>{item.title}</button></h3>
        <p className="muted">{item.versions} {t.versions.toLowerCase()} · {new Date(item.updatedAt).toLocaleDateString(locale)}</p>
        <div className="draft-actions"><button className="button secondary" onClick={()=>showGame(item.gameId)}>{t.viewGame}</button>
          {item.draftId&&<button className="button ghost" disabled={busy||upload.busy} onClick={()=>void edit(item.gameId)}>{t.edit}</button>}</div>
      </article>)}</div>
      <div className="draft-actions">{page>0&&<button className="button secondary" onClick={()=>setPage(page-1)}>{t.previous}</button>}
        {library.data?.hasMore&&<button className="button secondary" onClick={()=>setPage(page+1)}>{t.loadMore}</button>}</div>
    </section>}
  </div>;
}
