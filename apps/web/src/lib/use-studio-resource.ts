"use client";
import { useCallback,useEffect,useState } from "react";
import { api } from "./api";
/** Keep the last successful data visible during polling and network failures. */
export function useStudioResource<T>(path:string|null,interval=5000,hiddenInterval=0){
  const [result,setResult]=useState<{path:string;data:T;at:Date}>();
  const [error,setError]=useState(false);
  const [revision,setRevision]=useState(0);
  const reload=useCallback(()=>setRevision(v=>v+1),[]);
  useEffect(()=>{
    if(!path)return;
    const abort=new AbortController();
    let timer:ReturnType<typeof setTimeout>|undefined;
    let running=false;
    async function read(){
      if(running||abort.signal.aborted)return;
      running=true;
      try{
        const data=await api<T>(path!,{signal:abort.signal});
        if(!abort.signal.aborted){setResult({path:path!,data,at:new Date()});setError(false);}
      }catch{if(!abort.signal.aborted)setError(true);}
      finally{running=false;if(!abort.signal.aborted&&interval>0)timer=setTimeout(tick,document.visibilityState==="hidden"&&hiddenInterval>0?hiddenInterval:interval);}
    }
    function tick(){if(document.visibilityState==="visible"||hiddenInterval>0)void read();else timer=setTimeout(tick,interval);}
    function wake(){if(document.visibilityState==="visible"){clearTimeout(timer);void read();}}
    const changed=()=>{clearTimeout(timer);void read();};
    void read();
    window.addEventListener("online",wake);window.addEventListener("focus",wake);window.addEventListener("gavix:studio-changed",changed);
    document.addEventListener("visibilitychange",wake);
    return()=>{abort.abort();clearTimeout(timer);window.removeEventListener("online",wake);window.removeEventListener("focus",wake);
      window.removeEventListener("gavix:studio-changed",changed);document.removeEventListener("visibilitychange",wake);};
  },[path,interval,hiddenInterval,revision]);
  return {data:result?.path===path?result.data:undefined,updatedAt:result?.path===path?result.at:undefined,error,reload};
}
export function studioChanged(){window.dispatchEvent(new Event("gavix:studio-changed"));}
