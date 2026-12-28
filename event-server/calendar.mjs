// Server deployment configuration. Only deployers may edit this file.
// Duplicate the entry with a unique ID and UTC start. Never recycle an ID.
export const calendar=[{
 id:'fortaleza-01',name:'Desafio das Ressonâncias',state:'closed',
 start:null,end:null,recovery:6*3600000,map:'fortress.webp',
 stages:[
  ['Entrada da Fortaleza','elite_maressa',21,85],
  ['Portão dos Vigilantes','elite_rosas',74,73],
  ['Arena dos Guardiões','elite_elfos',30,61],
  ['Fortaleza da Elite','boss_serpentes',72,51],
  ['Torre dos Arcanistas','boss_submundo',32,42],
  ['Salão dos Soberanos','fenrir',67,33],
  ['Câmara dos Mestres','master_selva',39,24],
  ['Santuário da Ressonância','master_dragoes',62,18]
 ],
 stageRewards:[
  {gold:100,packs:['mares','mares']},
  {gold:150,box:'rosas'},
  {gold:200,packs:['dragoes','flora']},
  {gold:250,card:'mamba',finish:'shiny'},
  {gold:300,card:'vig_9',finish:'full'},
  {gold:350,box:'howl'},
  {gold:400,packs:['wild','wild'],card:'boitata',finish:'full'},
  {gold:500,box:'dragoes',card:'dragao_renascido',finish:'golden'}
 ],
 // Signed-off definitions only. note is a zero-based cell in the 3x3 artwork.
 reward:null // {id,name,classification,description,note,ruleId}
}];
export const rules=new Map();
export function available(e,now){
 const r=e.reward;
 return ['scheduled','active'].includes(e.state)&&Number.isSafeInteger(e.start)&&
  e.end-e.start===604800000&&e.start<=now&&now<e.end&&e.recovery===21600000&&
  e.stages.length>0&&r&&r.id&&r.name&&r.description&&r.classification&&
  Number.isInteger(r.note)&&r.note>=0&&r.note<9&&rules.has(r.ruleId);
}
