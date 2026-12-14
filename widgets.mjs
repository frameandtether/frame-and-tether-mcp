import {openingScript} from './route-fit.mjs';

const widgets={
  access:['Delivery access',['Packed length','Packed width','Packed height','Opening width','Opening height'],[185,80,95,92,210]],
  volume:['Shipment volume',['Packed length','Packed width','Packed height','Cartons'],[120,60,50,2]],
  room:['Room fit',['Room width','Room depth','Furniture width','Furniture depth','Clearance on each side'],[320,260,185,80,50]]
};
const calculator=`function calculate(kind,checkOpening){
  const form=document.querySelector('form'), output=document.querySelector('output');
  function update(){
    const inputs=[...form.querySelectorAll('input[type=number]')];
    if(inputs.some(el=>!el.validity.valid)){output.textContent='Complete each measurement.';return;}
    const [x,y,z,w,h]=inputs.map(el=>el.valueAsNumber);
    const fmt=value=>Number(value.toPrecision(10));
    if(kind==='volume'){
      output.textContent=fmt(x*y*z*w/1e6)+' m³ · '+w+' carton'+(w===1?'':'s');
    }else if(kind==='room'){
      const fits=(a,b)=>x>=a+2*h && y>=b+2*h;
      const ok=fits(z,w),turn=!ok&&fits(w,z);
      output.textContent=(ok?'Fits as entered':turn?'Fits after 90° rotation':'Exceeds the available area')+
        ' · clear area '+fmt(Math.max(0,x-2*h))+' × '+fmt(Math.max(0,y-2*h))+' cm';
    }else{
      const box={length:x,width:y,height:z};
      const r=checkOpening(box,{width:w,height:h},0,form.elements.side.checked);
      output.textContent=({upright_pass:'Upright opening fits',side_pass:'Side orientation fits',no_margin:'No spare clearance. Check dimensions.',
        tipping_requires_approval:'Only a side orientation fits. Confirm with the carrier.',blocked:'No checked orientation fits.'})[r.status]+
        (r.best.fits?' · '+box[r.best.horizontal]+' × '+box[r.best.vertical]+' cm':'');
    }
  }
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('input',update);update();
}`;
export function widget(kind){
  if(!Object.hasOwn(widgets,kind)) return new Response('Unknown worksheet.',{status:404});
  const nonce=crypto.randomUUID(),[title,fields,values]=widgets[kind];
  const fieldsHTML=fields.map((field,i)=>{
    const cartons=field==='Cartons';
    return '<label>'+field+(cartons?'':' (cm)')+'<input required type="number" min="'+(cartons?1:field.startsWith('Clearance')?0:0.001)+'" max="1000000" step="'+(cartons?1:'any')+'" value="'+values[i]+'"></label>';
  }).join('');
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title} · Frame &amp; Tether</title><style nonce="${nonce}">
  *{box-sizing:border-box}body{margin:auto;padding:clamp(14px,4vw,30px);background:#1a1519;color:#f5e8df;font:15px/1.45 system-ui;max-width:760px}
  h1{font:normal 36px Georgia;margin:8px 0 18px}label{display:block;min-width:0}form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  input[type=number]{display:block;width:100%;margin-top:6px;background:#281e25;color:inherit;font-size:16px;border:1px solid #866e73;padding:10px;border-radius:4px}
  output{display:block;font:22px/1.3 Georgia;margin-top:20px;color:#edc390}p,a{color:#d9c0b4;font-size:13px}input{accent-color:#d5926d}
  </style><a href="https://frameandtether.com/planning-tools#${kind}" target="_blank" rel="noopener noreferrer">Frame &amp; Tether ↗</a>
  <h1>${title}</h1><form>${fieldsHTML}${kind==='access'?'<label><input type="checkbox" name="side"> Carrier permits side orientation</label>':''}</form>
  <output aria-live="polite"></output><p>${kind==='access'?'Straight opening only. Confirm turns, lifts and handling with the carrier.':kind==='volume'?'Outside dimensions including protection. Confirm actual packing.':'One rectangular footprint. Check moving parts and circulation.'} Entries stay in this tab.</p>
  <script nonce="${nonce}">${openingScript}
${calculator}
calculate('${kind}',checkOpening);</script></html>`,{headers:{
    'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'nonce-"+nonce+"'; script-src 'nonce-"+nonce+"'; form-action 'none'; base-uri 'none'; frame-ancestors https: http://localhost:* http://127.0.0.1:*"}});
}
