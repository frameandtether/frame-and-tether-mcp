import {checkOpening} from './route-fit.mjs';
import {localizedBrief} from './brief.mjs';
import {extension} from './studio.mjs';
import {outputs} from './outputs.mjs';
import directory from './directory.mjs';
import {object, choice, number, count, list, check, validate} from './schema.mjs';

const home = 'https://frameandtether.com';
const {designs, languages} = directory;
const lang = choice(Object.keys(languages),'Language of site content, labels, brief preview and links. Defaults to en. Use nb for Norwegian Bokmål and pt for Portuguese.');
const url = (language,path) => home + languages[language ?? 'en'] + path;
const designId = choice(designs.map(d=>d.id),'Exact studio design identifier from find_furniture.');
const kind = choice([...new Set(designs.map(d=>d.kind))],'Furniture type.');
const unit = choice(['mm','cm','m','in'],'One measurement unit for every dimension in this request. Use in for inches.');
const width = number('Outside width.');
const depth = number('Outside front-to-back depth.');
const height = number('Outside height.');
const length = number('Outside length.');
const quantity = count('Number of identical units. Defaults to one.');
const shape = object({width,depth,height},['width','depth']);
const gap = number('Space to keep clear in the selected unit.',0);
const clearance = number('Extra allowance on each side. Defaults to zero.',0);
const measure = (n) => Number(n.toPrecision(12));
const result = (title,description,inputSchema,run) => ({title,description,inputSchema,run});

const find = result('Find a furniture design',
  'Browse the Frame & Tether design directory or filter by kind, feature or exact ID. Omit filters to see all. Returns localized names, buyer category subtitles, illustrative reference sizes, extruded-aluminum profile series and links. Check final drawing dimensions and price with the studio.',
  object({language:lang,kind,design_id:designId,feature:choice([...new Set(designs.flatMap(d=>d.features))],'One visible design feature.')}),
  ({language='en',kind,feature,design_id})=>{
    const matches=designs.filter(d=>(!kind || d.kind===kind) && (!feature || d.features.includes(feature)) && (!design_id || d.id===design_id))
      .map(d=>({id:d.id,name:d.names[language],subtitle:d.subtitles[language],kind:d.kind,features:d.features,
        ref_size:d.ref_sizes[language],profile_spec:d.profiles[language],
        thumbnail_url:home+'/static/thumbs/'+d.id+'-1.webp',
        url:url(language,d.path),service_url:url(language,d.service)}));
    return {language,count:matches.length,designs:matches,gallery_url:url(language,'/products'),
      next:matches.length ? 'Confirm dimensions, materials, included parts and price with the studio.' :
          'No exact match. Remove a filter or ask about a custom design.'};
  });

const room = result('Check a furniture footprint',
  'Compare a proposed rectangular piece with a clear floor area, optionally reserving space on each room edge. Uses the supplied dimensions only. Leave out height on both objects for a floor-only check.',
  object({unit,space:{...shape,description:'Usable rectangular space. Height means clear ceiling height.'},
    furniture:shape, reserve:object({left:gap,right:gap,front:gap,back:gap,above:gap}),
    allow_rotation:{type:'boolean',description:'Also check rotation by 90 degrees on the floor. Defaults to true.'},language:lang},
  ['unit','space','furniture']),
  ({unit,space,furniture,reserve={},allow_rotation=true,language})=>{
    const {left=0,right=0,front=0,back=0,above=0}=reserve;
    const hasHeight=space.height!==undefined;
    check(hasHeight===(furniture.height!==undefined) && (hasHeight || !above),
      'Provide both heights to check vertical clearance or omit both heights and the overhead allowance.');
    const available={width:measure(space.width-left-right),depth:measure(space.depth-front-back)};
    if (hasHeight) available.height=measure(space.height-above);
    check(Object.values(available).every(v=>v>0),'Reserved clearances consume all the usable space on at least one axis.');
    const options=[false,...(allow_rotation && furniture.width!==furniture.depth ? [true] : [])].map(turn=>{
      const spare={width:measure(available.width-(turn?furniture.depth:furniture.width)),
        depth:measure(available.depth-(turn?furniture.width:furniture.depth))};
      if(hasHeight) spare.height=measure(available.height-furniture.height);
      return {rotation_degrees:turn?90:0,remaining:spare,fits:Object.values(spare).every(n=>n>=0),
        exact_fit:Object.values(spare).some(n=>n===0) && Object.values(spare).every(n=>n>=0)};
    });
    return {unit,available,options,any_fit:options.some(o=>o.fits),height_checked:hasHeight,
      scope:'Negative values are shortfalls. Zero leaves no tolerance. Verify skirting, doors, moving parts and measurement error on site.',
      guide_url:url(language,'/blog/anthropometry'),planner_url:url(language,'/planning-tools#room')};
  });

const access = result('Check delivery openings',
  'Screen a rigid rectangular package against clear widths and heights along a delivery route. Checks straight, axis-aligned passage only. List openings in order, e.g. building door then lift door. Use packed dimensions.',
  object({unit,package:object({length,width,height},['length','width','height']),
    openings:list(object({width:number('Clear opening width.'),height:number('Clear opening height.')},['width','height']),30),
    clearance,allow_tipping:{type:'boolean',description:'Only set true if the carrier permits the package to be placed on its side. Defaults to false.'},language:lang},
  ['unit','package','openings']),
  ({unit,package:box,openings,clearance=0,allow_tipping=false,language})=>{
    const checks=openings.map((entry,i)=>({opening:i+1,...checkOpening(box,entry,clearance,allow_tipping)}));
    const common=checks[0].possible_orientations.filter(s=>checks.every(c=>c.possible_orientations.includes(s)));
    const blocked=checks.filter(c=>!c.best.fits).map(c=>c.opening);
    return {unit,clearance_per_side:clearance,allow_tipping,checks,common_orientations:common,blocked_openings:blocked,
      status:blocked.length ? 'no_checked_orientation_at_some_openings' : common.length ? 'openings_only_pass' : 'reorientation_required',
      scope:'Independent opening checks only. Negative margins show the shortfall. Zero usable margin requires review and is never a pass. Side options require carrier approval. Verify corners, landings, lift depth, approach space and handling with the carrier.',
      guide_url:url(language,'/blog/export-packing'),planner_url:url(language,'/planning-tools#access')};
  });

const shipping = result('Calculate shipping volume and weight',
  'Calculate CBM (m³), cubic feet and optionally gross and air volumetric weight for one or more packed carton sizes. Only supply air_divisor when you know the carrier’s rule. Does not estimate freight charges.',
  object({unit:{...unit,default:'cm'},weight_unit:choice(['kg','lb'],'Unit of gross weights. Defaults to kg.'),
    cartons:list(object({length,width,height,quantity,weight:number('Gross weight per carton in weight_unit.')},['length','width','height']),100),
    air_divisor:{...count('Carrier divisor in cubic centimetres per kg. Use the value provided by the carrier.',100000),minimum:1000}},['cartons']),
  ({unit='cm',weight_unit='kg',cartons,air_divisor})=>{
    const scale={mm:0.001,cm:0.01,m:1,in:0.0254}[unit];
    let pieces=0, volume=0, gross=0, byPiece=0;
    const known=cartons.every(c=>c.weight!==undefined);
    const lines=cartons.map(({length,width,height,quantity=1,weight},i)=>{
      const cbm=length*width*height*scale**3;
      const kg=weight===undefined ? null : weight*(weight_unit==='lb'?0.45359237:1);
      pieces+=quantity; volume+=cbm*quantity;
      if(kg!==null){
        gross+=kg*quantity;
        if(air_divisor) byPiece+=Math.max(kg,cbm*1e6/air_divisor)*quantity;
      }
      return {line:i+1,quantity,cbm_each:measure(cbm),cbm_total:measure(cbm*quantity),gross_kg:kg===null?null:measure(kg*quantity)};
    });
    const air=air_divisor ? volume*1e6/air_divisor : null;
    return {cartons:pieces,lines,total_cbm:measure(volume),total_cubic_feet:measure(volume/0.3048**3),
      total_gross_kg:known?measure(gross):null,missing_weight_lines:lines.filter(l=>l.gross_kg===null).map(l=>l.line),
      ...(air_divisor?{air_divisor,volumetric_kg:measure(air),chargeable_kg_by_shipment:known?measure(Math.max(gross,air)):null,
        chargeable_kg_by_carton:known?measure(byPiece):null}:{}),
      scope:'Measured cartons only. Missing weight keeps shipment weight unknown. Confirm final packaging, rounding and billing method with the carrier.'};
  });

const breakdown=['design_fee','material_upgrades','samples','local_handling'];
const costs=['packaging','shipping','installation','taxes','other'];
const fee = number('Total extra charge for this line. Use 0 if included or inapplicable. Omit unknown amounts.',0,1e9);
const quote = object({quantity:count('Total pieces covered by this quote.'),
  furniture:number('Quoted total for all pieces before individually listed extras.',0,1e9),
  ...Object.fromEntries([...costs,...breakdown].map(k=>[k,fee]))},['quantity','furniture']);
const compare = result('Compare furniture quotes',
  'Compare two to five quotes in one currency for the same specification. Use totals for each cost, with 0 for included or inapplicable costs. Omit unknown charges. If any quote separates design_fee, material_upgrades, samples or local_handling, check all four on every quote and exclude these from other totals. No currency conversion, tax estimates or live pricing.',
  object({currency:{type:'string',pattern:'^[A-Z]{3}$',description:'Shared three-letter uppercase currency code, e.g. EUR.'},
    quotes:list(quote,5,2),language:lang},['currency','quotes']),
  ({currency,quotes,language})=>{
    const fields=quotes.some(q=>breakdown.some(key=>key in q))?[...costs,...breakdown]:costs;
    const lines=quotes.map((q,i)=>{
      const missing=fields.filter(k=>q[k]===undefined);
      const known=measure(fields.reduce((total,k)=>total+(q[k]??0),q.furniture));
      return {quote:i+1,quantity:q.quantity,known_subtotal:known,known_per_piece:measure(known/q.quantity),
        missing_costs:missing,total:missing.length?null:known};
    });
    const sameQuantity=lines.every(q=>q.quantity===lines[0].quantity);
    const complete=lines.every(q=>q.total!==null);
    const comparable=sameQuantity && complete;
    const lowest=comparable?Math.min(...lines.map(q=>q.total)):null;
    return {currency,quotes:lines,all_costs_known:complete,same_quantity:sameQuantity,comparable,
      lowest_quotes:comparable?lines.filter(q=>q.total===lowest).map(q=>q.quote):[],
      difference_high_to_low:comparable?measure(Math.max(...lines.map(q=>q.total))-lowest):null,
      scope:'Compare equivalent materials, finishes, delivery terms and aftercare. Only complete quotes for equal quantities are ranked.',
      guide_url:url(language,'/process-and-pricing#budget'),worksheet_url:url(language,'/planning-tools#budget'),sample_url:url(language,'/sample-quotation')};
  });

const priorities=['custom_fit','discreet_appearance','removable_parts','compact_storage','easy_cleaning','modular_assembly','access_constraints'];
const brief = result('Prepare a commission brief',
  'Draft an English inquiry and a localized customer preview with a nine-part checklist. Review privately before sending. Does not submit anything. Use furniture dimensions only. Leave out contact information and personal or medical details.',
  object({language:lang,project:choice(['personal','professional'],'Who the furniture is for.'),
    design_id:designId,kind,quantity:count('Requested number of pieces. Omit if unknown.'),
    dimensions:object({unit,width,depth,height},['unit','width','depth']),
    finish:choice(['matte','satin','polished','undecided'],'Requested finish for review.'),
    upholstery:choice(['leather','faux_leather','fabric','none','undecided'],'Preferred upholstery for review.'),
    priorities:list(choice(priorities,'Design preference.'),priorities.length)},['project']),
  ({language='en',project,design_id,kind,quantity,dimensions,finish,upholstery,priorities=[]})=>{
    const design=designs.find(d=>d.id===design_id);
    check(!design || !kind || design.kind===kind,'The design and kind refer to different furniture. Omit kind or choose a matching design.');
    const flags=[...new Set(priorities)];
    const phrase=s=>s.replaceAll('_',' ');
    const lines=['I would like to discuss a '+project+' furniture commission.'];
    const missing=[];
    if(design || kind) lines.push('Starting point: '+(design?.names.en ?? kind)+'.');
    else missing.push('Furniture type or reference design');
    if(quantity) lines.push('Quantity: '+quantity+'.');
    else missing.push('Quantity');
    if(dimensions) {
      const {width,depth,height,unit}=dimensions;
      lines.push('Target size: '+width+' W × '+depth+' D'+(height?' × '+height+' H':'')+' '+unit+'.');
      if(!height) missing.push('Height');
    } else missing.push('Target width, depth and height');
    if(finish && finish!=='undecided') lines.push('Preferred finish: '+finish+'.');
    else missing.push('Frame finish');
    if(upholstery && upholstery!=='undecided') lines.push('Upholstery: '+phrase(upholstery)+'.');
    else missing.push('Upholstery, if applicable');
    if(flags.length) lines.push('Priorities: '+flags.map(phrase).join(', ')+'.');
    lines.push('Please confirm feasible options, what the quote includes and the expected lead time.');
    missing.push('Delivery region and access constraints','Target date and budget range');
    const query=new URLSearchParams({type:design || kind || project==='professional' ? 'defined':'idea'});
    if(design) query.set('service',design.names.en);
    const fit=flags.includes('custom_fit');
    return {submitted:false,...localizedBrief(language,design,project,kind,quantity,dimensions,finish,upholstery,flags),
      builder_url:url(language,'/commission-brief'),privacy_url:url(language,'/discreet-shipping'),draft:lines.join('\n'),details_to_confirm:missing,
      ...(design?{design:design.names[language],design_url:url(language,design.path)}:{}),
      ...(fit?{design_review:'A physician on the studio team advises the designers on posture, contact points and padding during design review.',
        fit_url:url(language,'/personal/custom-fit-furniture')}:{}),
      guide_url:url(language,project==='professional'?'/organizations/project-consulting':'/blog/kink-friendly-furniture-commission-brief'),
      contact_url:url(language,'/contact?'+query+'#inquiry'),
      next:'Review the draft, add any missing details and paste it into the studio inquiry form if you wish to send it.'};
  });

const definitions = {
  find_furniture:find, check_room_fit:room, check_delivery_access:access,
  calculate_shipping_cbm:shipping, compare_furniture_quotes:compare, prepare_commission_brief:brief,
  ...extension({designId,kind,lang,url,home,designs,result,priorities})
};
export const tools=Object.entries(definitions).map(([name,{title,description,inputSchema}])=>({
  name,title,description,inputSchema,outputSchema:outputs[name],annotations:{title,readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false}
}));
export const hasTool=name=>typeof name==='string' && Object.hasOwn(definitions,name);
export function execute(name,args) {
  check(hasTool(name),'Unknown tool. Call tools/list to see available names.');
  const tool=definitions[name];
  validate(tool.inputSchema,args);
  return tool.run(args);
}
