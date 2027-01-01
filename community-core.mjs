// Pure validation and vote logic, shared by editor and ranking.
export const VOTES=Object.freeze([2,1,-1]);
export function validDeck(catalog,deck){
 if(!deck||typeof deck.name!=='string'||!deck.name.trim()||deck.name.length>40||typeof deck.description!=='string'||deck.description.length>500||!Object.hasOwn(catalog,deck.king)||catalog[deck.king].type!=='king'||catalog[deck.king].token||!deck.cards||typeof deck.cards!=='object'||Array.isArray(deck.cards))return false;
 let total=0;
 for(const [id,n] of Object.entries(deck.cards)){
  if(!Object.hasOwn(catalog,id))return false;const c=catalog[id];
  if(c.token||c.type==='king'||!Number.isSafeInteger(n)||n<1||n>60||(c.type!=='energy'||c.special)&&n>4)return false;
  total+=n;
 }
 return total>=40&&total<=60;
}
export function tally(old,previous,next){
 if(!VOTES.includes(next)||previous!==0&&!VOTES.includes(previous))throw Error('Voto inválido');
 const counts={doubleLikes:old.doubleLikes,likes:old.likes,dislikes:old.dislikes},field=v=>v===2?'doubleLikes':v===1?'likes':'dislikes';
 if(previous)counts[field(previous)]--;
 counts[field(next)]++;
 if(Object.values(counts).some(n=>!Number.isSafeInteger(n)||n<0))throw Error('Contagem inválida');
 return {...counts,score:2*counts.doubleLikes+counts.likes-counts.dislikes};
}
