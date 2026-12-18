// Disposable browser page. Check every card including the special energies.
async()=>{
 openEnemies();
 if(!document.querySelector('.royalPortrait .artw'))throw Error('Missing king portrait');
 for(const id of Object.keys(CARDS)){
  inspectCard(id);
  const panel=inspector.querySelector('.readBody'),card=inspector.querySelector('.printView .card');
  if(!panel||card.offsetHeight<100||panel.textContent.includes('undefined')||panel.scrollWidth>panel.clientWidth+2)throw Error('Inspection: '+id);
  if(['e_floresta','e_tripla'].includes(id)&&!card.querySelector('svg.gem'))throw Error('Energy symbol');
 }
 inspector.close();
 for(const win of [true,false]){
  Studio.finale(win,'nagara','Leo');
  const screen=document.querySelector('.decisive');
  if(!screen.textContent.includes(win?'Vitória':'Derrota')||!screen.textContent.includes('Leo')||!screen.querySelector('.royalImage').style.backgroundImage.includes('nagara'))throw Error('Verdict');
  screen.click();
 }
 return Object.keys(CARDS).length+' inspections + results';
}
