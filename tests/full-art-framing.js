// Run with Node.js: node tests/full-art-framing.js
const assert=require('node:assert/strict');
require('../full-art-framing.js');
const f=global.FullArtFraming;
assert.deepEqual(f.fitValues(250,350,1600,900),{xPct:0,yPct:0,zoom:.4,rotationDeg:0});
assert.equal(f.fitValues(250,350,250,350).zoom,1);
const tall=f.fitValues(250,350,200,1000);
assert.equal(tall.zoom,.28);
assert.equal(tall.yPct,-4.3);
assert.equal(f.fitValues(0,0,0,0).zoom,1);
console.log('Full Art fit: OK');

// Approved framing must be injected into every Full Art rendering.
const approved={
  "elf_king": {"xPct":0,"yPct":28.2,"zoom":1.59,"rotationDeg":0},
  "aureon": {"xPct":-66.8,"yPct":1.2,"zoom":1.17,"rotationDeg":0},
  "caipora": {"xPct":-16,"yPct":-0.6,"zoom":0.99,"rotationDeg":0},
  "c9": {"xPct":23.7,"yPct":17,"zoom":1.38,"rotationDeg":0},
  "vig_19": {"xPct":-2,"yPct":43.8,"zoom":1.88,"rotationDeg":0},
  "nimbelia": {"xPct":45.4,"yPct":-0.2,"zoom":1,"rotationDeg":0},
  "nagara": {"xPct":5.6,"yPct":8.8,"zoom":1.18,"rotationDeg":0},
  "vig_20": {"xPct":-1.2,"yPct":40.8,"zoom":1.88,"rotationDeg":0},
  "vig_12": {"xPct":28.5,"yPct":8.1,"zoom":1.18,"rotationDeg":0},
  "elfo_aprendiz": {"xPct":16.8,"yPct":0.6,"zoom":1.01,"rotationDeg":0},
  "planta_arvore": {"xPct":-29.1,"yPct":19.8,"zoom":1.38,"rotationDeg":0},
  "boitata": {"xPct":-20,"yPct":5.9,"zoom":1.18,"rotationDeg":0},
  "boto_cardume": {"xPct":-37.2,"yPct":0.5,"zoom":1.01,"rotationDeg":0},
  "planta_broto": {"xPct":-25.2,"yPct":0.9,"zoom":1.01,"rotationDeg":0},
  "c2": {"xPct":-30.6,"yPct":-0.1,"zoom":1.07,"rotationDeg":0},
  "vig_13": {"xPct":8,"yPct":0.2,"zoom":1.01,"rotationDeg":0},
  "caveira_guerreira": {"xPct":-8,"yPct":8.4,"zoom":1.18,"rotationDeg":0},
  "caveirinho": {"xPct":10.4,"yPct":-0.4,"zoom":1.01,"rotationDeg":0},
  "c4": {"xPct":-36,"yPct":3.1,"zoom":1.07,"rotationDeg":0},
  "planta_colosso": {"xPct":-30.8,"yPct":8.6,"zoom":1.18,"rotationDeg":0},
  "cuca": {"xPct":-13.2,"yPct":11.4,"zoom":1.25,"rotationDeg":0},
  "curupira": {"xPct":55.3,"yPct":3.7,"zoom":1.07,"rotationDeg":0},
  "dragao_montanha": {"xPct":-56,"yPct":6.8,"zoom":1.15,"rotationDeg":0},
  "dragao_brasa": {"xPct":-25.6,"yPct":9,"zoom":1.18,"rotationDeg":0},
  "dragao_ventos": {"xPct":-17.2,"yPct":0.4,"zoom":1.01,"rotationDeg":0},
  "dragao_guardiao": {"xPct":-52.2,"yPct":0.3,"zoom":1.01,"rotationDeg":0},
  "dragao_renascido": {"xPct":-49.1,"yPct":0.3,"zoom":1.07,"rotationDeg":0},
  "nuvens_escorpiao": {"xPct":31.9,"yPct":8.7,"zoom":1.18,"rotationDeg":0},
  "flor_renascer": {"xPct":-0.4,"yPct":-1,"zoom":0.97,"rotationDeg":0},
  "gorgona_dunas": {"xPct":-31.2,"yPct":0.6,"zoom":1.01,"rotationDeg":0},
  "vig_18": {"xPct":-30.2,"yPct":-0.8,"zoom":1.01,"rotationDeg":0},
  "serpente_guarda": {"xPct":0.4,"yPct":2.1,"zoom":1.01,"rotationDeg":0},
  "iara": {"xPct":-41.9,"yPct":0.1,"zoom":1.01,"rotationDeg":0},
  "c7": {"xPct":-30.2,"yPct":2.5,"zoom":1.07,"rotationDeg":0},
  "c6": {"xPct":-20,"yPct":0,"zoom":1.01,"rotationDeg":0},
  "mamba": {"xPct":-25.5,"yPct":-0.1,"zoom":1.01,"rotationDeg":0},
  "nuvens_correio": {"xPct":15.9,"yPct":-1,"zoom":1.01,"rotationDeg":0},
  "vig_21": {"xPct":-54.4,"yPct":0.8,"zoom":1.01,"rotationDeg":0},
  "mares_feiticeira": {"xPct":-13.2,"yPct":-1.2,"zoom":1.01,"rotationDeg":0},
  "nuvens_protetora": {"xPct":18,"yPct":0.6,"zoom":1.01,"rotationDeg":0},
  "nuvens_rato": {"xPct":22.4,"yPct":-0.9,"zoom":1.01,"rotationDeg":0},
  "ovos": {"xPct":-16.8,"yPct":1.2,"zoom":1.13,"rotationDeg":0},
  "vig_23": {"xPct":37.2,"yPct":-0.6,"zoom":1.01,"rotationDeg":0},
  "peixes": {"xPct":-30.3,"yPct":0,"zoom":1.01,"rotationDeg":0},
  "c8": {"xPct":-25.7,"yPct":-0.6,"zoom":1.07,"rotationDeg":0},
  "c1": {"xPct":-32.1,"yPct":3,"zoom":1.07,"rotationDeg":0},
  "saci": {"xPct":-16.8,"yPct":0.7,"zoom":1.01,"rotationDeg":0},
  "coral": {"xPct":-21.1,"yPct":-0.5,"zoom":1.01,"rotationDeg":0},
  "serpente_venenosa": {"xPct":-37.7,"yPct":0.3,"zoom":1.01,"rotationDeg":0},
  "vig_3": {"xPct":32.4,"yPct":0.6,"zoom":1.01,"rotationDeg":0},
  "nuvens_raposa": {"xPct":25,"yPct":0.8,"zoom":1.01,"rotationDeg":0},
  "vig_6": {"xPct":61.8,"yPct":-0.6,"zoom":1.01,"rotationDeg":0},
  "nuvens_batedora": {"xPct":44.4,"yPct":-0.9,"zoom":1.01,"rotationDeg":0},
  "chamado_dragoes": {"xPct":-37.5,"yPct":5.2,"zoom":1.13,"rotationDeg":0},
  "vig_1": {"xPct":-33.1,"yPct":-0.3,"zoom":1.01,"rotationDeg":0},
  "evolucao_guiada": {"xPct":44.8,"yPct":-4.3,"zoom":1.13,"rotationDeg":0},
  "renascer_flora": {"xPct":18.8,"yPct":4.1,"zoom":1.13,"rotationDeg":0},
  "nuvens_reprimenda": {"xPct":8.4,"yPct":0.6,"zoom":1.01,"rotationDeg":0},
  "m1": {"xPct":-37.1,"yPct":-1.2,"zoom":1.07,"rotationDeg":0},
  "i1": {"xPct":41.4,"yPct":-0.6,"zoom":1.07,"rotationDeg":0},
  "cinzas": {"xPct":-50.2,"yPct":1.7,"zoom":1.08,"rotationDeg":0},
  "farejar_ferramentas": {"xPct":-24,"yPct":0.6,"zoom":1.13,"rotationDeg":0},
  "troca_estrategica": {"xPct":70,"yPct":-0.7,"zoom":1.13,"rotationDeg":0},
  "nuvens_condutor": {"xPct":-26.8,"yPct":-0.5,"zoom":1.01,"rotationDeg":0},
  "vig_22": {"xPct":-48,"yPct":-0.6,"zoom":1.01,"rotationDeg":0}
};
for(const [id,p] of Object.entries(approved)){
 const html=f.applyPreset('<div class="card finish-full t-king" style=""><div class="artw" style="background-image:url(\'art.png\')"></div></div>',id);
 assert(html.includes('--full-art-x:'+p.xPct+'%;'));
 assert(html.includes('--full-art-y:'+p.yPct+'%;'));
 assert(html.includes('--full-art-zoom:'+p.zoom+';'));
 assert(html.includes('--full-art-angle:'+p.rotationDeg+'deg;'));
 assert(html.includes('class="framing-art-layer"'));
}
console.log('Approved Full Art presets: OK');

for(const [id,p] of Object.entries(approved)){
 const html=f.applyPreset('<div class="card finish-golden t-king" style=""><div class="artw" style="background-image:url(\'art.png\')"></div></div>',id);
 assert(html.includes('finish-golden'));assert(html.includes('class="framing-art-layer"'));assert(html.includes('--full-art-x:'+p.xPct+'%;'));assert(html.includes('--full-art-zoom:'+p.zoom+';'));
}
console.log('Golden framing presets: OK');
