import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const rt='C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1123-915-0_26.1123.915.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/@oai/artifact-tool/dist/artifact_tool.mjs';
const {PresentationFile,FileBlob}=await import(pathToFileURL(rt).href);
const file='C:/Users/ALIBI/Desktop/Digital_Attendance_қорғау_ИС-23-1.pptx';
const p=await PresentationFile.importPptx(await FileBlob.load(file));
const dir='C:/Users/ALIBI/Desktop/local-marketplace/local-marketplace/.codex-build/reference-pptx';await fs.mkdir(dir,{recursive:true});
for(let i=0;i<p.slides.items.length;i++){const b=await p.export({slide:p.slides.items[i],format:'png',scale:.5});await fs.writeFile(path.join(dir,`slide-${String(i+1).padStart(2,'0')}.png`),new Uint8Array(await b.arrayBuffer()));}
console.log('slides',p.slides.items.length);
