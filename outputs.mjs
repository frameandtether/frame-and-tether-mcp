// Shared JSON Schemas for MCP structuredContent and OpenAPI responses.
const s={type:'string'},n={type:'number'},i={type:'integer'},b={type:'boolean'},nullable={type:['number','null']};
const url={type:'string',format:'uri'};
const array=items=>({type:'array',items});
const strings=array(s);
function record(properties,optional=[]) {
  return {type:'object',properties,required:Object.keys(properties).filter(key=>!optional.includes(key)),additionalProperties:false};
}
const localized=fields=>record({language:s,...fields});
const dims=record({width:n,depth:n,height:n},['height']);
const pose=record({horizontal:s,vertical:s,extra_width:n,extra_height:n,margin:n,tipped:b,fits:b});
const design={id:s,name:s,url,thumbnail_url:url};
const studies=array(record({id:s,title:s,project_type:s,category:s,classification:s,design_id:s,other_design_ids:strings,
  brief:s,options:s,review:s,url,image_url:url,image_credit:s}));
const samples={sample_terms:s,sample_url:url,availability:s};
const guide=record({subtitle:s,ref_size:s,custom_range:s,profile_spec:s,workflow:s,lead:s,overview:s,story:s,custom:s,fit:s,materials:s,a:s,b:s,scope:s,production:s,care:s});
export const outputs={
  find_furniture:localized({count:i,designs:array(record({...design,subtitle:s,kind:s,features:strings,ref_size:s,profile_spec:s,service_url:url})),gallery_url:url,next:s}),
  check_room_fit:record({unit:s,available:dims,options:array(record({rotation_degrees:i,remaining:dims,fits:b,exact_fit:b})),
    any_fit:b,height_checked:b,scope:s,guide_url:url,planner_url:url}),
  check_delivery_access:record({unit:s,clearance_per_side:n,allow_tipping:b,
    checks:array(record({opening:i,best:pose,status:s,possible_orientations:strings,side_option:{anyOf:[pose,{type:'null'}]}})),
    common_orientations:strings,blocked_openings:array(i),status:s,scope:s,guide_url:url,planner_url:url}),
  calculate_shipping_cbm:record({cartons:i,lines:array(record({line:i,quantity:i,cbm_each:n,cbm_total:n,gross_kg:nullable})),
    total_cbm:n,total_cubic_feet:n,total_gross_kg:nullable,missing_weight_lines:array(i),scope:s,air_divisor:i,
    volumetric_kg:n,chargeable_kg_by_shipment:nullable,chargeable_kg_by_carton:nullable},
    ['air_divisor','volumetric_kg','chargeable_kg_by_shipment','chargeable_kg_by_carton']),
  compare_furniture_quotes:record({currency:s,quotes:array(record({quote:i,quantity:i,known_subtotal:n,known_per_piece:n,missing_costs:strings,total:nullable})),
    all_costs_known:b,same_quantity:b,comparable:b,lowest_quotes:array(i),difference_high_to_low:nullable,scope:s,guide_url:url,worksheet_url:url,sample_url:url}),
  prepare_commission_brief:record({submitted:{const:false,type:'boolean'},language:s,localized_draft:s,review_fields:strings,builder_url:url,privacy_url:url,
    draft:s,details_to_confirm:strings,design:s,design_url:url,design_review:s,fit_url:url,guide_url:url,contact_url:url,next:s},
    ['design','design_url','design_review','fit_url']),
  get_product_details:localized({design:record(design),guide,faq:array(record({question:s,answer:s})),
    gallery:array(record({caption:s,credit:s,image_url:url,thumbnail_url:url})),studies,materials_url:url,process_url:url}),
  recommend_furniture:localized({recommendations:array(record({...design,matched:strings,unmatched:strings,review:s})),planner_url:url,privacy_url:url,scope:s}),
  find_design_studies:localized({studies,count:i,index_url:url}),
  compare_materials:localized({materials:array(record({id:s,name:s,details:s,question:s})),library_url:url,comparison_url:url,...samples}),
  explore_customization:localized({design:record(design),subtitle:s,ref_size:s,custom_range:s,profile_spec:s,workflow:s,customization:s,measurements:strings,fit:s,materials:s,review:s,drawing_terms:s,
    revisions:s,approval_url:url,...samples}),
  get_privacy_options:localized({intro:s,stages:array(record({id:s,title:s,details:strings,url})),customs:strings,policy_url:url}),
  get_shipping_information:localized({responsibilities:s,confirmation:s,steps:array(record({title:s,details:s})),delivery_options:strings,
    packaging:strings,duty_calculator_url:url,destinations_url:url,access_url:url,policy_url:url}),
  get_commission_process:localized({stages:array(record({id:s,title:s,overview:s,deliverable:s,approval:s,timing:s,url})),components:strings,
    terms:strings,pricing_url:url,brief_url:url}),
  search_knowledge_base:localized({count:i,articles:array(record({id:s,title:s,summary:s,group:s,category:s,url,image_url:url})),journal_url:url}),
  get_project_documents:localized({documents:array(record({id:s,format:s,title:s,url})),resources_url:url}),
  get_open_plans:localized({count:i,intro:s,license:s,index_url:url,
    plans:array(record({id:s,title:s,summary:s,license:s,url,markdown_url:url,hero_image_url:url,
      dimensions:s,backrest_angles:s,clear_opening:s,anchor_points:s,bom_count:i,
      downloads:array(record({format:s,label:s,url})),
      bom:array(record({code:s,name:s,spec:s,size:s,qty:s,note:s})),
      coordinates:array(record({component:s,coords:s,detail:s})),
      steps:array(record({step:i,title:s,details:s}))},['backrest_angles','clear_opening','anchor_points','bom','coordinates','steps']))})
};
