import {endpoint,examples} from './api.mjs';
import {tools} from './tools.mjs';

const titles=['Find a design','Check room fit','Check delivery access','Calculate shipping volume','Compare quotes','Draft an inquiry'];
const mark='<svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true" width="35" height="35"><path fill-rule="evenodd" d="M4 22C4 0 96 0 96 22V43C96 51 80 56 63 57V37H56V60H44V37H37V57C20 56 4 51 4 43ZM12 22C12 33 88 33 88 22C88 11 12 11 12 22Z"/><circle cx="50" cy="76" r="17" fill="none" stroke="currentColor" stroke-width="8"/></svg>';

export function landing(){
  const nonce=crypto.randomUUID();
  const options=tools.map((t,i)=>`<option value="${t.name}">${titles[i]}</option>`).join('');
  const html=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Furniture tools · Frame &amp; Tether MCP</title>
<meta name="description" content="Connect to the Frame &amp; Tether MCP service or try six furniture planning tools with sample measurements.">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(mark.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replaceAll('currentColor','#d4ae82'))}">
<style nonce="${nonce}">
:root{color-scheme:dark;--bg:#191519;--line:#54404b;--sand:#edc390;--muted:#cbb7be;--paper:#f3e9e5}
*{box-sizing:border-box}body{background:var(--bg);color:var(--paper);max-width:1110px;padding:0 5%;margin:auto;font:16px/1.55 system-ui,sans-serif}
header,footer,.row,nav,.brand,.actions{display:flex;align-items:center;justify-content:space-between;gap:18px}
header,footer{padding:24px 0;border-bottom:1px solid var(--line)}
a{color:inherit;text-decoration:none}a:hover{color:var(--sand);text-decoration:underline;text-underline-offset:5px}
.brand{font:26px Georgia,serif;letter-spacing:-.04em;gap:11px}.brand svg{color:var(--sand)}
nav,footer{color:var(--muted);font-size:14px}section{padding:45px 0}h1,h2{font:normal clamp(42px,6vw,76px)/1.1 Georgia,serif;letter-spacing:-.047em;margin:12px 0}
h2{font-size:clamp(31px,4vw,44px);margin:0}.intro{max-width:680px;margin:16px 0 26px;font-size:17px;color:var(--muted)}
.kicker,label,small{color:var(--sand);letter-spacing:.12em;font-size:12px;font-weight:600;text-transform:uppercase}
.row{border:1px solid var(--line);border-radius:7px;padding:10px 10px 10px 20px;background:#251d23}
code,textarea,pre{font:14px/1.6 ui-monospace,monospace;color:#f2dfd9;overflow-wrap:anywhere;white-space:pre-wrap}
button,select{font:600 14px/1.5 system-ui,sans-serif;border:1px solid transparent;padding:11px 17px;border-radius:5px;color:white;background:#78324b;cursor:pointer}
button:hover{background:#943d5b}button:disabled{opacity:.6}select{border-color:#846875;background:var(--bg);max-width:100%;font-weight:400}
.lab{border-top:1px solid var(--line);padding-top:32px}.heading{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}
.grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:20px;margin:22px 0 14px}
textarea,pre{display:block;margin:8px 0 0;border:1px solid var(--line);width:100%;background:#100e10;border-radius:5px;padding:16px;height:260px;overflow:auto;resize:none}
#description{color:var(--muted);font-size:15px;max-width:820px}#run{background:var(--sand);color:#261521}#run:hover{background:#ffd8aa}
#reset{background:none;color:var(--muted);font-weight:400;padding:10px 2px}#reset:hover{text-decoration:underline}
.actions{justify-content:flex-start}.note{color:var(--muted);font-size:14px;margin:13px 0 0}footer{border-top:1px solid var(--line);border-bottom:none;flex-wrap:wrap}
:focus-visible{outline:2px solid var(--sand);outline-offset:4px}
@media(max-width:700px){.grid{grid-template-columns:100%}header,footer{padding:17px 0}.brand{font-size:21px;gap:8px}nav{gap:10px}.row{align-items:stretch;flex-direction:column;padding:14px;gap:12px}.row code{font-size:13px}textarea,pre{height:210px}.intro{font-size:16px}section{padding:32px 0}select{width:100%}nav a:first-child{display:none}}
</style></head><body>
<header><a class="brand" href="https://frameandtether.com/">${mark}Frame &amp; Tether</a><nav><a href="/examples.json">Examples</a><a href="/openapi.json">OpenAPI ↗</a></nav></header>
<main><section><div class="kicker">MCP &nbsp; / &nbsp; Streamable HTTP</div>
<h1>Furniture planning tools</h1>
<p class="intro">Choose a design, check dimensions and prepare a commission brief. Add the URL below as a remote MCP server in your AI client. No API key is required.</p>
<div class="row"><code id="endpoint">${endpoint}</code><button id="copy" aria-live="polite">Copy URL</button></div>
</section>
<section class="lab"><div class="heading"><h2>Try a tool</h2><select id="tool" aria-label="Choose a tool">${options}</select></div>
<p id="description"></p>
<div class="grid"><div><label for="args">Arguments · JSON</label><textarea id="args" spellcheck="false" autocorrect="off" autocapitalize="off"></textarea></div>
<div><small>Result</small><pre id="out" role="status" tabindex="0"></pre></div></div>
<div class="actions"><button id="run">Run tool →</button><button id="reset">Reset example</button></div>
<p class="note">Use sample data only. Leave out personal and medical details. The tools never submit an inquiry.</p></section></main>
<footer><span>Frame &amp; Tether &nbsp; / &nbsp; Developer tools</span><a href="/examples.json">JSON examples ↗</a></footer>
<script nonce="${nonce}">
const examples=${JSON.stringify(examples)};
const descriptions=${JSON.stringify(Object.fromEntries(tools.map(t=>[t.name,t.description])))};
const byId=id=>document.getElementById(id);
const select=byId('tool'),args=byId('args'),out=byId('out'),copy=byId('copy');
function reset(){
  args.value=JSON.stringify(examples[select.value],null,2);
  byId('description').textContent=descriptions[select.value];
  out.textContent='Run the example to see the response.';
}
copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(byId('endpoint').textContent);copy.textContent='Copied';}
  catch{window.getSelection().selectAllChildren(byId('endpoint'));copy.textContent='URL selected';}
  setTimeout(()=>copy.textContent='Copy URL',2500);
};
select.onchange=byId('reset').onclick=reset;
byId('run').onclick=async()=>{
  let input;
  try{input=JSON.parse(args.value);}catch{out.textContent='Check the JSON syntax or reset the example.';return;}
  const run=byId('run');
  run.disabled=select.disabled=byId('reset').disabled=true;
  out.textContent='Running…';
  try{
    const response=await fetch('/mcp',{method:'POST',credentials:'omit',
      headers:{'Content-Type':'application/json','Accept':'application/json, text/event-stream','MCP-Protocol-Version':'2025-11-25'},
      body:JSON.stringify({jsonrpc:'2.0',method:'tools/call',id:1,params:{name:select.value,arguments:input}})});
    const {result,error}=await response.json();
    out.textContent=error?.message || (result.isError?result.content[0].text:JSON.stringify(result.structuredContent,null,2));
  }catch{out.textContent='Could not reach the service. Try again.';}
  finally{run.disabled=select.disabled=byId('reset').disabled=false;}
};
reset();
</script></body></html>`;
  return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8',
    'Content-Security-Policy':"default-src 'none'; connect-src 'self'; img-src data:; script-src 'nonce-"+nonce+"'; style-src 'nonce-"+nonce+"'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"}});
}
