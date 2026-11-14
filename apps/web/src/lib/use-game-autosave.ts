"use client";
import { useEffect,useEffectEvent,useRef,useState } from "react";
import { draftMetadata,saveGameDraft,type DraftMetadata,type SavedGameDraft } from "./game-drafts";
import { studioChanged } from "./use-studio-resource";
import { emptyPresentation } from "./studio-experience";
const fingerprint=(value:DraftMetadata)=>JSON.stringify({...value,title:value.title.trim(),description:value.description.trim(),
  category:value.categories[0]??value.category,presentation:value.presentation??emptyPresentation()});
export function validMetadata(value:DraftMetadata){
  return value.title.trim().length>=2&&value.title.trim().length<=80&&value.description.trim().length>=10
    &&value.description.trim().length<=2000&&value.categories.length>0;
}
export function useGameAutosave(initial:SavedGameDraft|undefined,leaveMessage:string){
  const [metadata,setMetadata]=useState(()=>draftMetadata(initial)),[saved,setSaved]=useState(initial);
  const [saving,setSaving]=useState(false),[error,setError]=useState("");
  const latest=useRef(metadata),current=useRef(initial),active=useRef(true),flight=useRef<Promise<SavedGameDraft|undefined>|null>(null);
  const creation=useRef<{id:string;metadata:DraftMetadata}|null>(null);
  const failure=useRef("");
  const dirty=fingerprint(metadata)!==fingerprint(draftMetadata(saved));
  useEffect(()=>{active.current=true;return()=>{active.current=false;};},[]);
  function change(next:DraftMetadata){latest.current=next;setMetadata(next);if(error!=="DRAFT_VERSION_CONFLICT")setError("");}
  async function flush():Promise<SavedGameDraft|undefined>{
    if(flight.current){const result=await flight.current;if(!result)return undefined;return flush();}
    const snapshot=latest.current;
    if(!validMetadata(snapshot)||failure.current==="DRAFT_VERSION_CONFLICT")return undefined;
    if(fingerprint(snapshot)===fingerprint(draftMetadata(current.current)))return current.current;
    setSaving(true);setError("");failure.current="";
    const operation=(async()=>{
      try{
        let result:SavedGameDraft;
        if(!current.current){
          creation.current??={id:crypto.randomUUID(),metadata:snapshot};
          result=await saveGameDraft(creation.current.metadata,creation.current.id);
          creation.current=null;
        }else result=await saveGameDraft(snapshot,crypto.randomUUID(),current.current);
        current.current=result;
        if(active.current){setSaved(result);if(latest.current===snapshot&&JSON.stringify(snapshot)===JSON.stringify(draftMetadata(result))){latest.current=draftMetadata(result);setMetadata(latest.current);}}
        studioChanged();return result;
      }catch(ex){failure.current=ex instanceof Error?ex.message:"REQUEST_FAILED";if(active.current)setError(failure.current);return undefined;}
      finally{flight.current=null;if(active.current)setSaving(false);}
    })();
    flight.current=operation;
    return operation;
  }
  const autosave=useEffectEvent(()=>void flush());
  useEffect(()=>{
    if(!dirty||error||!validMetadata(metadata))return;
    const timer=setTimeout(()=>autosave(),1500);return()=>clearTimeout(timer);
  },[metadata,dirty,error]);
  useEffect(()=>{
    if(!dirty)return;
    const guard=(event:BeforeUnloadEvent)=>event.preventDefault();
    const navigation=(event:MouseEvent)=>{
      const link=event.target instanceof Element?event.target.closest<HTMLAnchorElement>("a[href]"):null;
      if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||link.target==="_blank")return;
      const destination=new URL(link.href,location.href);
      if(destination.origin===location.origin&&destination.pathname===location.pathname&&destination.search===location.search)return;
      if(!window.confirm(leaveMessage)){event.preventDefault();event.stopPropagation();}
    };
    window.addEventListener("beforeunload",guard);document.addEventListener("click",navigation,true);
    return()=>{window.removeEventListener("beforeunload",guard);document.removeEventListener("click",navigation,true);};
  },[dirty,leaveMessage]);
  return {metadata,change,current:saved,saving,error,dirty,flush,lastError:()=>failure.current};
}
