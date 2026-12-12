import {serverInfo,versions} from './rpc.mjs';
import {tools} from './tools.mjs';

export const base='https://tools.frameandtether.com';
export const endpoint=base+'/mcp';
export const endpoints={
  '/v1/furniture':'find_furniture',
  '/v1/room-fit':'check_room_fit',
  '/v1/access':'check_delivery_access',
  '/v1/cbm':'calculate_shipping_cbm',
  '/v1/quotes':'compare_furniture_quotes',
  '/v1/brief':'prepare_commission_brief'
};
export const examples={
  find_furniture:{kind:'bench',feature:'arched',language:'en'},
  check_room_fit:{unit:'cm',space:{width:320,depth:260},furniture:{width:185,depth:80},reserve:{left:50,right:50,front:90}},
  check_delivery_access:{unit:'cm',package:{length:185,width:80,height:95},openings:[{width:92,height:210},{width:81,height:205}],clearance:2},
  calculate_shipping_cbm:{unit:'cm',cartons:[{length:120,width:60,height:50,quantity:2,weight:35}]},
  compare_furniture_quotes:{currency:'EUR',quotes:[
    {quantity:2,furniture:1800,packaging:120,shipping:280,installation:0,taxes:0,other:0},
    {quantity:2,furniture:2000,packaging:0,shipping:150,installation:0,taxes:0,other:0}]},
  prepare_commission_brief:{project:'personal',design_id:'arched-upholstered-bench',quantity:1,priorities:['custom_fit','removable_parts']}
};
export const index={
  name:serverInfo.title,version:serverInfo.version,website:serverInfo.websiteUrl,
  mcp:{url:endpoint,transport:'streamable-http',authentication:'none',supportedVersions:versions,tools:tools.map(t=>t.name)},
  endpoints:Object.fromEntries(Object.entries(endpoints).map(([path,name])=>[name,'POST '+base+path])),
  openapi:base+'/openapi.json',examples:base+'/examples.json'
};
export const openapi={
  openapi:'3.1.0',info:{title:serverInfo.title,version:serverInfo.version,
    description:'Read-only furniture planning tools. Use sample or project dimensions only. Omit personal and health information.'},
  servers:[{url:base}],
  paths:Object.fromEntries(Object.entries(endpoints).map(([path,name])=>{
    const {title,description,inputSchema}=tools.find(t=>t.name===name);
    return [path,{post:{operationId:name,summary:title,description,
      requestBody:{required:true,content:{'application/json':{schema:inputSchema,example:examples[name]}}},
      responses:{200:{description:'Tool result',content:{'application/json':{schema:{type:'object',additionalProperties:true}}}},
        400:{description:'Invalid input'},413:{description:'Payload too large'},415:{description:'Use JSON'},429:{description:'Retry later'}}}}];
  }))
};
