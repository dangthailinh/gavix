"use client";
import { useEffect,useState } from "react";
import type { ArchiveReport } from "./archive-preflight";
export function useArchiveCheck(file:File|undefined,html5:boolean){
  const [result,setResult]=useState<{file:File;html5:boolean;report?:ArchiveReport;error?:string}>();
  useEffect(()=>{
    if(!file)return;
    const worker=new Worker(new URL("./archive-worker.ts",import.meta.url),{type:"module"});
    worker.onmessage=(event:MessageEvent<{report?:ArchiveReport;error?:string}>)=>{setResult({file,html5,...event.data});worker.terminate();};
    worker.onerror=()=>{setResult({file,html5,error:"HTML5_CORRUPT_ARCHIVE"});worker.terminate();};
    worker.postMessage({file,html5});
    return()=>worker.terminate();
  },[file,html5]);
  const current=result?.file===file&&result?.html5===html5?result:undefined;
  return {report:current?.report,error:current?.error,checking:Boolean(file&&!current)};
}
