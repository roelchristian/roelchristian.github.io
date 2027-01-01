import {northLawnWalk,southLawnWalk} from './lakeLawn.js';
import {westWalks,westRide} from './westRoutes.js';
import {beechRise} from './parkWalks.js';
// Use the same stops, coach and road solver as trips picked on the map.
import {inletPaths} from './inletWalk.js';
import {ridingPaths} from './ridingRoutes.js';
import {views} from './estate.js';
import {highWalk,woodReturn,descent,fruitWalk,meadowWalk} from './parkWalks.js';
import {eastWalk} from './eastPark.js';
import {lakeFoot,lakeCircuit,woodlandPromenades,northRounds} from './parkroads.js';
import {stops,previewOuting} from './planner.js';
import * as cartography from './map.js';
import {t} from './i18n.js';
import {sunPath} from './seasons.js';

const places=labels=>labels.map(name=>views.find(v=>v.label===name));
const copy=(en,pl,de)=>({pl,de})[document.documentElement.lang]||en;
const emit=detail=>document.dispatchEvent(new CustomEvent('beginjourney',{detail}));
const northernWalks=[
  ['lower-turn',['The nursery meadow','Łąka przy szkółce','Wiese an der Baumschule'],['Court','Lower park','Court']],
  ['mill-meadow',['The mill meadows','Łąki przy młynie','Mühlwiesen'],['First weir','Mill lane','First weir']],
  ['orchard-walk',['Orchard circuit','Wokół sadu','Obstgartenrunde'],['Eastern park','Fruit walk','Eastern park']],
  ['hay-walk',['The hayfield and old oaks','Sianożęć i stare dęby','Heuwiese und alte Eichen'],['North meadow','North meadow']],
  ['glade-walk',['The forester’s clearing','Polana leśniczego','Försterlichtung'],['North wood','Forester’s shelter','North wood']],
  ['forester-walk',['Deep into the northern beech wood','W głąb północnej buczyny','Durch den nördlichen Buchenwald'],['North wood','Forester’s shelter','North wood']]
];
export const outings=[
  ...northernWalks,
  ['west-drive',['Western park circuit','Przejażdżka po parku zachodnim','Westparkrundfahrt'],['Court','Swiss cottage','Court']],
  ['west-ravine',['Up the Alder ravine','W górę Wąwozu Olszowego','Durch die Erlenschlucht'],['Beech glade','Alder ravine','Swiss cottage']],
  ['west-ride',['The high forest ride','Konno przez wysoki las','Höhenritt im Forst'],['North ride fork','Western ridge','South ride fork']],
  ['arrival',['Arrival by carriage','Przyjazd powozem','Ankunft im Wagen'],['Inn','Main park gate','Court']],
  ['residence',['At the residence','W pałacu','Am Schloss'],['Terrace']],
  ['walk',['A walk in the park','Spacer po parku','Spaziergang im Park'],['Lime lawn','Marian grotto','Landing']],
  ['lake-lawn-walk',['Around the Great Lake Lawn','Wokół Wielkiej Polany nad Jeziorem','Rund um die Große Seewiese'],['Great Lake Lawn','South lawn walk','Shore walk','Northern hollow','Great Lake Lawn']],
  ['morning-walk',['The Countess’s morning walk','Poranny spacer hrabiny','Morgenspaziergang der Gräfin'],['South terrace prospect','Countess’s peonies','Flower promenade','Rose garden','Reading arbour','Breakfast garden','Croquet lawn']],
  ['glasshouses',['The formal gardens','Ogrody ozdobne','Die Ziergärten'],['Parterre','Orange garden','Orangery','Garden saloon','Winter galleries','Palm house','Orchid house']],
  ['forcing-garden',['Under glass','Pod szkłem','Unter Glas'],['Orange garden','Tree nursery trials','Vinery · North','Pineapple house','Cut flowers','Warm house']],
  ['devotions',['Chapel and grotto','Kaplica i grota','Kapelle und Grotte'],['Chapel','Rose garden','Marian grotto']],
  ['promenade',['Round the Great Lake','Wokół Wielkiego Jeziora','Um den Großen See'],['Landing','First weir','Brook footbridge','Palace prospect','Willow cove','Upper mill site','Landing']],
  ['inlet-walk',['Between the two brooks','Między potokami','Zwischen den Bächen'],['Upper mill site','Inlet footbridges','Upper mill site']],
  ['lake-return',['Row to the Seehaus and walk back','Łodzią do domu nad jeziorem i pieszo z powrotem','Zum Seehaus rudern und zu Fuß zurück'],['Landing','Lake house landing','Palace prospect','Willow cove','Upper mill site','Landing']],
  ['pleasure-drive',['Afternoon pleasure drive','Popołudniowa przejażdżka','Nachmittagsausfahrt'],['Court','Great Lake','Court']],
  ['east-drive',['Eastern park circuit','Przejażdżka po parku wschodnim','Ostparkrundfahrt'],['Court','Eastern park','Court']],
  ['north-drive',['Northern park circuit','Przejażdżka po parku północnym','Nordparkrundfahrt'],['Court','North wood','North meadow','Eastern park','Court']],
  ['grand-drive',['Lake and eastern park','Jezioro i park wschodni','See und Ostpark'],['Court','Great Lake','Eastern park','Court']],
  ['western-heights',['The western heights','Zachodnie wzgórza','Westliche Höhen'],['High walk','Woodland prospect','Willow cove']],
  ['wood-return',['Short woodland walk','Krótki spacer leśny','Kurzer Waldspaziergang'],['Great Lake','Willow cove']],
  ['old-fruit-trees',['By the old fruit trees','Wśród starych drzew owocowych','Bei den alten Obstbäumen'],['Counting room','Fruit walk','Pony meadow']],
  ['guest-drive',['By carriage to the lake house','Powozem do domu nad jeziorem','Mit der Kutsche zum Seehaus'],['Court','Lake house','Court']],
  ['deer-walk',['Deer and woodland','Zwierzyniec i las','Wildpark und Wald'],['South lawn','Deer walk','Deer park']],
  ['western-sunset',['The western bank at sunset','Zachód słońca nad jeziorem','Abend am Westufer'],['Alder bridge','Alder loggia','Lake house','Palace prospect']],
  ['evening-gardens',['Evening promenade','Spacer wieczorny','Abendpromenade'],['Terrace','Rose garden','Chapel','Lower lawns','Landing','Marian grotto','Lime lawn','Palm house','Parterre','Terrace']],
  ['south-lawn',['The south lawn and orchard','Trawnik południowy i sad','Südrasen und Obstgarten'],['Kitchen court','Household court','South lawn','Family orchard','Wash-house','Home farm court']],
  ['outer-beeches',['Beyond the beech wood','Za buczyną','Jenseits des Buchenwalds'],['High walk','Beech glade','Oak shelter','Woodland prospect']],
  ['upper-pasture',['Across the southern pasture','Przez południowe pastwisko','Über die Südweide'],['Green theatre','Upper hay walk','Deer wicket','Deer walk']],
  ['upper-village',['From the farm to the forest','Z folwarku pod las','Vom Gutshof zum Waldrand'],['North-west farm','West cottages','Stackyard','Upper village well','Orchard shrine','Upper Sarnów','Forest crofts']],
  ['establishments',['The working estate','Gospodarstwo dworskie','Der Wirtschaftshof'],['Stable avenue','Stable yard','Covered riding school','Paddock','Estate administration','Granary','Home farm','Farm labourers’ houses']]
];

// Keep each reach tied to the path, including both ends of the pier.
// Resolve the closest station in travel order, never loop back across water.
export function promenade(){
  const labels=outings.find(row=>row[0]==='promenade')[2];
  const stops=[{...places(['Landing'])[0],yaw:0}];
  let first=0;
  for(const destination of places(labels.slice(1))){
    let end=lakeFoot.length-1,best=Infinity;
    if(destination.label!=='Landing')for(let i=first+1;i<lakeFoot.length;i++){
      const [x,z]=lakeFoot[i],d=(x-destination.x)**2+(z-destination.z)**2;
      if(d<best){best=d;end=i;}
    }
    const [x,z]=lakeFoot[end];
    stops.push({x,z,label:destination.label,promenade:lakeFoot.slice(first,end+1)});
    first=end;
  }
  return stops;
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
const rides=[
  ['school-ride',['From the stables to the manège','Ze stajni na maneż','Vom Stall zum Reitplatz'],['Stable yard','Covered riding school','Open manège']],
  ['north-ride',['Morning ride to the north wood','Poranna przejażdżka do północnego lasu','Morgenritt zum Nordholz'],['Open manège','North paddock','North meadow','Main park gate','North wood','Open manège']],
  ['south-ride',['Southern gallop','Galop na południowych łąkach','Galopp über die Südwiesen'],['Stable yard','Upper hay walk','South lawn','Stable yard']],
  ['school-figures',['Figure of eight in the manège','Ósemka na maneżu','Acht auf dem Reitplatz'],['Open manège','North paddock']],
  ['paddock-round',['Exercise track around the paddocks','Wokół padoków','Runde um die Koppeln'],['North paddock','North paddock']],
  ['lake-ride',['Outer lake ride','Konno wokół Wielkiego Jeziora','Äußerer Seeritt'],['Stable yard','Covered riding school','Open manège','North paddock','North meadow','First weir','North wood','Oak shelter','Upper mill site','Deer wicket','Stable yard']]
];
// Use short reaches, so resuming the return never picks an outward chord
// on the shared approach. Keep the original place names for the travel bar.
function guidedCircuit(points,labels,mounted){
  const [[x,z],[u,v]]=points;
  const start={x,z,yaw:Math.atan2(u-x,z-v),pitch:mounted?-.075:.06,label:labels[0],mounted};
  const legs=[];
  let previous=0;
  for(const label of labels.slice(1)){
    const view=views.find(v=>v.label===label);
    let end=points.length-1;
    if(label!==labels.at(-1)){
      let best=Infinity;
      for(let k=previous+1;k<points.length;k++){
        const gap=Math.hypot(points[k][0]-view.x,points[k][1]-view.z);
        if(gap<best){best=gap;end=k;}
      }
    }
    while(previous<end){
      const next=Math.min(end,previous+(mounted?56:32)),[x,z]=points[next];
      legs.push({x,z,label,mounted,promenade:points.slice(previous,next+1)});
      previous=next;
    }
  }
  return {start,trip:{target:legs[0],legs,auto:true,mode:mounted?'horse':'foot'}};
}
const expeditions=[
  ['belweder-walk',['The ascent of Belweder','Wejście na Belweder','Aufstieg zum Belweder'],['Court','Belweder']],
  ['nahuj-drive',['To Nahujowice','Do Nahujowic','Nach Nahujowice'],['Court','Nahujowice']],
  ['station-drive',['The railway at Drohobycz','Kolej w Drohobyczu','Die Eisenbahn in Drohobycz'],['Court','Drohobycz station']]
];

export function journeyFor(id){
  const ride=rides.findIndex(row=>row[0]===id);
  if(ride>=0)return guidedCircuit(ridingPaths[ride],rides[ride][2],true);
  const longer=expeditions.find(row=>row[0]===id);
  if(longer){
    const [origin,name]=longer[2];
    if(id==='belweder-walk'){
      const [start,target]=places([origin,name]);
      return {start,trip:{target,legs:[target],auto:true,mode:'foot'}};
    }
    const to=stops.findIndex(stop=>stop.label===name);
    if(to<0)return;
    return {start:{...stops[0],yaw:0,pitch:0},trip:{from:0,to,mode:'coach',target:stops[to],auto:true}};
  }
  const row=outings.find(o=>o[0]===id);
  if(!row)return;
  if(id==='lake-lawn-walk'){
    // Follow the two planted margins, including their bends and the common
    // gravel junction. Cut across only on the lower parterre's cross walk.
    const head=[0,southLawnWalk[0][1]];
    const path=[head,...southLawnWalk,...northLawnWalk.slice(0,-1).reverse(),head];
    return guidedCircuit(path,row[2],false);
  }
  if(id==='west-ride')return guidedCircuit(westRide,row[2],true);
  if(id==='west-ravine'){
    const [out,,spring,meadow,,,,steps]=westWalks;
    const closest=(path,[a,b])=>path.reduce((i,[x,z],j)=>
      Math.hypot(x-a,z-b)<Math.hypot(path[i][0]-a,path[i][1]-b)?j:i,0);
    const path=[...out,...spring.slice(1),...beechRise.slice(closest(beechRise,spring.at(-1))+1),
      ...meadow.slice(1,closest(meadow,steps[0])),...steps];
    return guidedCircuit(path,row[2],false);
  }
  if(Object.hasOwn(northRounds,id))return guidedCircuit(northRounds[id],row[2],false);
  if(['western-heights','wood-return','old-fruit-trees'].includes(id))return pleasureWalk(id,row[2]);
  if(id==='west-drive'||id==='north-drive'||id==='grand-drive'||id==='arrival'||id==='pleasure-drive'||id==='guest-drive'||id==='east-drive'){
    const from=id==='arrival'?6:0;
    return {start:{...stops[from],yaw:0,pitch:0},trip:{from,to:0,lake:id==='west-drive'?'west':id==='north-drive'?'north':id==='grand-drive'?'grand':id==='east-drive'?'east':id==='guest-drive'?'guest':from===0,mode:'coach',target:stops[0],auto:true}};
  }
  if(id==='inlet-walk'){
    const bank=inletPaths[0][0];
    const at=([x,z])=>lakeCircuit.findIndex(([u,v])=>Math.hypot(x-u,z-v)<.01);
    const a=at(bank[0]),b=at(bank.at(-1)),m=at([531,595]);
    const outbound=[...lakeCircuit.slice(a,m+1).reverse(),...bank.slice(1,13)];
    const home=[...bank.slice(12),...lakeCircuit.slice(m,b).reverse()];
    const legs=[outbound,home].map((promenade,i)=>{
      const [x,z]=promenade.at(-1);
      return {x,z,label:row[2][i+1],promenade};
    });
    return {start:{x:531,z:595,label:row[2][0],yaw:-2.4,pitch:-.12},trip:{target:legs[0],legs,auto:true,mode:'foot'}};
  }
  if(id==='lake-return'){
    const [start,landing]=places(row[2].slice(0,2));
    const target={...landing,crossing:true};
    const [, , ,prospect,...returnWalk]=promenade();
    const legs=[target,{...prospect,promenade:undefined},...returnWalk];
    return {start,trip:{target,legs,auto:true,mode:'foot'}};
  }
  const [start,...legs]=id==='promenade'?promenade():places(row[2]);
  return {start,trip:legs.length?{target:legs[0],legs,auto:true,mode:'foot'}:null};
}

const groups=[
  [['Near you','W pobliżu','In der Nähe']],
  [['Palace and gardens','Pałac i ogrody','Schloss und Gärten'],['residence','morning-walk','south-lawn','glasshouses','devotions','evening-gardens']],
  [['Lake and park','Jezioro i park','See und Park'],['walk','lake-lawn-walk','promenade','lake-return','inlet-walk','west-ravine','western-heights','wood-return','outer-beeches','upper-pasture','deer-walk','western-sunset']],
  [['Northern parks','Park północny','Nordpark'],northernWalks.map(([id])=>id)],
  [['On horseback','Konno','Zu Pferd'],[...rides.map(([id])=>id),'west-ride']],
  [['Carriage drives','Przejażdżki powozem','Kutschfahrten'],['arrival','pleasure-drive','east-drive','north-drive','west-drive','grand-drive','guest-drive']],
  [['Estate life','Życie w majątku','Gutsleben'],['establishments','upper-village','old-fruit-trees']],
  [['Longer journeys','Dalsze wyprawy','Weitere Ausflüge'],expeditions.map(([id])=>id)]
];
const catalogue=[...outings,...rides,...expeditions];
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const distanceText=d=>d>=1000?(d/1000).toLocaleString(document.documentElement.lang,{maximumFractionDigits:2})+' km':Math.ceil(d)+' m';
const nearItems=camera=>views.filter(v=>!v.y && !v.aerial && !v.inPalace && !v.railRise && gap(camera,v)>5)
  .map(v=>({target:v,d:gap(camera,v)})).sort((a,b)=>a.d-b.d).slice(0,5);

// Save the outing name and leg number, never the mutable road geometry.
// Rebuild the itinerary on reload from the current estate plan.
export function fromHere({start,trip},camera){
  if(trip?.mode==='coach')return trip;
  if(trip && gap(camera,start)<.35)return trip;
  return {mode:'foot',auto:true,target:start,legs:[start,...(trip?.legs??[])],approach:true};
}

function thumbnail(canvas,paths,start,camera){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  const ratio=Math.min(2,devicePixelRatio||1);
  canvas.width=Math.round(w*ratio);
  canvas.height=Math.round(h*ratio);
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  ctx.setTransform(ratio,0,0,ratio,w*ratio/2,h*ratio/2);
  ctx.lineJoin=ctx.lineCap='round';
  let top=start.x,bottom=start.x,left=start.z,right=start.z;
  for(const path of paths)for(const [x,z] of path){
    top=Math.min(top,x);bottom=Math.max(bottom,x);
    left=Math.max(left,z);right=Math.min(right,z);
  }
  const x=(top+bottom)/2,z=(left+right)/2;
  const scale=Math.min((w-34)/Math.max(90,left-right),(h-34)/Math.max(65,bottom-top));
  cartography.paperMap(ctx,w,h,{x,z,scale,hideNames:true},camera,false,null);
  const point=(a,b)=>[(z-b)*scale,(a-x)*scale];
  ctx.beginPath();
  for(const path of paths)path.forEach(([a,b],i)=>{
    if(i===0)ctx.moveTo(...point(a,b));
    else ctx.lineTo(...point(a,b));
  });
  ctx.lineWidth=6;ctx.strokeStyle='#ffffffdc';ctx.stroke();
  ctx.lineWidth=3;ctx.strokeStyle='#1665cb';ctx.stroke();
  function pin(a,b,r,colour){
    ctx.beginPath();ctx.arc(...point(a,b),r,0,Math.PI*2);
    ctx.fillStyle=colour;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
  }
  const last=paths.at(-1)?.at(-1);
  if(last)pin(...last,6,'#174ba0');
  pin(start.x,start.z,5,'#116c58');
}

export function excursions(camera,modes,reset,depart,place,clock){
  const trigger=document.getElementById('excursion-open');
  const sheet=document.createElement('dialog');
  sheet.id='excursions';
  sheet.setAttribute('aria-labelledby','outing-title');
  sheet.innerHTML='<section class="outing-head"><button class="outing-back" hidden>‹</button><h2 id="outing-title"></h2><button class="outing-close">×</button></section><section class="outing-groups"></section><div class="outing-body"></div><section class="outing-actions" hidden></section>';
  document.body.append(sheet);
  const close=sheet.querySelector('.outing-close'),back=sheet.querySelector('.outing-back');
  const list=sheet.querySelector('.outing-body'),choices=sheet.querySelector('.outing-groups');
  const heading=sheet.querySelector('h2'),actions=sheet.querySelector('.outing-actions');
  let group=0,cleanup,previous;
  const stop=()=>{cleanup?.();cleanup=null;};
  close.onclick=()=>sheet.close();
  sheet.addEventListener('close',stop);
  sheet.addEventListener('cancel',e=>{if(!back.hidden){e.preventDefault();back.click();}});
  const refresh=()=>trigger.textContent=copy('Guided tours','Trasy z przewodnikiem','Geführte Touren');
  refresh();
  document.addEventListener('sarnowlanguage',()=>{refresh();if(sheet.open)directory();});
  function launch(id,selection=journeyFor(id),here=false){
    if(!selection)return;
    if(!here){
      const source=selection.start;
      place(views.some(v=>v.label===source.label)?source:{...source,label:'Landing'});
      if(id==='western-sunset')clock().setMinutes(sunPath(clock().day).set-24);
    }
    const trip=here?fromHere(selection,camera):selection.trip;
    if(trip)emit({...trip,outing:id});
  }
  function node(tag,text,parent){
    const n=document.createElement(tag);
    if(text!=null)n.textContent=text;
    parent.append(n);return n;
  }
  function detail(row,item){
    stop();
    const [id,titles,labels]=row;
    const selection=item?{start:item.target,trip:null}:journeyFor(id);
    if(!selection)return;
    const {start,trip}=selection;
    const coach=trip?.mode==='coach';
    const canStart=!camera.boat&&!camera.aerial&&!camera.carriage&&!camera.water&&!camera.stair;
    const approach=gap(camera,start);
    heading.textContent=item?t(start.label):copy(...titles);
    choices.hidden=true;
    actions.hidden=back.hidden=false;
    list.replaceChildren();
    actions.replaceChildren();
    sheet.classList.add('preview');
    back.focus({preventScroll:true});
    const canvas=node('canvas',null,list);
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',labels.map(t).join(' → '));
    const summary=node('p',null,list);
    summary.className='outing-summary';summary.setAttribute('role','status');
    const crossing=id==='lake-return';
    const type=crossing?copy('Rowing and walking','Łodzią i pieszo','Rudern und Wandern'):coach?t('Carriage'):trip?.mode==='horse'?t('Horseback'):t('On foot');
    const preview=trip||canStart&&approach>1&&fromHere(selection,camera);
    const origin=trip?start:{...camera,mounted:false};
    summary.textContent=preview?copy('Finding route…','Wyznaczanie trasy…','Route wird berechnet…'):distanceText(approach)+' · '+copy('as the crow flies','w linii prostej','Luftlinie');
    let cancel,observer,frame,paths=[],alive=true;
    function repaint(){
      cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{if(alive)thumbnail(canvas,paths,!trip&&paths.length?origin:start,camera);});
    }
    cleanup=()=>{
      alive=false;cancel?.();observer?.disconnect();cancelAnimationFrame(frame);
      canvas.width=canvas.height=0;
    };
    const itinerary=node('ol',null,list);
    for(const label of labels)node('li',t(label),itinerary);
    if(crossing)node('p',camera.lakeFrozen?
      copy('The crossing is closed while the lake is frozen.','Przeprawa jest zamknięta, gdy jezioro jest zamarznięte.','Bei Eis ist die Überfahrt gesperrt.'):
      copy('Board at the landing and row along the marked course. Go ashore at the Seehaus to resume the guided walk.',
      'Wsiądź do łodzi i wiosłuj wyznaczoną trasą. Wysiądź przy domu nad jeziorem, aby kontynuować spacer.',
      'Am Steg einsteigen und dem markierten Kurs folgen. Am Seehaus aussteigen, um den geführten Spaziergang fortzusetzen.'),list);
    if(id==='western-sunset')node('p',copy('Starting there sets the clock to 24 minutes before sunset. Walking from here keeps the present time.',
      'Rozpoczęcie na miejscu ustawi czas na 24 minuty przed zachodem słońca. Idąc stąd, zachowasz obecną porę.',
      'Beim Start vor Ort wird die Uhr auf 24 Minuten vor Sonnenuntergang gestellt. Von hier aus bleibt die Uhrzeit unverändert.'),list);
    if(!canStart)node('p',copy('Choose a starting point on foot or on horseback.','Wybierz miejsce startu pieszo lub konno.','Bitte zu Fuß oder zu Pferd starten.'),list);
    const here=node('button',trip?copy('From here','Wyrusz stąd','Von hier aus'):copy('Walk there','Idź tam','Dorthin gehen'),actions);
    here.disabled=!canStart||(!trip&&approach<=1);
    if(trip && canStart && approach>5)node('small',copy('To start','Do początku','Zum Start')+' ≈ '+distanceText(approach),here);
    const now=node('button',trip?copy('Start there','Zacznij na miejscu','Dort starten'):copy('Visit instantly','Przenieś się','Direkt besuchen'),actions);
    function startTrip(fromCurrent){
      stop();
      sheet.close();
      const plan=document.getElementById('plan');
      if(plan.open)plan.close();
      if(fromCurrent)launch(id,selection,true);
      else depart(()=>launch(id,selection));
    }
    now.onclick=()=>startTrip(false);
    here.onclick=()=>startTrip(true);
    list.scrollTop=0;
    if(preview){
      here.disabled=true;
      now.disabled=!!trip;
      cancel=previewOuting({...origin,travelPaces:camera.travelPaces,travelTouch:camera.travelTouch,travelWeather:camera.travelWeather},preview,answer=>{
        if(!alive)return;
        paths=answer?.paths??[];
        const ready=!(crossing&&camera.lakeFrozen)&&answer&&!answer.bearing&&answer.metres>0;
        summary.textContent=ready?[type,distanceText(answer.metres),'≈ '+Math.max(1,Math.ceil(answer.minutes))+' min'].join(' · '):
          copy('No continuous route available.','Brak ciągłej trasy.','Keine durchgehende Route verfügbar.');
        here.disabled=!canStart||!ready||crossing;
        if(crossing)here.hidden=true;
        now.disabled=!!trip&&!ready;
        repaint();
      });
    }
    if(typeof ResizeObserver!=='undefined'){
      observer=new ResizeObserver(repaint);observer.observe(canvas);
    }
    repaint();
  }
  function directory(restore=false){
    stop();
    sheet.classList.remove('preview');
    actions.hidden=back.hidden=true;
    choices.hidden=false;
    heading.textContent=trigger.textContent;
    choices.replaceChildren();list.replaceChildren();actions.replaceChildren();
    groups.forEach(([title],i)=>{
      const button=node('button',copy(...title),choices);
      button.setAttribute('aria-pressed',String(group===i));
      button.onclick=()=>{
        group=i;
        Array.from(choices.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
        button.scrollIntoView({block:'nearest',inline:'nearest'});
        populate();
      };
    });
    if(!sheet.open)sheet.showModal();
    choices.children[group].scrollIntoView({block:'nearest',inline:'nearest'});
    populate();
    if(restore&&previous){
      list.scrollTop=previous.scroll;
      list.children[previous.index]?.focus({preventScroll:true});
    }
  }
  function populate(){
    list.replaceChildren();list.scrollTop=0;
    function row(entry,item){
      const [id,titles,labels]=entry;
      const button=node('button',null,list);
      button.dataset.outing=id;
      node('strong',item?t(item.target.label):copy(...titles),button);
      node('small',item?distanceText(item.d):labels.map(t).join('  ›  '),button);
      button.onclick=()=>{
        previous={scroll:list.scrollTop,index:Array.from(list.children).indexOf(button)};
        detail(entry,item);
      };
    }
    if(group===0){
      const nearby=nearItems(camera);
      for(const item of nearby)row(['',[],[item.target.label]],item);
      node('h3',copy('Nearby departures','Najbliższe trasy','Starts in der Nähe'),list);
      const nearest=catalogue.filter(([id])=>id!=='residence').map(entry=>({entry,d:gap(camera,journeyFor(entry[0]).start)}))
        .sort((a,b)=>a.d-b.d).slice(0,3);
      for(const {entry} of nearest)row(entry);
    }else for(const id of groups[group][1])row(catalogue.find(([key])=>key===id));
  }
  back.onclick=()=>directory(true);
  function show(){
    modes.close();reset();
    close.setAttribute('aria-label',copy('Close','Zamknij','Schließen'));
    back.setAttribute('aria-label',copy('Back','Wstecz','Zurück'));
    directory();
  }
  trigger.onclick=show;
  return {open:()=>sheet.open,arrive(id){
    if(id==='excursions')show();
    else if(id && catalogue.some(row=>row[0]===id))launch(id);
  }};
}
