import { inspectArchive } from "./archive-preflight";
self.onmessage=async(event:MessageEvent<{file:File;html5:boolean}>)=>{
  try{self.postMessage({report:await inspectArchive(event.data.file,event.data.html5)});}
  catch(error){self.postMessage({error:error instanceof Error&&/^(HTML5_|ZIP_)/.test(error.message)?error.message:"HTML5_CORRUPT_ARCHIVE"});}
};
