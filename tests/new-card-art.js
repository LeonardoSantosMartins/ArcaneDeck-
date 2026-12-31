// Run with Node.js: node tests/new-card-art.js
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('index.html'), sw=read('sw.js');
const cards={
  "elfo_jovem": "Lior, Jovem Elfo.png",
  "elfo_construtor": "Thalen, Elfo Construtor.png",
  "menino_selvagem": "Menino Selvagem.png",
  "tempestade": "Tempestade.png"
};
const sources={elfo_jovem:'archetypes.js',elfo_construtor:'archetypes.js',menino_selvagem:'encantos-selva.js',tempestade:'mares.js'};
const body=html.match(/function artBackground\(c\)\{[\s\S]*?\n\}/)[0];
const render=new Function(body+';return artBackground')();
for(const [id,name] of Object.entries(cards)){
 const source=read(sources[id]).split('\n').find(line=>line.includes("('"+id+"',"));
 const expected='./ilustracoes/'+encodeURIComponent(name);
 assert.ok(source.includes("customArt:'"+expected+"'")&&source.includes('customArtReady:true'),id+' must have its own art');
 assert.ok(!source.includes('artProxy:'),id+' must not use a proxy');
 assert.ok(!source.includes('seaPlaceholder:true'),id+' must not use placeholder art');
 const png=fs.readFileSync(path.join(root,'ilustracoes',name));
 assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(render({id,customArt:expected,customArtReady:true}),"url('"+expected+"')");
 assert.ok(sw.includes(expected.slice(2)),id+' must be available to the offline media cache');
}
assert.ok(read('lore.js').includes('"art":"ilustracoes/Reino Silvavento.png"'));
assert.ok(sw.includes('ilustracoes/Reino%20Silvavento.png'));
assert.ok(fs.existsSync(path.join(root,'ilustracoes','Reino Silvavento.png')));
console.log('New card art: OK');
