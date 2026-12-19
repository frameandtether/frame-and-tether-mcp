import {catalogDate} from './studio.mjs';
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
  '/v1/brief':'prepare_commission_brief',
  '/v1/products/details':'get_product_details',
  '/v1/recommend':'recommend_furniture',
  '/v1/studies':'find_design_studies',
  '/v1/materials':'compare_materials',
  '/v1/customization':'explore_customization',
  '/v1/privacy':'get_privacy_options',
  '/v1/shipping':'get_shipping_information',
  '/v1/process':'get_commission_process',
  '/v1/journal':'search_knowledge_base',
  '/v1/documents':'get_project_documents',
  '/v1/open-plans':'get_open_plans'
};
export const examples={
  find_furniture:{kind:'bench',feature:'arched',language:'en'},
  check_room_fit:{unit:'cm',space:{width:320,depth:260},furniture:{width:185,depth:80},reserve:{left:50,right:50,front:90}},
  check_delivery_access:{unit:'cm',package:{length:185,width:80,height:95},openings:[{width:92,height:210},{width:81,height:205}],clearance:2},
  calculate_shipping_cbm:{unit:'cm',cartons:[{length:120,width:60,height:50,quantity:2,weight:35}]},
  compare_furniture_quotes:{currency:'EUR',quotes:[
    {quantity:2,furniture:1800,packaging:120,shipping:280,installation:0,taxes:0,other:0},
    {quantity:2,furniture:2000,packaging:0,shipping:150,installation:0,taxes:0,other:0}]},
  prepare_commission_brief:{project:'personal',design_id:'arched-upholstered-bench',quantity:1,priorities:['custom_fit','removable_parts']},
  get_product_details:{design_id:'burgundy-upholstered-chair',language:'en'},
  recommend_furniture:{room:'bedroom',priorities:['compact_storage','discreet_appearance'],limit:2},
  find_design_studies:{project_type:'private-residences'},
  compare_materials:{materials:['genuine_leather','synthetic_leather','microfiber_leather']},
  explore_customization:{design_id:'arched-upholstered-bench'},
  get_privacy_options:{topic:'packaging'},
  get_shipping_information:{language:'en'},
  get_commission_process:{stage:'drawing'},
  search_knowledge_base:{query:'privacy',limit:4},
  get_project_documents:{document:'quotation'},
  get_open_plans:{plan_id:'foldable-4040-stealth-bench',include_bom:true,language:'en'}
};
export const index={
  catalog_updated:catalogDate,source_code:'https://github.com/frameandtether/frame-and-tether-mcp',
  privacy_policy:base+'/privacy',widgets:base+'/widgets',name:serverInfo.title,version:serverInfo.version,website:serverInfo.websiteUrl,
  llms_txt:'https://frameandtether.com/llms.txt',llms_full_txt:'https://frameandtether.com/llms-full.txt',
  open_plans:'https://frameandtether.com/open-plans',
  mcp:{url:endpoint,transport:'streamable-http',authentication:'none',supportedVersions:versions,tools:tools.map(t=>t.name)},
  endpoints:Object.fromEntries(Object.entries(endpoints).map(([path,name])=>[name,'POST '+base+path])),
  openapi:base+'/openapi.json',examples:base+'/examples.json'
};
export const openapi={
  openapi:'3.1.0',info:{title:serverInfo.title,version:serverInfo.version,
    description:'Read-only furniture planning tools. Use sample or project dimensions only. Omit personal and health information.'},
  servers:[{url:base}],
  paths:Object.fromEntries(Object.entries(endpoints).map(([path,name])=>{
    const {title,description,inputSchema,outputSchema}=tools.find(t=>t.name===name);
    return [path,{post:{operationId:name,summary:title,description,
      requestBody:{required:true,content:{'application/json':{schema:inputSchema,example:examples[name]}}},
      responses:{200:{description:'Tool result',content:{'application/json':{schema:outputSchema}}},
        400:{description:'Invalid input'},413:{description:'Payload too large'},415:{description:'Use JSON'},429:{description:'Retry later'}}}}];
  }))
};
