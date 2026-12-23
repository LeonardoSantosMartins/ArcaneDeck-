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
  "elf_king": {
    "xPct": 2.1,
    "yPct": 24.8,
    "zoom": 1.59,
    "rotationDeg": 0
  },
  "aureon": {
    "xPct": -53.6,
    "yPct": -1.5,
    "zoom": 0.99,
    "rotationDeg": 0
  },
  "caipora": {
    "xPct": -8.8,
    "yPct": 5.4,
    "zoom": 1.06,
    "rotationDeg": 0
  },
  "c9": {
    "xPct": 22.1,
    "yPct": 29.8,
    "zoom": 1.38,
    "rotationDeg": 0
  }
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
