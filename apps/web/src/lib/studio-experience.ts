import type { components } from "@gavix/api-contract";
import type { Locale } from "./i18n";
import { studioWords } from "./studio-experience-i18n";
import type { GameRelease } from "./drive-upload";
export type Presentation=components["schemas"]["GamePresentation"];
export type StudioGame=components["schemas"]["StudioGame"];
export type StudioGamePage=components["schemas"]["StudioGamePage"];
export type StudioUsage=components["schemas"]["StudioUsage"];
export type StudioEvent=components["schemas"]["StudioEvent"];
export type StudioEvents=components["schemas"]["StudioEvents"];
export const emptyPresentation=():Presentation=>({instructions:"",changelog:"",devices:[],coverId:null,screenshotIds:[]});
export function formatBytes(bytes:number){
  if(bytes<1024)return bytes+" B";
  if(bytes<1048576)return (bytes/1024).toFixed(1)+" KiB";
  if(bytes<1073741824)return (bytes/1048576).toFixed(1)+" MiB";
  return (bytes/1073741824).toFixed(2)+" GiB";
}
export function stateLabel(state:string,reason:string|null|undefined,locale:Locale){
  const t=studioWords(locale);
  if(["DELETED","DELETE_PENDING","REJECTED"].includes(state))return reason==="WITHDRAWN"?t.withdrawn:t.needsFix;
  return ({DRAFT:t.draft,CREATING:t.preparing,UPLOADING:t.uploading,QUEUED:t.waiting,SCANNING:t.scanning,
    AWAITING_REVIEW:t.reviewing,PUBLISHING:t.publishing,PUBLISHED:t.published} as Record<string,string>)[state]??state;
}
export const isProcessing=(state:string)=>["CREATING","UPLOADING","QUEUED","SCANNING","PUBLISHING"].includes(state);
export function isStalled(build:GameRelease,now=Date.now()){
  return ["QUEUED","SCANNING","PUBLISHING"].includes(build.state)&&now-Date.parse(build.updatedAt??build.createdAt)>12*60*1000;
}
export function entryPath(value?:string|null){
  const path=value??"index.html";
  if(path.length>240||!path.toLowerCase().endsWith(".html")||path.split("/").some(p=>!/^[-\w][-\w. ]{0,99}$/.test(p)||/[. ]$/.test(p)))return null;
  return path.split("/").map(encodeURIComponent).join("/");
}
