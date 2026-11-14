"use client";
import { createContext,useContext,useEffect,useRef,useState } from "react";
import Link from "next/link";
import { ChevronDown,ChevronUp,Upload,X } from "lucide-react";
import { useAuth } from "./auth-provider";
import { api,ApiError } from "@/lib/api";
import { type CreateRelease,type GameRelease,type UploadTicket,uploadToDrive,fileSha256 } from "@/lib/drive-upload";
import type { GameSubmission } from "@/lib/game-drafts";
import type { Locale } from "@/lib/i18n";
import { studioWords,studioError } from "@/lib/studio-experience-i18n";
import { formatBytes } from "@/lib/studio-experience";
import { studioChanged } from "@/lib/use-studio-resource";
import { StudioPortal } from "./studio-dialog";

type Stage="preparing"|"uploading"|"confirming"|"queued"|"paused"|"failed";
export type UploadTask={title:string;gameId?:string;releaseId?:string;file?:File;target?:GameSubmission;version:string;
  entryPoint?:string|null;stage:Stage;sent:number;total:number;error?:string;requestId:string;startedAt:number};
type UploadContextValue={task?:UploadTask;busy:boolean;start:(target:GameSubmission,file:File,version:string,entry?:string|null)=>Promise<void>;
  resume:(release:GameRelease,file?:File)=>Promise<void>;confirm:(release:GameRelease)=>Promise<void>;pause:()=>void;retry:()=>void;clear:()=>void};
const UploadContext=createContext<UploadContextValue|null>(null);
const running=(stage?:Stage)=>Boolean(stage&&["preparing","uploading","confirming"].includes(stage));
export function StudioUploadProvider({children,locale}:{children:React.ReactNode;locale:Locale}){
  const {session}=useAuth();
  const user=session?.authenticated?session.user?.id:"guest";
  return <UploadSession key={user} identity={user??"guest"} locale={locale}>{children}</UploadSession>;
}
function UploadSession({children,identity,locale}:{children:React.ReactNode;identity:string;locale:Locale}){
  const [task,setTask]=useState<UploadTask>();
  const ref=useRef<UploadTask|undefined>(undefined),controller=useRef<AbortController|null>(null),busyRef=useRef(false);
  function update(value:UploadTask){ref.current=value;setTask(value);}
  function patch(value:Partial<UploadTask>){if(ref.current)update({...ref.current,...value});}
  useEffect(()=>()=>controller.current?.abort(),[]);
  const busy=running(task?.stage);
  useEffect(()=>{
    if(!busy)return;
    const guard=(event:BeforeUnloadEvent)=>{event.preventDefault();};
    window.addEventListener("beforeunload",guard);
    return()=>window.removeEventListener("beforeunload",guard);
  },[busy]);
  async function perform(value:UploadTask,existing?:GameRelease,confirmOnly=false){
    if(busyRef.current||identity==="guest")return;
    busyRef.current=true;
    const abort=new AbortController();controller.current=abort;
    update({...value,stage:confirmOnly?"confirming":"preparing",error:undefined});
    try{
      let release=existing;
      // A lost complete response must not force another upload.
      if(release){
        try{
          const completed=await api<GameRelease>("/creator/game-builds/"+release.id+"/complete",{method:"POST",signal:abort.signal});
          patch({stage:"queued",gameId:completed.gameId,releaseId:completed.id,sent:completed.bytes,file:undefined});studioChanged();return;
        }catch(error){
          if(confirmOnly||abort.signal.aborted||error instanceof ApiError&&[401,403].includes(error.status))throw error;
        }
      }
      const file=value.file;
      if(!file)throw new Error("FILE_HASH_MISMATCH");
      let ticket:UploadTicket;
      if(release)ticket=await api<UploadTicket>("/creator/game-builds/"+release.id+"/upload-session",{signal:abort.signal});
      else{
        const target=value.target!;
        const payload:CreateRelease={...target,clientRequestId:value.requestId,versionLabel:value.version,fileName:file.name,
          bytes:file.size,sha256:await fileSha256(file),entryPoint:target.platform==="HTML5"?value.entryPoint:null};
        abort.signal.throwIfAborted();
        ticket=await api<UploadTicket>("/creator/game-builds",{method:"POST",body:JSON.stringify(payload),signal:abort.signal});
      }
      release=ticket.release;
      patch({releaseId:release.id,gameId:release.gameId,stage:"uploading"});studioChanged();
      await uploadToDrive(ticket,file,sent=>patch({sent}),abort.signal);
      patch({stage:"confirming"});
      const complete=await api<GameRelease>("/creator/game-builds/"+release.id+"/complete",{method:"POST",signal:abort.signal});
      patch({stage:"queued",gameId:complete.gameId,sent:file.size,file:undefined,error:undefined});
      studioChanged();
    }catch(error){
      patch({stage:abort.signal.aborted?"paused":"failed",error:abort.signal.aborted?undefined:error instanceof Error?error.message:"REQUEST_FAILED"});
      studioChanged();
    }finally{busyRef.current=false;controller.current=null;}
  }
  async function start(target:GameSubmission,file:File,version:string,entryPoint?:string|null){
    const fingerprint=JSON.stringify({target,version,entryPoint,name:file.name,size:file.size,lastModified:file.lastModified});
    let requestId=crypto.randomUUID();
    try{
      const key="gavix:upload-request:"+identity,previous=JSON.parse(sessionStorage.getItem(key)??"null") as {fingerprint:string;id:string}|null;
      if(previous?.fingerprint===fingerprint)requestId=previous.id;
      sessionStorage.setItem(key,JSON.stringify({fingerprint,id:requestId}));
    }catch{/* Storage is optional; the API also enforces idempotency. */}
    await perform({title:target.title,gameId:target.gameId,target,file,version,entryPoint,stage:"preparing",sent:0,total:file.size,requestId,startedAt:Date.now()});
  }
  async function resume(release:GameRelease,file?:File){
    await perform({title:release.title,gameId:release.gameId,releaseId:release.id,file,version:release.versionLabel,entryPoint:release.entryPoint,
      stage:"preparing",sent:0,total:release.bytes,requestId:crypto.randomUUID(),startedAt:Date.now()},release);
  }
  async function confirm(release:GameRelease){
    await perform({title:release.title,gameId:release.gameId,releaseId:release.id,version:release.versionLabel,
      stage:"confirming",sent:0,total:release.bytes,requestId:crypto.randomUUID(),startedAt:Date.now()},release,true);
  }
  async function retry(){
    const current=ref.current;if(!current||busyRef.current)return;
    if(current.releaseId){
      try{
        const release=await api<GameRelease>("/studio/releases/"+current.releaseId);
        await perform(current,release,!current.file);
      }catch(error){patch({stage:"failed",error:error instanceof Error?error.message:"REQUEST_FAILED"});}
    }else await perform(current);
  }
  const value:UploadContextValue={task,busy,start,resume,confirm,pause:()=>controller.current?.abort(),retry:()=>void retry(),
    clear:()=>{if(!busyRef.current){ref.current=undefined;setTask(undefined);}}};
  return <UploadContext.Provider value={value}>{children}<UploadPanel locale={locale}/></UploadContext.Provider>;
}
export function useStudioUpload(){
  const value=useContext(UploadContext);if(!value)throw new Error("StudioUploadProvider required");return value;
}
function UploadPanel({locale}:{locale:Locale}){
  const {task,busy,pause,retry,clear}=useStudioUpload(),[collapsed,setCollapsed]=useState<{key:string;value:boolean}|null>(null);
  const t=studioWords(locale);
  const taskId=task?task.requestId+":"+task.stage:undefined;
  useEffect(()=>{
    if(!taskId)return;
    const minimize=()=>setCollapsed({key:taskId,value:true});
    window.addEventListener("scroll",minimize,{passive:true});
    return()=>window.removeEventListener("scroll",minimize);
  },[taskId]);
  if(!task)return null;
  const compact=collapsed?.key===taskId?collapsed!.value:task.stage==="queued";
  const percent=Math.min(100,Math.floor(task.sent/Math.max(1,task.total)*100));
  return <StudioPortal><aside className="studio-task" aria-label={t.task}>
    <div className="studio-task-heading"><Upload size={18}/><strong>{t[task.stage]}</strong>
      <button className="icon-button" aria-label={compact?t.expand:t.minimize} aria-expanded={!compact} onClick={()=>setCollapsed({key:taskId!,value:!compact})}>{compact?<ChevronUp size={18}/>:<ChevronDown size={18}/>}</button>
      {!busy&&<button className="icon-button" onClick={clear} aria-label={t.close}><X size={18}/></button>}</div>
    <p className="studio-task-title">{task.title} · {task.version}</p>
    {!compact&&<>
      {task.stage==="uploading"&&<><progress max={100} value={percent} aria-label={t.uploading}/><p>{percent}% · {formatBytes(task.sent)} / {formatBytes(task.total)}</p><small>{t.percentHelp}</small></>}
      {busy&&<p className="muted">{t.leaveWarning}</p>}
      {task.stage==="queued"&&<p role="status">{t.received}</p>}
      {task.error&&<p role="alert">{studioError(task.error,locale)}</p>}
      <div className="draft-actions">{busy?<button className="button secondary" onClick={pause}>{t.stop}</button>:
        task.stage!=="queued"&&<button className="button secondary" onClick={retry}>{task.file?t.continueTask:t.confirmReceipt}</button>}
        <Link className="text-link" href={"/"+locale+"/studio"+(task.gameId?"?game="+task.gameId:"")}>{t.viewGame}</Link></div>
    </>}
  </aside></StudioPortal>;
}
