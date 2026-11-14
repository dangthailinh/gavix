"use client";
import { useEffect,useRef,useState } from "react";
import Link from "next/link";
import { Bell,X } from "lucide-react";
import { useAuth } from "./auth-provider";
import { api } from "@/lib/api";
import type { Locale } from "@/lib/i18n";
import { studioWords } from "@/lib/studio-experience-i18n";
import { stateLabel,type StudioEvent,type StudioEvents } from "@/lib/studio-experience";
import { useStudioResource } from "@/lib/use-studio-resource";
import { StudioDialog,StudioPortal } from "./studio-dialog";

export function StudioNotifications({locale}:{locale:Locale}){
  const {session}=useAuth();
  return session?.authenticated&&session.user?<Notifications key={session.user.id} identity={session.user.id} locale={locale}/>:null;
}
function Notifications({identity,locale}:{identity:string;locale:Locale}){
  const t=studioWords(locale),[before,setBefore]=useState("0");
  const latest=useStudioResource<StudioEvents>("/studio/notifications",10000,30000);
  const history=useStudioResource<StudioEvents>(before!=="0"?"/studio/notifications?before="+before:null,0);
  const displayed=before==="0"?latest:history;
  const [toast,setToast]=useState<StudioEvent>();
  const [permission,setPermission]=useState(""),[busy,setBusy]=useState(false),[error,setError]=useState(false);
  const seen=useRef<bigint|null>(null);
  const [open,setOpen]=useState(false);
  useEffect(()=>{
    const data=latest.data;if(!data)return;
    const newest=BigInt(data.items[0]?.id??"0"),previous=seen.current;seen.current=newest;
    if(previous===null)return;
    const event=data.items.find(e=>BigInt(e.id)>previous&&!e.read);
    if(!event)return;
    setToast(event);
    try{
      if(document.visibilityState==="hidden"&&"Notification" in window&&Notification.permission==="granted"&&localStorage.getItem("gavix:notify:"+identity)==="yes"){
        new Notification(event.title+" · "+event.versionLabel,{body:stateLabel(event.state,event.reason,locale),tag:"gavix:"+event.id});
      }
    }catch{/* Notifications in the page remain available. */}
  },[latest.data,identity,locale]);
  useEffect(()=>{
    if(!toast)return;
    const dismiss=()=>setToast(undefined),timer=setTimeout(dismiss,8000);
    window.addEventListener("scroll",dismiss,{passive:true});
    return()=>{clearTimeout(timer);window.removeEventListener("scroll",dismiss);};
  },[toast]);
  async function markRead(){
    const id=displayed.data?.items[0]?.id;if(!id)return;
    setBusy(true);setError(false);
    try{await api("/studio/notifications/read",{method:"POST",body:JSON.stringify({throughId:id})});latest.reload();history.reload();}
    catch{setError(true);}finally{setBusy(false);}
  }
  async function enableNotifications(){
    if(!("Notification" in window)){setPermission(t.notificationUnsupported);return;}
    const result=await Notification.requestPermission();
    setPermission(result==="granted"?t.notificationsOn:t.permissionDenied);
    if(result==="granted")try{localStorage.setItem("gavix:notify:"+identity,"yes");}catch{/* Optional preference. */}
  }
  return <div className="studio-notifications">
    <button className="icon-button notification-bell" aria-label={t.notifications+(latest.data?.unreadCount?" ("+latest.data.unreadCount+")":"")}
      onClick={()=>{setBefore("0");setToast(undefined);latest.reload();setOpen(true);}}><Bell size={19}/>{Boolean(latest.data?.unreadCount)&&<span className="notification-count">{Math.min(99,latest.data!.unreadCount)}</span>}</button>
    <StudioDialog open={open} onClose={()=>setOpen(false)} title={t.notifications} closeLabel={t.close} className="notification-dialog">
      <div className="draft-actions"><button className="button secondary" disabled={busy||!displayed.data?.items.length} onClick={()=>void markRead()}>{t.markRead}</button>
        <button className="button ghost" onClick={()=>void enableNotifications()}>{t.desktopNotifications}</button></div>
      {permission&&<p role="status">{permission}</p>}
      {(displayed.error||error)&&<p role="alert">{t.offline}<button className="text-link" onClick={displayed.reload}>{t.retry}</button></p>}
      {!displayed.data&&!displayed.error&&<p role="status">{t.refreshing}</p>}
      {displayed.data?.items.length===0&&<p>{t.emptyNotifications}</p>}
      <ol className="notification-list">{displayed.data?.items.map(event=><li key={event.id} className={event.read?"":"is-unread"}>
        <Link onClick={()=>setOpen(false)} href={"/"+locale+"/studio?game="+event.gameId+"&release="+event.releaseId}>
          <strong>{event.title} · {event.versionLabel}</strong><span>{stateLabel(event.state,event.reason,locale)}</span>
          <time dateTime={event.createdAt}>{new Date(event.createdAt).toLocaleString(locale)}</time>
        </Link></li>)}</ol>
      {displayed.data?.hasMore&&<button className="button secondary" onClick={()=>setBefore(displayed.data!.items.at(-1)!.id)}>{t.older}</button>}
    </StudioDialog>
    {toast&&<StudioPortal><div className="studio-toast" role="status"><Bell size={18}/><div><strong>{toast.title} · {toast.versionLabel}</strong><p>{stateLabel(toast.state,toast.reason,locale)}</p>
      <Link href={"/"+locale+"/studio?game="+toast.gameId+"&release="+toast.releaseId} onClick={()=>setToast(undefined)}>{t.viewGame}</Link></div>
      <button className="icon-button" aria-label={t.close} onClick={()=>setToast(undefined)}><X size={18}/></button></div></StudioPortal>}
  </div>;
}
