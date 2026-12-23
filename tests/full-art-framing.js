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
