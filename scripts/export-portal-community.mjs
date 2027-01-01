// Export static card faces and styling from a local checkout, not a running public game.
// npm install --no-save playwright; npx playwright install chromium
// node scripts/build-community.mjs && node scripts/export-portal-community.mjs
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile,writeFile,mkdir,copyFile } from 'node:fs/promises';
import { resolve,extname,sep } from 'node:path';
const root=resolve('.'),out=resolve('portal-dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.woff':'font/woff'};
const server=createServer(async(req,res)=>{try{const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!path.startsWith(root+sep))throw Error('Forbidden');const data=await readFile(path);res.setHeader('content-type',types[extname(path)]||'application/octet-stream');res.end(data)}catch{res.statusCode=404;res.end()}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
try{
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage(),origin='http://127.0.0.1:'+server.address().port;
 await page.route('**/*',route=>route.request().url().startsWith(origin+'/')||/^(blob|data):/.test(route.request().url())?route.continue():route.abort());
 await page.goto(origin+'/community.html',{waitUntil:'load',timeout:120000});
 const snapshot=await page.evaluate(async()=>{
  const cards={},faces={},assets={},seen=new Map(),warnings=[];
  async function asset(raw,from=location.href){
   if(raw.startsWith('#'))return raw;
   const absolute=new URL(raw,from).href;if(seen.has(absolute))return seen.get(absolute);
   const task=(async()=>{
    const res=await fetch(absolute);if(!res.ok)throw Error('Missing asset: '+raw);
    const blob=await res.blob(),mime=blob.type.split(';')[0],ext=({'image/png':'png','image/jpeg':'jpg','image/webp':'webp','image/svg+xml':'svg','image/gif':'gif','font/woff2':'woff2','font/woff':'woff','application/font-woff':'woff'})[mime];
    if(!ext)throw Error('Unsupported: '+mime);
    const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()))].map(n=>n.toString(16).padStart(2,'0')).join(''),name=hash+'.'+ext;
    if(!assets[name])assets[name]=await new Promise((resolve,reject)=>{const fr=new FileReader();fr.onload=()=>resolve(fr.result.split(',')[1]);fr.onerror=reject;fr.readAsDataURL(blob)});
    return './assets/'+name;
   })();seen.set(absolute,task);return task;
  }
  async function urls(value,from=location.href,strict=true){
   for(const m of [...value.matchAll(/url\("([^"]+)"\)|url\('([^']+)'\)|url\(([^)]+)\)/g)]){
    let path;try{path=await asset((m[1]||m[2]||m[3]).trim(),from)}catch(e){if(strict)throw e;warnings.push(String(e));path=''}
    value=value.replace(m[0],path?'url("'+path+'")':'none');
   }return value;
  }
  for(const c of Object.values(CARDS)){
   if(c.token)continue;cards[c.id]={id:c.id,name:c.name,type:c.type,rar:c.rar||'',special:!!c.special};
   const template=document.createElement('template');template.innerHTML=cardHTML(c,null,undefined,'normal');
   for(const node of template.content.querySelectorAll('*')){
    for(const attr of [...node.attributes])if(attr.name.startsWith('on'))node.removeAttribute(attr.name);
    if(node.hasAttribute('src'))node.setAttribute('src',await asset(node.getAttribute('src')));
    if(node.hasAttribute('style'))node.setAttribute('style',await urls(node.getAttribute('style')));
   }faces[c.id]=template.innerHTML;
  }
  if(!Object.keys(cards).length)throw Error('Empty catalog');
  const css=[];
  for(const sheet of document.styleSheets){if(sheet.href?.endsWith('/community.css'))continue;try{for(const rule of sheet.cssRules)css.push(await urls(rule.cssText,sheet.href||location.href,false))}catch(e){warnings.push(String(e))}}
  return {cards,faces,assets,css:css.join('\n'),rootStyle:await urls(document.documentElement.getAttribute('style')||'',location.href,false),logo:await asset('./ilustracoes/logo-arcane-deck.webp'),warnings};
 });
 await mkdir(out+'/assets',{recursive:true});
 for(const [name,b64] of Object.entries(snapshot.assets))await writeFile(out+'/assets/'+name,Buffer.from(b64,'base64'));
 await writeFile(out+'/card-catalog.js','globalThis.PortalCardCatalog='+JSON.stringify({cards:snapshot.cards,faces:snapshot.faces,logo:snapshot.logo})+';\n');
 await writeFile(out+'/card-style.css',':root{'+snapshot.rootStyle+'}\n'+snapshot.css);
 for(const p of ['community.css','community.js','community-core.mjs','deck-pdf.js','suggestions.html'])await copyFile(p,out+'/'+p);
 await writeFile(out+'/community.html','<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Arcane Deck · Comunidade</title><link rel="stylesheet" href="./card-style.css"><link rel="stylesheet" href="./community.css"></head><body class="communityPage"><main id="communityRoot"><p>Carregando catálogo…</p></main><script src="./card-catalog.js"></script><script src="./deck-pdf.js"></script><script type="module" src="./community.js"></script></body></html>');
 console.log('Export:',Object.keys(snapshot.cards).length,'cards;',Object.keys(snapshot.assets).length,'assets.');if(snapshot.warnings.length)console.warn('CSS warnings:',snapshot.warnings.slice(0,20));
}finally{await browser?.close();server.close()}
