"use client";
import { useId,useRef,useState } from "react";
import { Upload } from "lucide-react";
import { formatBytes } from "@/lib/studio-experience";

export function StudioFileDropzone({label,prompt,chooseLabel,help,accept,multiple=false,disabled=false,name,files=[],className="",onFiles}:{
  label:string;prompt:string;chooseLabel:string;help?:string;accept:string;multiple?:boolean;disabled?:boolean;name?:string;
  files?:File[];className?:string;onFiles:(files:File[])=>void;
}){
  const input=useRef<HTMLInputElement>(null),depth=useRef(0),id=useId(),[dragging,setDragging]=useState(false);
  return <div className={"studio-file-dropzone "+className+(dragging&&!disabled?" is-dragging":"")} aria-disabled={disabled}
    onDragEnter={event=>{event.preventDefault();if(!disabled&&event.dataTransfer.types.includes("Files")){depth.current++;setDragging(true);}}}
    onDragOver={event=>{event.preventDefault();event.dataTransfer.dropEffect=disabled?"none":"copy";}}
    onDragLeave={event=>{event.preventDefault();depth.current=Math.max(0,depth.current-1);if(!depth.current)setDragging(false);}}
    onDrop={event=>{event.preventDefault();event.stopPropagation();depth.current=0;setDragging(false);if(!disabled&&event.dataTransfer.files.length)onFiles(Array.from(event.dataTransfer.files));}}>
    <Upload size={24} aria-hidden="true"/><label htmlFor={id}>{label}</label><p className="muted">{prompt}</p>
    <input ref={input} id={id} className="studio-file-input" tabIndex={-1} aria-label={label} aria-describedby={help?id+"-help":undefined}
      name={name} type="file" accept={accept} multiple={multiple} disabled={disabled}
      onChange={event=>{const selected=Array.from(event.target.files??[]);event.target.value="";if(selected.length)onFiles(selected);}}/>
    <button type="button" className="button secondary" disabled={disabled} onClick={()=>input.current?.click()}>{chooseLabel}</button>
    {help&&<small id={id+"-help"} className="muted">{help}</small>}
    {files.length>0&&<ul className="studio-selected-files" aria-live="polite">{files.map((file,index)=><li key={index}><span>{file.name}</span> · {formatBytes(file.size)}</li>)}</ul>}
  </div>;
}
