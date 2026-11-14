export type ArchiveReport={sha256:string;entries:number;expandedBytes:number;htmlFiles:string[];defaultEntry:string|null;externalReferences:boolean};
const allowed=new Set("html js mjs css json png jpg jpeg gif webp svg ico ogg mp3 wav mp4 webm woff woff2 ttf wasm data bin txt".split(" "));
const crcTable=Uint32Array.from({length:256},(_,n)=>{let c=n;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0;});
const reject=(code="CORRUPT_ARCHIVE"):never=>{throw new Error("HTML5_"+code);};
async function sha256(buffer:ArrayBuffer){const hash=await crypto.subtle.digest("SHA-256",buffer);return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,"0")).join("");}
export async function inspectArchive(file:File,html5:boolean):Promise<ArchiveReport>{
  if(!file.name.toLowerCase().endsWith(".zip")||file.size===0||file.size>104857600)throw new Error("ZIP_REQUIRED");
  const buffer=await file.arrayBuffer(),view=new DataView(buffer);
  let end=-1;
  for(let i=buffer.byteLength-22;i>=Math.max(0,buffer.byteLength-65557);i--){
    if(view.getUint32(i,true)===0x06054b50&&i+22+view.getUint16(i+20,true)===buffer.byteLength){end=i;break;}
  }
  if(end<0)reject();
  const count=view.getUint16(end+10,true),size=view.getUint32(end+12,true),start=view.getUint32(end+16,true);
  if(view.getUint16(end+4,true)||view.getUint16(end+6,true)||count!==view.getUint16(end+8,true)||!count||(html5&&count>2048)||start+size!==end)reject();
  // Native builds are downloaded, not extracted into the HTML5 gateway. Do not impose
  // HTML5 path/extension/per-file limits on executables and native resource packages.
  if(!html5){
    let cursor=start,expandedBytes=0;
    for(let i=0;i<count;i++){
      if(cursor+46>end||view.getUint32(cursor,true)!==0x02014b50)reject();
      expandedBytes+=view.getUint32(cursor+24,true);
      cursor+=46+view.getUint16(cursor+28,true)+view.getUint16(cursor+30,true)+view.getUint16(cursor+32,true);
      if(cursor>end)reject();
    }
    if(cursor!==end)reject();
    return {sha256:await sha256(buffer),entries:count,expandedBytes,htmlFiles:[],defaultEntry:null,externalReferences:false};
  }
  const names=new Set<string>(),htmlFiles:string[]=[];
  let cursor=start,expandedBytes=0,externalReferences=false;
  for(let i=0;i<count;i++){
    if(cursor+46>end||view.getUint32(cursor,true)!==0x02014b50)reject();
    const flags=view.getUint16(cursor+8,true),method=view.getUint16(cursor+10,true),crc=view.getUint32(cursor+16,true);
    const compressed=view.getUint32(cursor+20,true),expanded=view.getUint32(cursor+24,true),nameLength=view.getUint16(cursor+28,true);
    const extra=view.getUint16(cursor+30,true),comment=view.getUint16(cursor+32,true),offset=view.getUint32(cursor+42,true);
    const mode=view.getUint32(cursor+38,true)>>>16;
    if(cursor+46+nameLength+extra+comment>end||(flags&1)||![0,8].includes(method)||(mode&0xf000)===0xa000)reject();
    const name=new TextDecoder("utf-8",{fatal:true}).decode(new Uint8Array(buffer,cursor+46,nameLength));
    if(!name||name.includes("\\")||name.startsWith("/")||name.split("/").some(p=>p===".."||p==="."))reject("UNSAFE_PATH");
    if(names.has(name.toLowerCase()))reject("DUPLICATE_PATH");names.add(name.toLowerCase());
    const folder=name.endsWith("/"),path=folder?name.slice(0,-1):name;
    if(html5&&(path.length>240||path.split("/").some(p=>!/^[-\w][-\w. ]{0,99}$/.test(p)||/[. ]$/.test(p)||/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\..*)?$/i.test(p))))reject("UNSAFE_PATH");
    if(html5&&!folder&&!allowed.has(name.split(".").pop()!.toLowerCase()))reject("UNSAFE_EXTENSION");
    expandedBytes+=expanded;
    if(expandedBytes>256*1048576||expanded>32*1048576||expanded>Math.max(1,compressed)*100)reject("ARCHIVE_LIMIT");
    if(offset+30>start||view.getUint32(offset,true)!==0x04034b50)reject();
    const localName=view.getUint16(offset+26,true),localExtra=view.getUint16(offset+28,true),dataStart=offset+30+localName+localExtra;
    if(dataStart+compressed>start)reject();
    const localPath=new TextDecoder("utf-8",{fatal:true}).decode(new Uint8Array(buffer,offset+30,localName));
    if(localPath!==name||view.getUint16(offset+8,true)!==method)reject();
    if(!folder){
      const bytes=new Uint8Array(buffer,dataStart,compressed);
      const stream=new Blob([bytes]).stream();
      const reader=(method===8?stream.pipeThrough(new DecompressionStream("deflate-raw")):stream).getReader();
      const isHtml=name.toLowerCase().endsWith(".html");
      if(isHtml)htmlFiles.push(name);
      let actual=0,checksum=0xffffffff,html="";
      const decoder=new TextDecoder();
      try{
        for(;;){
          const {done,value}=await reader.read();if(done)break;
          actual+=value.length;if(actual>expanded||actual>32*1048576)reject("ARCHIVE_LIMIT");
          for(const byte of value)checksum=crcTable[(checksum^byte)&255]^(checksum>>>8);
          if(isHtml&&html.length<2*1048576)html+=decoder.decode(value,{stream:true});
        }
      }finally{await reader.cancel().catch(()=>{});}
      if(actual!==expanded||((checksum^0xffffffff)>>>0)!==crc)reject();
      if(isHtml&&/(?:src|href)\s*=\s*["']\s*(?:https?:)?\/\/|(?:fetch|import)\s*\(\s*["']https?:\/\//i.test(html))externalReferences=true;
    }
    cursor+=46+nameLength+extra+comment;
  }
  if(cursor!==end)reject();
  if(html5&&!htmlFiles.length)reject("ENTRY_NOT_FOUND");
  return {sha256:await sha256(buffer),entries:count,expandedBytes,htmlFiles,
    defaultEntry:htmlFiles.includes("index.html")?"index.html":htmlFiles.length===1?htmlFiles[0]:null,externalReferences};
}
