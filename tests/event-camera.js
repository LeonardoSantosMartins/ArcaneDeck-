// Run: node tests/event-camera.js
const fs=require('node:fs'),path=require('node:path');
const js=fs.readFileSync(path.join(__dirname,'../events.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'../special.css'),'utf8');
const helpers=js.slice(js.indexOf(' function reachedCount('),js.indexOf(' const duration='));
new Function(helpers+"const check=(v,m)=>{if(!v)throw Error(m)};\ncheck(reachedCount(new Set([0,1,4,7]),8)===2,'skip not counted');\ncheck(reachedCount(new Set([1,2]),8)===0,'first required');\ncheck(reachedCount(new Set([0,1,2,3,4,5,6,7]),8)===8,'completion');\ncheck(stageReached(0,0,8)&&!stageReached(1,0,8),'initial');\ncheck(stageReached(1,1,8)&&!stageReached(2,1,8),'next only');\ncheck(stageReached(7,8,8)&&!stageReached(8,8,8)&&!stageReached(-1,8,8),'bounds');\nfor(const [vw,vh] of [[1200,760],[380,450],[900,400],[320,580]]){\n const w=Math.max(vw,vh)*1.1,h=w;\n for(const [x,y] of [[21,85],[74,73],[30,61],[72,51],[32,42],[67,33],[39,24],[62,18]]){\n  const [l,t]=cameraOffset(x,y,w,h,vw,vh);\n  check(l<=0&&t<=0&&l+w>=vw-1e-7&&t+h>=vh-1e-7,'covers viewport');\n  check(w*x/100+l>=0&&w*x/100+l<=vw&&h*y/100+t>=0&&h*y/100+t<=vh,'arena visible');\n }\n}\n")();
if(!js.includes('b.disabled=locked')||!js.includes('if(!stageReached(selected,reachedCount(data.wins')||!css.includes('overflow:clip;container-type:size')||js.includes('viewport.scrollTo('))throw Error('Event UI guard or camera missing');
console.log('Event camera and progression: OK');
