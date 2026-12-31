const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const b=fs.readFileSync(path.join(__dirname,'../beta.js'),'utf8');
const start=b.indexOf("const check=$('#checkVersion')");
const code=b.slice(start,b.indexOf("if('serviceWorker' in navigator",start));
const layout={},back={},menu=new Set(['on']),button=new Set();
const nodes={
 '#menu':{classList:{add:k=>menu.add(k),contains:k=>menu.has(k)}},
 '#preferences':{querySelector:s=>s==='.settingsLayout'?layout:back},
 '#modal':{classList:{contains:()=>false}},'#accountGate':{hidden:true},
 '#modeUpdateWarning':{hidden:true},'#updateTitle':{},'#versionInfo':{},
 '#checkVersion':{hidden:true,classList:{add:k=>button.add(k)},focus(){}}
};
const window={},document={addEventListener(){},querySelector(){return null}};
const api=new Function('window','document','$','menuPage','selectSettingsTab',
 "const G=null,phase=null,net={hidden:true},D={};\n"+code+"\nreturn showUpdateAvailable;");
const show=api(window,document,s=>nodes[s],p=>assert.equal(p,'preferences'),t=>assert.equal(t,'game'));
assert.equal(window.ArcaneUpdate.pending(),false);
show('Nova versão');
assert.ok(window.ArcaneUpdate.pending()&&window.ArcaneUpdate.locked());
assert.ok(menu.has('updatePending')&&button.has('updateAvailable'));
assert.ok(back.disabled&&layout.inert&&!nodes['#checkVersion'].hidden&&!nodes['#modeUpdateWarning'].hidden);
assert.equal(nodes['#versionInfo'].textContent,'Nova versão');
console.log('Update indicator: OK');
