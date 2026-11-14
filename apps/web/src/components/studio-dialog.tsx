"use client";
import { useEffect,useId,useRef,useSyncExternalStore,type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
const subscribe=()=>()=>{};
const clientHost=()=>document.body;
const serverHost=()=>null;

export function StudioPortal({children}:{children:ReactNode}){
  const host=useSyncExternalStore(subscribe,clientHost,serverHost);
  return host?createPortal(children,host):null;
}

/** Only the content scrolls. Native modal focus trapping and Escape stay intact. */
export function StudioDialog({open,onClose,title,closeLabel,footerLabel,description,className="",children}:{
  open:boolean;onClose:()=>void;title:string;closeLabel:string;footerLabel?:string;
  description?:string;className?:string;children:ReactNode;
}){
  const dialog=useRef<HTMLDialogElement>(null),titleId=useId(),descriptionId=useId();
  const host=useSyncExternalStore(subscribe,clientHost,serverHost);
  useEffect(()=>{
    const element=dialog.current;if(!element)return;
    if(open&&!element.open){element.showModal();element.querySelector<HTMLElement>(".studio-dialog-body")?.scrollTo({top:0,behavior:"instant"});}
    else if(!open&&element.open)element.close();
  },[open,host]);
  if(!host)return null;
  return createPortal(<dialog ref={dialog} className={"studio-dialog "+className} aria-labelledby={titleId}
    aria-describedby={description?descriptionId:undefined} onCancel={onClose} onClose={()=>{if(open)onClose();}}
    onClick={event=>{if(event.target!==event.currentTarget)return;const bounds=event.currentTarget.getBoundingClientRect();
      if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)onClose();}}>
    <header className="studio-dialog-header"><div><h2 id={titleId}>{title}</h2>{description&&<p id={descriptionId} className="muted">{description}</p>}</div>
      <button autoFocus type="button" className="button secondary studio-dialog-close" onClick={onClose}><X size={18}/><span>{closeLabel}</span></button></header>
    <div className="studio-dialog-body">{children}</div>
    {footerLabel&&<footer className="studio-dialog-footer"><button type="button" className="button secondary" onClick={onClose}>{footerLabel}</button></footer>}
  </dialog>,host);
}
