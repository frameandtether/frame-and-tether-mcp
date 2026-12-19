import assert from 'node:assert/strict';
import directory from './directory.mjs';
import {execute,tools} from './tools.mjs';
import {examples,endpoints,base} from './api.mjs';
import {InputError} from './schema.mjs';

assert.equal(tools.length,17);
assert.deepEqual(Object.keys(examples),tools.map(t=>t.name));
for(const {name} of tools) {
  assert.throws(()=>execute(name,{...examples[name],email:'extra'}),InputError);
  assert.throws(()=>execute(name,[]),InputError);
  assert.throws(()=>execute(name,JSON.parse('{"__proto__":{}}')),InputError);
  assert.doesNotThrow(()=>execute(name,examples[name]));
}
const call=(name,args)=>execute(name,{...examples[name],...args});
assert.equal(execute('find_furniture',{}).count,10);
assert.equal(call('find_furniture',{kind:'bed'}).count,0);
assert.throws(()=>call('find_furniture',{language:'unknown'}),InputError);
const expected=call('find_furniture',{language:'ja'}).designs[0];
assert.equal(expected.name,'アーチ型クッションベンチ');
const room=(space,furniture,extra={})=>call('check_room_fit',{space,furniture,reserve:{},...extra});
const a={width:1,depth:2},b={width:2,depth:1};
assert.equal(room(a,b).options[1].exact_fit,true);
assert.equal(room(a,b,{allow_rotation:false}).any_fit,false);
assert.equal(room({...a,height:2},{...a,height:2},{reserve:{above:1}}).any_fit,false);
assert.throws(()=>room(a,b,{reserve:{left:1}}),InputError);
assert.throws(()=>room(a,{...b,height:1}),InputError);
assert.equal(room({width:0.3,depth:1},{width:0.2,depth:1},{reserve:{left:0.1}}).any_fit,true);
const access='check_delivery_access';
assert.deepEqual(call(access,{}).blocked_openings,[2]);
assert.equal(call(access,{package:{width:0.2,length:1,height:1},openings:[{width:0.3,height:2}],clearance:0.05}).checks[0].best.extra_width,0);
assert.equal(call(access,{package:{width:100,length:120,height:40},allow_tipping:true}).status,'openings_only_pass');
assert.equal(call(access,{package:{width:100,length:120,height:40}}).blocked_openings.length,2);
assert.equal(call(access,{package:{width:100,length:120,height:40},openings:[{width:50,height:110},{width:110,height:50}],allow_tipping:true}).status,'reorientation_required');
const ship='calculate_shipping_cbm';
assert.equal(call(ship,{}).total_cbm,0.72);
assert.equal(call(ship,{air_divisor:6000}).chargeable_kg_by_shipment,120);
assert.equal(call(ship,{unit:'in',weight_unit:'lb',cartons:[{width:12,length:12,height:12,weight:1}]}).total_cubic_feet,1);
assert.equal(call(ship,{weight_unit:'lb',cartons:[{width:12,length:12,height:12,weight:1}]}).total_gross_kg,0.45359237);
assert.equal(execute(ship,{cartons:[{width:100,length:100,height:100}]}).total_gross_kg,null);
assert.equal(call(ship,{unit:'mm',cartons:[{width:1000,length:1000,height:1000}]}).total_cbm,1);
assert.throws(()=>call(ship,{air_divisor:0}),InputError);
assert.throws(()=>call(ship,{cartons:[{width:2,height:2,length:1,quantity:0.5}]}),InputError);
const compare='compare_furniture_quotes';
const [q1,q2]=examples[compare].quotes;
const {taxes,...incomplete}=q1;
assert.deepEqual(call(compare,{}).lowest_quotes,[2]);
assert.deepEqual(call(compare,{quotes:[q1,q1]}).lowest_quotes,[1,2]);
assert.deepEqual(call(compare,{quotes:[q1,{...q2,quantity:3}]}).lowest_quotes,[]);
assert.deepEqual(call(compare,{quotes:[incomplete,q2]}).lowest_quotes,[]);
assert.equal(call(compare,{quotes:[incomplete,q2]}).quotes[0].total,null);
assert.throws(()=>call(compare,{currency:'usd'}),InputError);
const brief='prepare_commission_brief';
assert.equal(call(brief,{}).submitted,false);
assert.ok(call(brief,{}).design_review);
assert.throws(()=>call(brief,{kind:'mirror'}),InputError);
assert.ok(execute(brief,{project:'personal'}).contact_url.endsWith('?type=idea#inquiry'));

assert.equal(Object.keys(directory.languages).length,13);
for(const [language,prefix] of Object.entries(directory.languages)){
  const catalog=execute('find_furniture',{language});
  assert.equal(catalog.count,directory.designs.length);
  for(const design of catalog.designs){
    const draft=call(brief,{language,design_id:design.id});
    assert.equal(draft.design,design.name);
    assert.ok(design.name.length>0);
    assert.equal(draft.design_url,design.url);
    for(const target of [design.url,design.service_url,draft.guide_url,draft.contact_url,draft.fit_url]){
      const url=new URL(target);
      assert.equal(url.origin,'https://frameandtether.com');
      assert.ok(url.pathname.startsWith(prefix+'/'),target);
    }
  }
}
const opening=(width,height,allow_tipping=false)=>execute(access,{package:{length:185,width:80,height:95},unit:'cm',
  openings:[{width,height}],allow_tipping}).checks[0];
assert.equal(opening(80,210).status,'no_margin');
assert.equal(opening(80,210).best.fits,false);
assert.equal(opening(100,90).status,'tipping_requires_approval');
assert.equal(opening(100,90,true).status,'side_pass');
assert.equal(opening(92,210).status,'upright_pass');
assert.equal(opening(71,75,true).status,'blocked');
assert.equal(call(compare,{quotes:[{...q1,design_fee:50},q2]}).comparable,false);
assert.equal(call(compare,{quotes:[q1,q2].map(q=>({...q,design_fee:0,material_upgrades:0,samples:0,local_handling:0}))}).comparable,true);
assert.deepEqual(new Set(call('recommend_furniture',{}).recommendations.map(r=>r.id)),new Set(['burgundy-upholstered-chair','full-length-storage-mirror']));
assert.throws(()=>execute('search_knowledge_base',{query:'x'.repeat(97)}),InputError);
assert.throws(()=>execute('recommend_furniture',{}),InputError);
for(const language of Object.keys(directory.languages)){
  const all=execute('find_furniture',{language}).designs;
  for(const item of all){
    assert.ok(item.subtitle && item.subtitle.length>5);
    assert.ok(item.ref_size && item.ref_size.includes('mm'));
    assert.ok(item.profile_spec && item.profile_spec.includes('6063'));
  }
  const details=all.map(d=>execute('get_product_details',{language,design_id:d.id}));
  for(const detail of details){
    assert.ok(detail.guide.subtitle.length>5);
    assert.ok(detail.guide.ref_size.includes('mm'));
    assert.ok(detail.guide.custom_range.includes('mm'));
    assert.ok(detail.guide.profile_spec.includes('6063'));
    assert.ok(detail.guide.workflow.includes('→'));
  }
  const custom=execute('explore_customization',{language,design_id:'arched-upholstered-bench'});
  assert.ok(custom.ref_size.includes('1320'));
  assert.ok(custom.profile_spec.includes('4040'));
  assert.equal(new Set(details.flatMap(d=>d.gallery.map(g=>g.image_url))).size,51);
  const studies=execute('find_design_studies',{language}).studies;
  assert.equal(studies.length,10);
  assert.equal(new Set(studies.map(d=>d.project_type)).size,7);
  assert.equal(execute('search_knowledge_base',{language}).articles.length,28);
  assert.equal(execute('get_project_documents',{language}).documents.length,7);
  const openPlans=execute('get_open_plans',{language});
  assert.equal(openPlans.count,3);
  const suite = execute('get_open_plans',{language,plan_id:'five-piece-aluminum-suite'});
  assert.equal(suite.count,1);
  assert.deepEqual(suite.plans[0],openPlans.plans[2]);
  assert.equal(suite.plans[0].bom.length,47);
  assert.equal(new Set(suite.plans[0].bom.map(p=>p.code)).size,47);
  assert.equal(suite.plans[0].coordinates.length,5);
  assert.equal(suite.plans[0].steps.length,4);
  assert.deepEqual(suite.plans[0].downloads.map(f=>f.format),['pdf','xlsx','csv']);
  assert.equal(execute('get_open_plans',{language,include_bom:false}).plans[2].bom,undefined);
  assert.equal(openPlans.plans[0].bom.length,26);
  assert.equal(openPlans.plans[0].downloads.length,3);
  assert.equal(openPlans.plans[1].id,'8080-9-ring-portal-gantry');
  assert.equal(openPlans.plans[1].bom.length,16);
  assert.equal(openPlans.plans[1].downloads.length,3);
  assert.equal(execute('get_open_plans',{language,plan_id:'8080-9-ring-portal-gantry'}).count,1);
  assert.equal(execute('get_open_plans',{language,include_bom:false}).plans[0].bom,undefined);
  assert.equal(execute('get_open_plans',{language,include_bom:false}).plans[1].bom,undefined);
  assert.equal(execute('compare_materials',{language}).materials.length,12);
  assert.equal(execute('get_privacy_options',{language}).stages.length,8);
  const result=call(brief,{language,quantity:2,finish:'satin',upholstery:'fabric'});
  assert(result.localized_draft.includes(result.design));
  assert(!result.localized_draft.includes('undefined'));
  assert.equal(result.review_fields.length,9);
  assert.equal(result.submitted,false);
}
console.log('All tool checks passed.');
// With no URL, run the Worker in process and exercise the rate-limit binding with a stub.
const url=new URL(process.argv[2] ?? base);
const {default:worker}=await import('./index.mjs');
const env={TOOL_LIMIT:{limit:async()=>({success:true})}};
const request=(path,opts={})=>process.argv[2] ?
  fetch(new URL(path,url),opts) : worker.fetch(new Request(new URL(path,url),opts),env);
const post=(path,data,headers={})=>request(path,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream',...headers},body:typeof data==='string'?data:JSON.stringify(data)});
let id=0;
const rpc=(method,params={},h={})=>post('/mcp',{jsonrpc:'2.0',method,id:++id,params},h);
const payload=async(r,status=200)=>{
  r=await r;
  const s=await r.text();
  assert.equal(r.status,status,s.slice(0,140));
  return JSON.parse(s);
};
const info=await payload(request('/'));
assert.equal(info.mcp.url,base+'/mcp');
assert.equal((await payload(request('/health'))).tools,17);
assert.equal((await request('/',{headers:{Accept:'text/html'}})).headers.get('Content-Type').split(';')[0],'text/html');
assert.equal((await request('/mcp')).status,405);
assert.equal((await request('/mcp',{headers:{Origin:'https://untrusted.invalid'}})).status,403);
assert.equal((await request('/mcp',{method:'OPTIONS',headers:{Origin:'https://chatgpt.com'}})).headers.get('Access-Control-Allow-Origin'),'https://chatgpt.com');
assert.equal((await payload(post('/mcp','{'),400)).error.code,-32700);
assert.equal((await post('/mcp','x'.repeat(65537))).status,413);
assert.equal((await post('/mcp','{}',{'content-type':'text/plain'})).status,415);
assert.equal((await request('/contact')).status,404);
const legacy='2025-11-25';
const version={'MCP-Protocol-Version':legacy};
const init=await payload(rpc('initialize',{clientInfo:{name:'smoke-test',version:'1'},capabilities:{},protocolVersion:legacy}));
assert.equal(init.result.protocolVersion,legacy);
assert.equal((await post('/mcp',{jsonrpc:'2.0',method:'notifications/initialized'},version)).status,202);
assert.equal((await payload(rpc('tools/list',{},version))).result.tools.length,17);
assert.equal((await payload(rpc('tools/call',{name:'missing'},version))).error.code,-32602);
assert.equal((await payload(rpc('tools/call',{name:ship,arguments:{cartons:[]}},version))).result.isError,true);
const latest='2026-07-28',_meta={
  'io.modelcontextprotocol/protocolVersion':latest,
  'io.modelcontextprotocol/clientInfo':{name:'smoke-test',version:'1'},
  'io.modelcontextprotocol/clientCapabilities':{}
};
const headers=m=>({'Mcp-Method':m,'MCP-Protocol-Version':latest});
const discovery=await payload(rpc('server/discover',{_meta},headers('server/discover')));
assert.ok(discovery.result.supportedVersions.includes(latest));
assert.equal((await payload(rpc('tools/list',{_meta},headers('tools/list')))).result.resultType,'complete');
assert.equal((await payload(rpc('tools/list',{_meta},headers('tools/call')),400)).error.code,-32020);
assert.equal(init.result.serverInfo.version,'2.0.0');
assert.ok(init.result.capabilities.resources);
const listing=[];
let cursor;
do {
  const response=(await payload(rpc('resources/list',{cursor},version))).result;
  listing.push(...response.resources);cursor=response.nextCursor;
}while(cursor);
assert.equal(new Set(listing.map(row=>row.uri)).size,182);
const uri='frameandtether://public/ja/studies';
const read=(await payload(rpc('resources/read',{uri},version))).result;
assert.equal(JSON.parse(read.contents[0].text).studies.length,10);
assert.equal((await payload(rpc('resources/read',{uri:'frameandtether://unlisted'},version))).error.code,-32002);
const spec=await payload(request('/openapi.json'));
for(const [path,name] of Object.entries(endpoints)){
  assert.equal(spec.paths[path].post.operationId,name);
  const schema=tools.find(t=>t.name===name).outputSchema;
  assert(schema.required.length);
  assert.deepEqual(spec.paths[path].post.responses[200].content['application/json'].schema,schema);
  const args=examples[name];
  const actual=await payload(rpc('tools/call',{name,arguments:args,_meta},{...headers('tools/call'),'Mcp-Name':name}));
  const expected=execute(name,args);
  assert.deepEqual(actual.result.structuredContent,expected);
  assert.deepEqual(await payload(post(path,args)),expected);
}
assert.equal((await post('/v1/cbm',{cartons:[]})).status,400);
if(!process.argv[2]){
  env.TOOL_LIMIT.limit=async()=>({success:false});
  const limited=await post('/mcp',{jsonrpc:'2.0',method:'ping',id:1});
  assert.equal(limited.status,429);
  assert.equal(limited.headers.get('Retry-After'),'60');
}
console.log('HTTP, RPC, CORS, limits and REST checks passed',process.argv[2]?url.origin:'in process');
