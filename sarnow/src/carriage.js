// The carriage follows the same survey lines as the riding surface. Round
// the junction just east of the well, rather than doubling back to its pin.
import {coachTurn} from './approach.js';
import {roadRoutes} from './roadRoutes.js';
import {highRoad} from './villagePlan.js';
import {lowerRoad} from './valleyPlan.js';
import {regionalRoad} from './regionPlan.js';

const drive=roadRoutes[1].points;
const line=[...drive.slice(17).reverse(),...coachTurn,
  ...highRoad.slice(10),...lowerRoad.slice(1)];
for(const p of regionalRoad) {
  if(p[1]<line.at(-1)[1]) line.push(p);
}
// Round long survey chords on the open road. A quadratic tangent at
// both ends cuts at most 0.8 m inside each bend. Keep all six stops,
// the two bridge decks and the short chords of the gravel turns fixed.
const stopZ=[-4500,-6320,-9600,-10550,-12900];
const route=[];
for(let i=0;i<line.length;i++) {
  const p=line[i],[x,z]=p;
  if(!i || i===line.length-1 || stopZ.includes(z) || Math.abs(z+3800)<22) {
    route.push(p);
    continue;
  }
  const [a,b]=line[i-1],[c,d]=line[i+1];
  const l=Math.hypot(a-x,b-z),r=Math.hypot(c-x,d-z);
  if(Math.min(l,r)<5) { route.push(p); continue; }
  const u=(a-x)/l,v=(b-z)/l,w=(c-x)/r,h=(d-z)/r;
  const angle=Math.hypot(u+w,v+h);
  if(angle<.075) { route.push(p); continue; }
  const run=Math.min(.45*l,.45*r,14,3.2/angle);
  const n=Math.ceil(run*2);
  for(let j=0;j<=n;j++) {
    const t=j/n,back=run*(1-t)**2,next=run*t*t;
    route.push([x+u*back+w*next,z+v*back+h*next]);
  }
}
const chain=[0];
for(let i=1;i<route.length;i++) {
  const [x,z]=route[i-1],[a,b]=route[i];
  chain.push(chain[i-1]+Math.hypot(x-a,z-b));
}
const parkRamp=chain[route.indexOf(coachTurn[0])];
export const stages=[0,...stopZ.map(z=>chain[route.findIndex(p=>p[1]===z)])];
export const carriageLength=stages[1],journeyLength=stages.at(-1);
export const boardingRadius=26;

const stops=stages.map(along);

function along(s) {
  if(s<=0) return route[0];
  if(s>=journeyLength) return route.at(-1);
  let i=0,j=chain.length-1;
  while(j-i>1) {
    const k=(i+j)>>1;
    if(chain[k]>s) j=k; else i=k;
  }
  const [x,z]=route[i],[a,b]=route[j], t=(s-chain[i])/(chain[j]-chain[i]);
  return [x+(a-x)*t,z+(b-z)*t];
}
export function carriagePoint(s,dir) {
  s=Math.max(0,Math.min(journeyLength,s));
  const [x,z]=along(s),[a,b]=along(s-dir*2.5),[u,v]=along(s+dir*3.5);
  return {x,z,heading:Math.atan2(u-a,b-v)};
}

// Buttons name the next destination, so both directions fit on a phone.
const words={
  en:{coach:'Carriage',close:'Close carriage destinations',paces:['Walk','Trot','Brisk trot'],to:['Carriage to the palace','Carriage to the monastery','To Lisznia','To Drohobycz outskirts','To the Rynek','To the station'],
    stops:['Palace','St Elijah’s','Lisznia','Drohobycz outskirts','Rynek','Station'],
    pause:'Pause',resume:'Resume',alight:'Alight',time:'Time',speed:'Time multiplier'},
  pl:{coach:'Powóz',close:'Zamknij wybór przystanku',paces:['Stęp','Kłus','Żwawy kłus'],to:['Powozem do pałacu','Powozem do klasztoru','Do Liszni','Na przedmieścia Drohobycza','Na Rynek','Na dworzec'],
    stops:['Pałac','Klasztor św. Eliasza','Lisznia','Przedmieścia Drohobycza','Rynek','Dworzec'],
    pause:'Postój',resume:'Dalej',alight:'Wysiądź',time:'Czas',speed:'Mnożnik czasu'},
  de:{coach:'Kutsche',close:'Zielauswahl schließen',paces:['Schritt','Trab','Flotter Trab'],to:['Kutsche zum Schloss','Kutsche zum Kloster','Nach Lisznia','Zum Stadtrand von Drohobycz','Zum Marktplatz','Zum Bahnhof'],
    stops:['Schloss','Eliaskloster','Lisznia','Stadtrand Drohobycz','Marktplatz','Bahnhof'],
    pause:'Halt',resume:'Weiter',alight:'Aussteigen',time:'Zeit',speed:'Zeitraffer'}
};
const rates=[1,3,8,16];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Survey the centre line in the direction of travel. A short, centred
// baseline spans both axles, a longer one measures the pull on the team.
export function roadLoad(s,dir,ground) {
  const height=d=>ground(...along(s+dir*d));
  const grade=(height(9)-height(-3))/12;
  const [x,z]=along(s);
  // Keep the team at a walk until the hind wheels clear the bend.
  // Centring the curvature sample prevents an early surge at the apex.
  const before=carriagePoint(s-dir*4,dir),after=carriagePoint(s+dir*4,dir);
  const bend=wrap(after.heading-before.heading);
  const bridge=Math.abs(z+3800)<19 || (s>parkRamp-32 && s<parkRamp+15);
  const town=Math.abs(z+10550)<115 || z< -12800 || Math.abs(z+6320)<115 ||
    (x< -510 && z> -350) || s<65 || Math.abs(z+9600)<85;
  return {grade,bend,bridge,town};
}

const paces=[1.62,3.92,4.85];
export function roadSpeed(load,pace,weather) {
  const {grade,bend,bridge,town}=load;
  const wet=weather?.wet??0, snow=weather?.cycle?.[3]??0;
  const grip=Math.max(.51,1-.14*wet-.34*snow-(weather?.temp<0 ? .19*wet : 0));
  // Gravity assists on slight falls. On steeper ones the pair must
  // hold the carriage back in the breeching.
  const effort=grade>=0?1/(1+6*grade):1+Math.min(.055,-grade*2)/(1+Math.max(0,-grade-.03)*10);
  const descent=4.95/(1+Math.max(0,-grade-.027)*11);
  const corner=Math.max(1.22,Math.sqrt(3.6/(Math.abs(bend)+.012)));
  return Math.min(paces[pace]*effort,descent,corner,bridge?1.62:town?2.67:5.1)*grip;
}

function advance(c,seconds,ground,weather) {
  // Check the next sixteen metres in one-metre steps. An approaching
  // bend can fall entirely between two widely spaced speed samples.
  // Reuse the longitudinal section as the team advances a metre.
  const survey=()=>{
    const cell=Math.floor(c.s);
    if(cell!==c.cell) {
      const start=cell+.5;
      if(!c.section || cell-c.cell!==c.dir) {
        c.section=Array.from({length:17},(_,i)=>roadLoad(start+i*c.dir,c.dir,ground));
      } else {
        c.section.shift();
        c.section.push(roadLoad(start+16*c.dir,c.dir,ground));
      }
      c.cell=cell;
      c.load=c.section[0];
    }
  };
  survey();
  while(seconds>0 && c.s!==c.target) {
    const dt=Math.min(seconds,.1);
    const left=Math.abs(c.target-c.s);
    // Reserve room for a gentle check on the reins before the turn.
    let goal=Math.min(roadSpeed(c.load,c.pace,weather),Math.sqrt(1.42*left));
    for(let i=1;i<=16 && i<left;i++) {
      const limit=roadSpeed(c.section[i],c.pace,weather);
      goal=Math.min(goal,Math.sqrt(limit*limit+1.35*(i-1)));
    }
    const v=Math.max(c.velocity-1.05*dt,Math.min(c.velocity+.55*dt,goal));
    const ds=Math.min(left,(v+c.velocity)*.5*dt);
    c.s=ds>=left?c.target:c.s+ds*c.dir;
    c.velocity=c.s===c.target?0:v;
    c.phase=(c.phase+ds*2*Math.PI/(1.62+.38*v))%(2*Math.PI);
    seconds-=dt;
    survey();
  }
}

export function carriageControls(camera,ground,language,sync,optIn=false) {
  const panel=document.createElement('div');
  panel.className='context-action';
  panel.id='carriage';
  panel.setAttribute('role','group');
  panel.hidden=true;
  const button=()=>{
    const b=document.createElement('button');
    b.type='button';
    panel.append(b);
    return b;
  };
  const distance=document.createElement('small');
  panel.append(distance);
  const start=button(),pause=button(),speed=button(),leave=button(),onward=button();
  const gaits=paces.map(()=>button());
  start.className=onward.className='carriage-destination';
  const close=button();
  close.className='carriage-close';
  close.textContent='×';
  close.onclick=cancel;
  panel.onkeydown=e=>{
    if(e.key==='Escape' && choosing()) cancel();
  };
  let pace=1;
  gaits.forEach((b,i)=>b.onclick=()=>{
    pace=i;
    if(camera.carriage) camera.carriage.pace=i;
    labels();
  });
  document.body.append(panel);
  let stop=0,choice=0,last='',lastDist='',blocked=false;
  // A destination choice belongs to one particular stop. Do not carry it
  // through a map jump, a change of travel mode or an excursion on foot.
  const nearby=()=>blocked||camera.carriage?-1:
    stops.findIndex(([x,z])=>(camera.x-x)**2+(camera.z-z)**2<boardingRadius**2);
  const available=()=>nearby()>=0;
  const choosing=()=>!camera.carriage&&!panel.hidden;
  function choose() {
    const i=nearby();
    if(i<0) return false;
    stop=i;
    labels();
    panel.hidden=false;
    start.focus?.({preventScroll:true});
    return true;
  }
  function cancel() {
    if(choosing()) panel.hidden=true;
  }
  function labels() {
    const c=camera.carriage, lang=language();
    const key=[lang,stop,choice,pace,!!c,c?.paused].join('/');
    if(last===key) return;
    last=key;
    const w=words[lang]??words.en;
    panel.className='context-action'+(c?' driving':optIn?' choosing':'');
    panel.setAttribute('aria-label',c?w.coach+' · '+w.to[stop+c.dir]:w.coach);
    close.hidden=!!c||!optIn;
    close.title=w.close;
    close.setAttribute('aria-label',w.close);
    gaits.forEach((b,i)=>{
      b.hidden=!c;
      b.textContent=w.paces[i];
      b.setAttribute('aria-pressed',String(i===pace));
    });
    for(const [b,index] of [[start,stop===0?1:stop-1],[onward,stop+1]]) {
      b.hidden=!!c||(b===onward && (stop===0||stop===stages.length-1));
      if(!b.hidden) {
        b.textContent=optIn?w.stops[index]:w.to[index];
        b.title=w.to[index];
        b.setAttribute('aria-label',optIn?w.stops[index]+' · '+w.to[index]:w.to[index]);
      }
    }
    distance.hidden=pause.hidden=speed.hidden=leave.hidden=!c;
    pause.textContent=c?.paused?w.resume:w.pause;
    speed.textContent=w.time+' '+rates[choice]+'×';
    speed.setAttribute('aria-label',w.speed+" "+rates[choice]+"×");
    leave.textContent=w.alight;
  }
  function exit() {
    panel.hidden=true;
    if(!camera.carriage) return;
    camera.carriage=null;
    panel.className='context-action';
    camera.y=ground(camera.x,camera.z)+1.69;
    sync();
  }
  start.onclick=()=>depart(stop===0?1:-1);
  onward.onclick=()=>depart(1);
  function depart(direction){
    if(!choosing()||nearby()!==stop) return;
    const s=stages[stop],target=stages[stop+direction];
    if(target===undefined)return;
    camera.carriage={s,pace,velocity:0,target,dir:direction,heading:carriagePoint(s,direction).heading,phase:0,slope:0,rate:rates[choice],paused:false};
    camera.yaw=camera.carriage.heading;
    camera.pitch=-.22;
    camera.stride=camera.wake=camera.pace=0;
    sync();
    step(0,true,false,false);
    if(optIn) pause.focus?.({preventScroll:true});
  };
  pause.onclick=()=>{
    const c=camera.carriage;
    c.paused=!c.paused;
    c.rate=c.paused?0:rates[choice];
    labels();
  };
  speed.onclick=()=>{
    choice=(choice+1)%rates.length;
    if(!camera.carriage.paused) camera.carriage.rate=rates[choice];
    labels();
  };
  leave.onclick=exit;
  function step(dt,still,unavailable,held,weather) {
    const c=camera.carriage;
    blocked=unavailable;
    if(!c) {
      if(optIn && panel.hidden) return false;
      const i=nearby(),show=i>=0 && (!optIn||stop===i);
      stop=i;
      if(panel.hidden===show) panel.hidden=!show;
      if(show) labels();
      return false;
    }
    c.rate=c.paused||held?0:rates[choice];
    advance(c,dt*c.rate,ground,weather);
    const {x,z,heading}=carriagePoint(c.s,c.dir);
    camera.yaw+=wrap(heading-c.heading);
    c.heading=heading;
    camera.x=x;
    camera.z=z;
    const base=ground(x,z);
    const oldSlope=c.slope;
    c.slope=(ground(...along(c.s+c.dir*3))-ground(...along(c.s-c.dir)))/4;
    if(!still) camera.pitch+=.68*(Math.atan(c.slope)-Math.atan(oldSlope));
    c.wheel=Math.abs(c.s-stages[stop]);
    c.motion=still?0:Math.min(1,c.velocity/1.5);
    c.bob=c.motion*(.011*Math.sin(c.phase*2)+.006*Math.sin(c.wheel*3.7));
    camera.y=base+2.34+c.bob;
    const left=Math.abs(c.target-c.s);
    const d=left>=1000?(left/1000).toFixed(2)+' km':Math.ceil(left)+' m';
    const grade=Math.round(c.load.grade*100);
    const lang=language(),separator=lang==='de'||lang==='pl'?',':'.';
    const readout=(d+'  ·  '+(c.rate?c.velocity*3.6:0).toFixed(1)+' km/h  ·  '+(grade>0?'+':'')+grade+'%').replaceAll('.',separator);
    if(readout!==lastDist) distance.textContent=lastDist=readout;
    labels();
    if(c.target===c.s) {
      camera.yaw=c.target===0?Math.PI:c.target===journeyLength?0:-Math.PI/2;
      camera.pitch=c.target===journeyLength?.135:c.target===stages[4]?.29:.045;
      exit();
      if(optIn) choose();
    }
    return true;
  }
  return {step,exit,choose,available,choosing,cancel};
}
