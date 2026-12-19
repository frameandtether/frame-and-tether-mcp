import library from './library.mjs';
import {object,choice,list,count,check} from './schema.mjs';

const files=['inspection','inspection-blank','quotation','approval','specification','payment','schedule'];
const rooms=['bedroom','dressing_room','studio','hotel','lounge'];
// Ranking describes design references only. No inferred sizes or technical ratings.
const matches={
  'sectioned-upholstered-bench':['studio','hotel','custom_fit','modular_assembly'],
  'arched-upholstered-bench':['bedroom','hotel','discreet_appearance','custom_fit','removable_parts'],
  'burgundy-upholstered-chair':['bedroom','dressing_room','lounge','hotel','compact_storage','discreet_appearance','custom_fit'],
  'inset-cushion-stool':['dressing_room','studio','removable_parts','easy_cleaning','access_constraints'],
  'canopy-bed':['bedroom','hotel','modular_assembly','access_constraints'],
  'freestanding-frame':['studio','modular_assembly'],
  'suspended-daybed':['lounge','studio'],
  'red-top-low-table':['lounge','hotel','discreet_appearance'],
  'full-length-storage-mirror':['bedroom','dressing_room','hotel','compact_storage','discreet_appearance'],
  'tabletop-brass-bell':['lounge','hotel','studio','access_constraints']
};
export const catalogDate='2026-12-17';
export function documents(language){
  const l=library[language];
  return files.map(id=>{
    const format=id==='schedule'?'xlsx':'pdf';
    const title=id==='schedule'?l.schedule:id==='inspection-blank'?l.docs[id]+' · '+l.blank:l.docs[id];
    return {id,format,title,url:'https://frameandtether.com/static/forms/'+language+'/'+id+'.'+format};
  });
}
function tokens(text) {
  const s=text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase();
  return s.match(/[\p{L}\p{N}]+/gu)||[];
}
function relevance(terms,text){
  const body=tokens(text).join(' ');
  return terms.reduce((sum,word)=>sum+Number(body.includes(word)),0);
}
export function extension({designId,kind,lang,url,home,designs,result,priorities}){
  const def=(title,desc,props,required,run)=>result(title,desc,object({language:lang,...props},required),
    ({language='en',...args})=>({language, ...run(library[language],p=>url(language,p),args,language)}));
  const choose=(keys,desc)=>choice(Object.keys(keys),desc);
  const scope=choose(library.en.types,'Project type in the studio index.');
  const topic=choose(library.en.privacy,'Omit for all privacy stages.');
  const material=choose(library.en.materials,'Material or finish reference.');
  const product=(id,language)=>{const d=designs.find(item=>item.id===id);return {
    id,name:d.names[language],url:url(language,d.path),thumbnail_url:home+'/static/thumbs/'+id+'-1.webp'}};
  const study=(s,l,link)=>({id:s.id,title:s.title,project_type:s.type,category:l.types[s.type],classification:l.labels.study,
    design_id:s.design_id,other_design_ids:s.other_ids,brief:s.brief,options:s.options,review:s.review,
    url:link(s.path),image_url:home+s.image,image_credit:l.labels.render});
  const sample=(l,link)=>({sample_terms:l.fee_terms[2],sample_url:link('/materials-and-finishes#samples'),
    availability:'Reference only. Confirm availability, sample charges and shipping for each commission.'});
  return {
    get_product_details:def('Explore a furniture design',
      'Read one BDSM furniture reference, its category subtitle, illustrative reference dimensions, custom dimension range, extruded-aluminum profile spec, production stages, design rationale, care, FAQ and labeled rendering gallery. No inventory, fixed stock sizes or unverified load ratings.',
      {design_id:designId},['design_id'],(l,link,{design_id:id},language)=>{
        const {views,faq,...guide}=l.products[id];
        return {design:product(id,language),guide,faq:faq.map(([question,answer])=>({question,answer})),
          gallery:views.map((caption,i)=>({caption,credit:l.labels.render,
            image_url:home+'/static/images/products/'+id+'-'+(i+1)+'.jpg',
            thumbnail_url:home+'/static/thumbs/'+id+'-'+(i+1)+'.webp'})),
          studies:l.studies.filter(s=>s.design_id===id).map(s=>study(s,l,link)),
          materials_url:link('/materials-and-finishes'),process_url:link('/process-and-pricing')};
      }),
    recommend_furniture:def('Shortlist furniture for a room',
      'Rank reference designs by room, project type, furniture kind and design priorities. Matches are prompts to discuss, not confirmed specifications. Check measured dimensions separately.',
      {room:choice(rooms,'Setting for the design.'),project_type:scope,kind,priorities:list(choice(priorities,'Preference to discuss.'),7),
       limit:count('Maximum references, defaults to three.',10)},[],(l,link,a,language)=>{
        check(a.kind||a.room||a.project_type||a.priorities,'Choose a room, project_type, kind or priorities.');
        const prefs=[...new Set(a.priorities||[])];
        const ids=new Set(l.studies.filter(s=>s.type===a.project_type).flatMap(s=>[s.design_id,...s.other_ids]));
        const candidates=designs.filter(d=>!a.kind||d.kind===a.kind).map(d=>{
          const tags=matches[d.id],reasons=prefs.filter(x=>tags.includes(x));
          const score=3*reasons.length+Number(tags.includes(a.room))+2*Number(ids.has(d.id))+Number(!!a.kind);
          if(tags.includes(a.room))reasons.push(a.room);
          if(ids.has(d.id))reasons.push(a.project_type);
          if(a.kind)reasons.push(a.kind);
          return {score,...product(d.id,language),matched:reasons,unmatched:prefs.filter(x=>!tags.includes(x)),review:l.products[d.id].scope};
        }).filter(d=>d.score).sort((a,b)=>b.score-a.score).slice(0,a.limit||3).map(({score,...d})=>d);
        return {recommendations:candidates,planner_url:link('/planning-tools#room'),privacy_url:link('/discreet-shipping'),
          scope:'These are discussion starting points. Verify the drawing, clearances, materials and site conditions.'};
      }),
    find_design_studies:def('Find design studies',
      'Browse ten design studies across seven project types. Each describes design options and a proposed review, never a delivered client project.',
      {project_type:scope,design_id:designId},[],(l,link,a)=>{
        const studies=l.studies.filter(s=>(!a.project_type||s.type===a.project_type)&&(!a.design_id||s.design_id===a.design_id||
          s.other_ids.includes(a.design_id))).map(s=>study(s,l,link));
        return {studies,count:studies.length,index_url:link('/projects'+(a.project_type?'#'+a.project_type:''))};
      }),
    compare_materials:def('Compare materials and finishes',
      'Compare up to four material references and questions for the studio. Omit materials to browse the library. Confirm supply, samples and charges per order.',
      {materials:list(material,4)},[],(l,link,a)=>({
        materials:[...new Set(a.materials||Object.keys(l.materials))].map(id=>{
          const [name,details,question]=l.materials[id];return {id,name,details,question}}),
        library_url:link('/materials-library'),comparison_url:link('/planning-tools#compare'),...sample(l,link)})),
    explore_customization:def('Explore custom options',
      'Check the illustrative reference size, custom dimension range, aluminum profile series, production stages, material choices, drawing decisions and design limits for a specific reference. Do not submit personal data.',
      {design_id:designId},['design_id'],(l,link,a,language)=>{
        const g=l.products[a.design_id];
        return {design:product(a.design_id,language),subtitle:g.subtitle,ref_size:g.ref_size,custom_range:g.custom_range,
          profile_spec:g.profile_spec,workflow:g.workflow,customization:g.custom,measurements:[g.a,g.b],fit:g.fit,
          materials:g.materials,review:g.scope,drawing_terms:l.fee_terms[0],revisions:l.fee_terms[1],
          approval_url:link('/design-approval'),...sample(l,link)};
      }),
    get_privacy_options:def('Review privacy by stage',
      'Check private design, communications, billing, neutral packaging, carrier labels, customs, support and publication permissions. Never promise anonymity.',
      {topic},[],(l,link,a)=>({intro:l.privacy_intro,stages:Object.entries(l.privacy).filter(([id])=>!a.topic||a.topic===id)
        .map(([id,row])=>({id,...row,url:link('/discreet-shipping#'+id)})),customs:l.privacy.customs.details,policy_url:link('/privacy-policy')})),
    get_shipping_information:def('Plan international delivery',
      'Explain transport and customer responsibilities, packing, access, customs and carrier confirmations. No confirmed route, rate, duty or delivery date.',
      {},[],(l,link)=>({responsibilities:l.shipping,confirmation:l.shipping_intro,steps:l.shipping_steps.map(([title,details])=>({title,details})),
        delivery_options:l.privacy.delivery.details,packaging:l.privacy.packaging.details,
        duty_calculator_url:link('/furniture-import-duty-calculator'),destinations_url:link('/international-shipping#destinations'),access_url:link('/planning-tools#access'),policy_url:link('/shipping-policy')})),
    get_commission_process:def('Plan a commission',
      'Show the five commission stages, design review, approvals, cost components and timing dependencies. No price or date is promised.',
      {stage:choose(library.en.process,'Optional stage.')},[],(l,link,a)=>({
        stages:Object.entries(l.process).filter(([k])=>!a.stage||a.stage===k).map(([id,[title,overview,deliverable,approval,timing]])=>({
          id,title,overview,deliverable,approval,timing,url:link('/process-and-pricing#step-'+id)})),
        components:l.fees,terms:l.fee_terms,pricing_url:link('/process-and-pricing#budget'),brief_url:link('/commission-brief')})),
    search_knowledge_base:def('Search the Journal',
      `Search ${library.en.articles.length} Journal titles and summaries in the requested language and English. Use short topic keywords only, never private project information. Omit filters to browse.`,
      {query:{type:'string',minLength:1,maxLength:96,description:'Public topic keywords, for example privacy or leather.'},
        group:choose(library.en.groups,'Journal section.'),limit:count(`Maximum results. Defaults to ${library.en.articles.length}.`,library.en.articles.length)},[],(l,link,a)=>{
        const terms=[...new Set(tokens(a.query||''))];
        check(!a.query || terms.length>0,'Use topic keywords.');
        const rows=l.articles.map((article,i)=>{
          const en=library.en.articles[i];
          const score=2*relevance(terms,article.title+' '+en.title)+relevance(terms,article.summary+' '+en.summary+' '+article.slug);
          return {article,score};
        }).filter(({article,score})=>(!terms.length||score>0)&&(!a.group||article.group===a.group)).sort((a,b)=>b.score-a.score);
        return {count:rows.length,articles:rows.slice(0,a.limit||library.en.articles.length).map(({article:r})=>({id:r.slug,title:r.title,summary:r.summary,
          group:r.group,category:l.groups[r.group],url:link(r.path),image_url:home+r.cover})),journal_url:link('/blog')};
      }),
    get_project_documents:def('Get project documents',
      'List localized public reference documents and blank forms for approval, inspection, quotation, specifications, payment and schedules. No customer files.',
      {document:choice(files,'Omit to see all seven downloads.')},[],(l,link,a,language)=>({
        documents:documents(language).filter(d=>!a.document||d.id===a.document),resources_url:link('/resources#downloads')})),
    get_open_plans:def('Get free open engineering plans',
      'Browse free open extruded-aluminum DIY blueprints under CC BY-NC-SA 4.0 with direct PDF manual, Excel/CSV BOM download URLs, millimeter coordinates and assembly steps.',
      {plan_id:choice(library.en.open_plans.map(p=>p.id),'Optional open plan identifier. Omit to list all open plans.'),
       include_bom:{type:'boolean',description:'Include full cut list (BOM), millimeter coordinates and assembly steps (defaults to true).'}},[],(l,link,a)=>{
        const full=a.include_bom!==false;
        const rows=l.open_plans.filter(p=>!a.plan_id||p.id===a.plan_id).map(p=>({
          id:p.id,title:p.title,summary:p.summary,license:p.license,
          url:link(p.path),markdown_url:link(p.markdown_path),hero_image_url:home+p.hero_image,
          dimensions:p.dimensions,
          ...(p.backrest_angles?{backrest_angles:p.backrest_angles}:{}),
          ...(p.clear_opening?{clear_opening:p.clear_opening}:{}),
          ...(p.anchor_points?{anchor_points:p.anchor_points}:{}),
          bom_count:p.bom_count,
          downloads:p.downloads.map(d=>({format:d.format,label:d.label,url:home+d.path})),
          ...(full?{bom:p.bom,coordinates:p.coordinates,steps:p.steps}:{})
        }));
        return {count:rows.length,intro:l.open_plans_intro,license:'CC BY-NC-SA 4.0',
          index_url:link('/open-plans'),plans:rows};
      })
  };
}
