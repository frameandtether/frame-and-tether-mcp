import {documents,catalogDate} from './studio.mjs';
import directory from './directory.mjs';
import {execute} from './tools.mjs';

const pdf='application/pdf',xlsx='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const refs=new Map();
const media='application/json';
function add(uri,name,mimeType,load){
  refs.set(uri,{info:{uri,name,mimeType},load});
}
// The only network reads are fixed, public files generated from the 13 locale codes.
// Never accept the request URI as a fetch target or forward headers to the website.
async function publicFile(url,mime){
  const response=await fetch(url,{redirect:'manual',signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw new Error('Unavailable document');
  const bytes=new Uint8Array(await response.arrayBuffer());
  if(bytes.length>2097152 || (mime===pdf ? String.fromCharCode(...bytes.slice(0,5))!=='%PDF-' :
      bytes[0]!==0x50 || bytes[1]!==0x4b))throw new Error('Invalid document');
  let raw='';
  for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return {blob:btoa(raw)};
}
for (const language of Object.keys(directory.languages)){
  for(const doc of documents(language)){
    const mime=doc.format==='pdf'?pdf:xlsx;
    add(doc.url,language+' · '+doc.title,mime,()=>publicFile(doc.url,mime));
  }
  for(const [section,tool] of Object.entries({catalog:'find_furniture',materials:'compare_materials',studies:'find_design_studies',
    privacy:'get_privacy_options',shipping:'get_shipping_information',journal:'search_knowledge_base','open-plans':'get_open_plans'})){
    add('frameandtether://public/'+language+'/'+section,language+' · '+section,media,()=>({
      text:JSON.stringify({catalog_updated:catalogDate,...execute(tool,{language})})}));
  }
}
export const resourceList=[...refs.values()].map(row=>row.info);
export async function readResource(uri){
  const row=refs.get(uri);
  if(!row)return null;
  return {uri,mimeType:row.info.mimeType,...await row.load()};
}
