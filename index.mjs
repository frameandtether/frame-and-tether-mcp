import {widget} from './widgets.mjs';
import {plain,InputError} from './schema.mjs';
import {execute} from './tools.mjs';
import {handleRpc,rpcError,serverInfo} from './rpc.mjs';
import {base,index,endpoints,examples,openapi} from './api.mjs';
import {landing} from './landing.mjs';

const maxBytes=65536;
const trusted=new Set([base,serverInfo.websiteUrl,'https://www.frameandtether.com','https://chatgpt.com','https://claude.ai']);
function allowed(origin) {
  return trusted.has(origin) || /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:[0-9]{1,5})?$/.test(origin);
}
async function readBody(request) {
  if(Number(request.headers.get('content-length'))>maxBytes) return;
  if(!request.body)throw new SyntaxError();
  const reader=request.body.getReader();
  const buf=new Uint8Array(maxBytes);
  let length=0;
  while(true) {
    const {done,value}=await reader.read();
    if(done)break;
    if(length+value.length>maxBytes) {
      await reader.cancel();
      return;
    }
    buf.set(value,length);
    length+=value.length;
  }
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,length)));
}

async function route(request,env,path,isRpc) {
  const {method,headers}=request;
  const fail=(status,message,code=-32600)=>isRpc?rpcError(status,code,message):Response.json({error:message},{status});
  const isTool=Object.hasOwn(endpoints,path);
  const read=path.startsWith('/widgets/')||['/','/widgets','/privacy','/openapi.json','/examples.json','/health'].includes(path);
  if(!read && !isTool && !isRpc)return fail(404,'Unknown path. See '+base+'/');
  const allow=read?'GET, HEAD, OPTIONS':'POST, OPTIONS';
  if(method==='OPTIONS')return new Response(null,{status:204,headers:{
    Allow:allow,'Access-Control-Allow-Methods':allow,'Access-Control-Max-Age':'600',
    'Access-Control-Allow-Headers':'Accept, Content-Type, MCP-Protocol-Version, MCP-Session-Id, Mcp-Method, Mcp-Name, Last-Event-ID, Authorization'
  }});
  if(read && (method==='GET' || method==='HEAD')) {
    if(path.startsWith('/widgets/'))return widget(path.slice(9));
    if(path==='/privacy'||path==='/widgets')return landing(path);
    if(path==='/health')return Response.json({status:'ok',version:serverInfo.version,tools:index.mcp.tools.length});
    if(path==='/openapi.json')return Response.json(openapi);
    if(path==='/examples.json')return Response.json(examples);
    if(headers.get('Accept')?.includes('text/html'))return landing();
    return Response.json(index);
  }
  if(read || method!=='POST') {
    const response=fail(405,read?'Use GET.':'Send a JSON POST request. For browser setup and examples open '+base+'/');
    response.headers.set('Allow',allow);
    return response;
  }
  const hit=await env.TOOL_LIMIT.limit({key:headers.get('CF-Connecting-IP') || 'local'});
  if(!hit.success) {
    const response=fail(429,'Too many requests. Retry in one minute.',-32000);
    response.headers.set('Retry-After','60');
    return response;
  }
  if(headers.get('Content-Type')?.split(';')[0].trim().toLowerCase()!=='application/json')
    return fail(415,'Use application/json.');
  let data;
  try {data=await readBody(request);}
  catch {return fail(400,'Invalid JSON.',-32700);}
  if(data===undefined)return fail(413,'Request exceeds 64 KiB.');
  if(isRpc)return handleRpc(request,data);
  if(!plain(data))return fail(400,'Expected a JSON object.');
  try {return Response.json(execute(endpoints[path],data));}
  catch(e) {
    if(e instanceof InputError)return fail(400,e.message);
    throw e;
  }
}
export default {
  async fetch(request,env) {
    const path=new URL(request.url).pathname;
    const isRpc=path==='/mcp' || path==='/mcp/';
    const origin=request.headers.get('Origin');
    const denied=origin!==null && !allowed(origin);
    let response;
    try {
      response=denied?new Response('Origin forbidden.',{status:403}):await route(request,env,path,isRpc);
    } catch {
      response=isRpc?rpcError(500,-32603,'Internal error.'):Response.json({error:'Internal error.'},{status:500});
    }
    const h=response.headers;
    if(!denied && origin)h.set('Access-Control-Allow-Origin',origin);
    h.set('Vary','Origin, Accept');
    h.set('X-Content-Type-Options','nosniff');
    h.set('Referrer-Policy','no-referrer');
    h.set('Cache-Control','no-store');
    return request.method==='HEAD'?new Response(null,{status:response.status,headers:h}):response;
  }
};
