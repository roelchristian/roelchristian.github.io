// Use the same stops, coach and road solver as trips picked on the map.
import {views} from './estate.js';
import {highWalk,woodReturn,descent,fruitWalk,meadowWalk} from './parkWalks.js';
import {eastWalk} from './eastPark.js';
import {lakeCircuit,woodlandPromenades} from './parkroads.js';
import {stops} from './planner.js';
import {t} from './i18n.js';
import {sunPath} from './seasons.js';

const places=labels=>labels.map(name=>views.find(v=>v.label===name));
const copy=(en,pl,de)=>({pl,de})[document.documentElement.lang]||en;
const emit=detail=>document.dispatchEvent(new CustomEvent('beginjourney',{detail}));
export const outings=[
  ['arrival',['Arrival by carriage','Przyjazd powozem','Ankunft im Wagen'],['Inn','Main park gate','Court']],
  ['residence',['At the residence','W pałacu','Am Schloss'],['Terrace']],
  ['walk',['A walk in the park','Spacer po parku','Spaziergang im Park'],['Lake house','Marian grotto','Landing']],
  ['morning-walk',['The Countess’s morning walk','Poranny spacer hrabiny','Morgenspaziergang der Gräfin'],['South terrace prospect','Countess’s peonies','Flower promenade','Rose garden','Reading arbour','Breakfast garden','Croquet lawn']],
  ['glasshouses',['The formal gardens','Ogrody ozdobne','Die Ziergärten'],['Parterre','Orangery','Palm house','Winter galleries','Carpet bed','Tree nursery trials']],
  ['devotions',['Chapel and grotto','Kaplica i grota','Kapelle und Grotte'],['Chapel','Rose garden','Marian grotto']],
  ['promenade',['Round the Great Lake','Wokół Wielkiego Jeziora','Um den Großen See'],['Great Lake','First weir','Great Lake']],
  ['pleasure-drive',['Afternoon pleasure drive','Popołudniowa przejażdżka','Nachmittagsausfahrt'],['Court','Great Lake','Court']],
  ['east-drive',['Eastern park circuit','Przejażdżka po parku wschodnim','Ostparkrundfahrt'],['Court','Eastern park','Court']],
  ['grand-drive',['Lake and eastern park','Jezioro i park wschodni','See und Ostpark'],['Court','Great Lake','Eastern park','Court']],
  ['western-heights',['The western heights','Zachodnie wzgórza','Westliche Höhen'],['High walk','Woodland prospect','Willow cove']],
  ['wood-return',['Short woodland walk','Krótki spacer leśny','Kurzer Waldspaziergang'],['Great Lake','Willow cove']],
  ['old-fruit-trees',['By the old fruit trees','Wśród starych drzew owocowych','Bei den alten Obstbäumen'],['Counting room','Fruit walk','Pony meadow']],
  ['guest-drive',['By carriage to the lake house','Powozem do domu nad jeziorem','Mit der Kutsche zum Seehaus'],['Court','Lake house','Court']],
  ['deer-walk',['Deer and woodland','Zwierzyniec i las','Wildpark und Wald'],['Summer-house','Deer walk','Deer park']],
  ['western-sunset',['The western bank at sunset','Zachód słońca nad jeziorem','Abend am Westufer'],['Lake house','First weir','Palace prospect']],
  ['evening-gardens',['Evening promenade','Spacer wieczorny','Abendpromenade'],['Terrace','Rose garden','Chapel','Lower lawns','Landing','Marian grotto','Lake house','Lime lawn','Palm house','Parterre','Terrace']],
  ['establishments',['The working estate','Gospodarstwo dworskie','Der Wirtschaftshof'],['Stable yard','Family orchard','Orchard fork','Estate administration','Granary','Home farm','Farm labourers’ houses']]
];

// Split a closed circuit into open reaches. A route straight back to
// the same point would finish as soon as the walker set out.
export function promenade(){
  const n=lakeCircuit.length-1;
  const landing=views.find(v=>v.label==='Landing');
  const d=([x,z])=>Math.hypot(x-landing.x,z-landing.z);
  const origin=lakeCircuit.reduce((best,p,i)=>d(p)<d(lakeCircuit[best])?i:best,0);
  const at=i=>lakeCircuit[(origin+i)%n];
  const position=(i,label)=>({x:at(i)[0],z:at(i)[1],label,yaw:0,pitch:-.06});
  const gates=[0,Math.round(.25*n),Math.round(.5*n),Math.round(.75*n),n];
  return gates.map((i,k)=>k===0?position(0,'Great Lake'):{
    ...position(i,'Great Lake'),
    promenade:Array.from({length:i-gates[k-1]+1},(_,j)=>at(gates[k-1]+j))
  });
}

// Mark the actual line on each leg so the routing solver cannot skip
// the prospects by sending walkers straight down the carriage road.
function pleasureWalk(id,labels){
  let points;
  if(id==='western-heights')points=highWalk;
  else if(id==='wood-return')points=[...woodReturn,...highWalk.slice(highWalk.indexOf(descent)+1)];
  else{
    const join=eastWalk.indexOf(fruitWalk.at(-1))+1;
    points=[...fruitWalk,...eastWalk.slice(join),...meadowWalk.slice(1)];
  }
  if(id!=='old-fruit-trees'){
    const bank=woodlandPromenades[2],a=lakeCircuit.findIndex(([x,z])=>Math.hypot(x-points.at(-1)[0],z-points.at(-1)[1])<.01);
    const b=lakeCircuit.indexOf(bank[0]);
    points=[...points,...lakeCircuit.slice(a+1,b),...bank.slice(0,9)];
  }
  const start={x:points[0][0],z:points[0][1],yaw:Math.atan2(points[1][0]-points[0][0],points[0][1]-points[1][1]),pitch:.095,label:labels[0]};
  const legs=[];
  for(let i=0;i<points.length-1;i+=28){
    const promenade=points.slice(i,i+29),[x,z]=promenade.at(-1);
    legs.push({x,z,promenade,label:labels[Math.min(labels.length-1,Math.floor((i+28)*labels.length/points.length))]});
  }
  return {start,trip:{target:legs[0],legs,auto:true,mode:'foot'}};
}
export function journeyFor(id){
  const row=outings.find(o=>o[0]===id);
  if(!row)return;
  if(['western-heights','wood-return','old-fruit-trees'].includes(id))return pleasureWalk(id,row[2]);
  if(id==='grand-drive'||id==='arrival'||id==='pleasure-drive'||id==='guest-drive'||id==='east-drive'){
    const from=id==='arrival'?6:0;
    return {start:{...stops[from],yaw:0,pitch:0},trip:{from,to:0,lake:id==='grand-drive'?'grand':id==='east-drive'?'east':id==='guest-drive'?'guest':from===0,mode:'coach',target:stops[0],auto:true}};
  }
  const [start,...legs]=id==='promenade'?promenade():places(row[2]);
  return {start,trip:legs.length?{target:legs[0],legs,auto:true,mode:'foot'}:null};
}

export function excursions(camera,modes,reset,depart,place,clock){
  const trigger=document.getElementById('excursion-open');
  const sheet=document.createElement('dialog');
  sheet.id='excursions';
  sheet.setAttribute('aria-labelledby','outing-title');
  sheet.innerHTML='<section class="outing-head"><h2 id="outing-title"></h2><button type="button">×</button></section><div></div>';
  document.body.append(sheet);
  const close=sheet.querySelector('button'),list=sheet.lastElementChild;
  close.onclick=()=>sheet.close();
  const refresh=()=>trigger.textContent=copy('Walks and arrivals','Spacery i przyjazdy','Spaziergänge und Ankunft');
  refresh();
  document.addEventListener('sarnowlanguage',refresh);
  function launch(id){
    const selection=journeyFor(id);
    if(!selection)return;
    place(selection.start);
    if(id==='western-sunset')clock().setMinutes(sunPath(clock().day).set-24);
    if(selection.trip)emit(selection.trip);
  }
  function show(){
    modes.close();
    reset();
    sheet.querySelector('h2').textContent=trigger.textContent;
    close.setAttribute('aria-label',copy('Close','Zamknij','Schließen'));
    list.replaceChildren();
    for(const [i,[id,title,labels]] of outings.entries()){
      if(i===0||i===3){
        const h=document.createElement('h3');
        h.textContent=i===0?copy('Start a visit','Początek wizyty','Besuch beginnen'):copy('Excursions','Wycieczki','Ausflüge');
        list.append(h);
      }
      const button=document.createElement('button');
      button.dataset.outing=id;
      const name=document.createElement('strong'),names=document.createElement('small');
      name.textContent=copy(...title);
      names.textContent=labels.map(t).join('  ›  ');
      button.append(name,names);
      button.onclick=()=>{sheet.close();depart(()=>launch(id));};
      list.append(button);
    }
    sheet.showModal();list.scrollTop=0;
  }
  trigger.onclick=show;
  return {open:()=>sheet.open,arrive(id){
    if(id==='excursions')show();
    else if(id && outings.some(row=>row[0]===id))launch(id);
  }};
}
