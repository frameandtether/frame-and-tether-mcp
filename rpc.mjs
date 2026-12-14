import {resourceList,readResource} from './resources.mjs';
import {tools,hasTool,execute} from './tools.mjs';
import {InputError,plain} from './schema.mjs';

export const serverInfo={name:'frame-tether-tools',title:'Frame & Tether Furniture Tools',version:'2.0.0',websiteUrl:'https://frameandtether.com'};
export const instructions='Plan a custom furniture project with Frame & Tether. Explore the localized catalog, design studies, journal, material options and public forms. Label renderings and studies accurately. Availability and sampling are confirmed individually. Never promise anonymity. Browse reference designs, check dimensions and packing, compare supplied quotes and prepare a draft inquiry. Use the visitor’s language for the explanation. Confirm measurements, handling and final quotes with the studio. Never send contact details, health information or attachments. No tool places an order or sends a message.';
const modernVersion='2026-07-28';
const legacy=['2025-11-25','2025-06-18','2025-03-26'];
export const versions=[modernVersion,...legacy];
const metaKey='io.modelcontextprotocol/';
const cache={ttlMs:300000,cacheScope:'public'};
const capabilities={tools:{},resources:{}};
export function rpcError(status,code,message,id,data) {
  return Response.json({jsonrpc:'2.0',id,error:{code,message,data}},{status});
}
export async function handleRpc(request,body) {
  if(!plain(body) || body.jsonrpc!=='2.0' || typeof body.method!=='string' || !body.method ||
    ('id' in body && !Number.isSafeInteger(body.id) && typeof body.id!=='string') || 'result' in body || 'error' in body)
    return rpcError(400,-32600,'Expected one JSON-RPC 2.0 request or notification.');
  const {method,id,params={}}=body;
  const errors=(status,code,message,data)=>rpcError(status,code,message,id,data);
  if(!plain(params))return errors(400,-32602,'Expected an object for params.');
  const h=request.headers;
  const version=h.get('MCP-Protocol-Version');
  const meta=params._meta??{};
  const requested=meta[metaKey+'protocolVersion'];
  const modern=version===modernVersion || requested===modernVersion || method==='server/discover';
  if(version!==null && !versions.includes(version))
    return errors(400,-32022,'Unsupported protocol version.',{supported:versions,requested:version.slice(0,64)});
  if(modern) {
    if(version!==modernVersion || requested!==version || h.get('Mcp-Method')!==method ||
       (method==='tools/call' && (!params.name || h.get('Mcp-Name')!==params.name)))
      return errors(400,-32020,'Request metadata headers are missing or inconsistent.');
    const client=meta[metaKey+'clientInfo'];
    if(!plain(client) || typeof client.name!=='string' || typeof client.version!=='string' || !plain(meta[metaKey+'clientCapabilities']))
      return errors(400,-32602,'Supply clientInfo and clientCapabilities in request metadata.');
  }
  if(id===undefined) {
    if(!method.startsWith('notifications/'))return errors(400,-32600,'A request ID is required.');
    return new Response(null,{status:202});
  }
  const ok=data=>Response.json({jsonrpc:'2.0',id,result:modern?
    {resultType:'complete',_meta:{[metaKey+'serverInfo']:serverInfo},...data}:data});
  if(method==='server/discover')
    return ok({supportedVersions:versions,capabilities,instructions,...cache});
  if(method==='initialize' && !modern)
    return ok({protocolVersion:legacy.includes(params.protocolVersion)?params.protocolVersion:legacy[0],capabilities,serverInfo,instructions});
  if(method==='ping')return ok({});
  if(method==='resources/templates/list')return ok({resourceTemplates:[]});
  if(method==='resources/list'){
    const start=params.cursor===undefined?0:Number(params.cursor);
    if(params.cursor!==undefined && (typeof params.cursor!=='string'||String(start)!==params.cursor||
      !Number.isSafeInteger(start)||start<=0||start>=resourceList.length||start%39!==0))
      return errors(modern?400:200,-32602,'Invalid resource cursor.');
    const next=start+39;
    return ok({resources:resourceList.slice(start,next),...(next<resourceList.length?{nextCursor:String(next)}:{})});
  }
  if(method==='resources/read'){
    if(typeof params.uri!=='string')return errors(modern?400:200,-32602,'Supply a resource URI.');
    try {
      const entry=await readResource(params.uri);
      if(!entry)return errors(modern?404:200,-32002,'Unknown public resource.');
      return ok({contents:[entry]});
    } catch {return errors(modern?503:200,-32603,'Public document temporarily unavailable.');}
  }
  if(method==='tools/list') {
    if(params.cursor)return errors(modern?400:200,-32602,'Invalid cursor. Omit cursor to retrieve every tool.');
    return ok(modern?{tools,...cache}:{tools});
  }
  if(method==='tools/call') {
    if(!hasTool(params.name))return errors(modern?400:200,-32602,'Unknown tool. Call tools/list for available names.');
    try {
      const output=execute(params.name,params.arguments===undefined?{}:params.arguments);
      return ok({content:[{type:'text',text:JSON.stringify(output)}],isError:false,
        ...(version==='2025-03-26'?{}:{structuredContent:output})});
    } catch(e) {
      if(!(e instanceof InputError))throw e;
      return ok({content:[{type:'text',text:e.message}],isError:true});
    }
  }
  return errors(modern?404:200,-32601,'Method not found.');
}
