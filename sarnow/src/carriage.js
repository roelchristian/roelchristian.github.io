// The carriage follows the same survey lines as the riding surface. Round
// the junction just east of the well, rather than doubling back to its pin.
import {roadRoutes} from './roadRoutes.js';
import {highRoad} from './villagePlan.js';
import {lowerRoad} from './valleyPlan.js';
import {regionalRoad} from './regionPlan.js';

const drive=roadRoutes[1].points;
const route=[...drive.slice(9).reverse(),[-657.9,-157.7],[-658.55,-158.9],[-658.45,-160.3],
  ...highRoad.slice(10),...lowerRoad.slice(1)];
for(const p of regionalRoad) {
  if(p[1]<route.at(-1)[1]) route.push(p);
  if(p[1]<=-9600) break;
}
const chain=[0];
for(let i=1;i<route.length;i++) {
  const [x,z]=route[i-1],[a,b]=route[i];
  chain.push(chain[i-1]+Math.hypot(x-a,z-b));
}
export const stages=[0,...[-4500,-6320,-9600].map(z=>chain[route.findIndex(p=>p[1]===z)])];
export const carriageLength=stages[1],journeyLength=stages.at(-1);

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
  const [x,z]=along(s),[a,b]=along(s-dir*2.5),[u,v]=along(s+dir*3.5);
  return {x,z,heading:Math.atan2(u-a,b-v)};
}

const words={
  en:['Carriage to the monastery','Carriage to the palace','Pause','Resume','Alight','Travel speed','To Lisznia','To Drohobycz outskirts'],
  pl:['Powozem do klasztoru','Powozem do pałacu','Postój','Dalej','Wysiądź','Tempo podróży','Do Liszni','Na przedmieścia Drohobycza'],
  de:['Kutsche zum Kloster','Kutsche zum Schloss','Halt','Weiter','Aussteigen','Reisetempo','Nach Lisznia','Zum Stadtrand von Drohobycz']
};
const rates=[1,3,8,16];
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function carriageControls(camera,ground,language,sync) {
  const panel=document.createElement('div');
  panel.className='context-action';
  panel.id='carriage';
  panel.hidden=true;
  panel.style.cssText='padding:1px 5px;gap:0;flex-wrap:wrap;justify-content:center';
  const button=()=>{
    const b=document.createElement('button');
    b.type='button';
    b.style.cssText='min-height:44px;min-width:44px;font:inherit;border:0;padding:0 9px;background:none;color:inherit;border-radius:22px;touch-action:manipulation';
    panel.append(b);
    return b;
  };
  const distance=document.createElement('small');
  distance.style.cssText='padding:0 6px;font-variant-numeric:tabular-nums';
  panel.append(distance);
  const start=button(),pause=button(),speed=button(),leave=button(),onward=button();
  document.body.append(panel);
  let stop=0,choice=0,last='',lastDist=-1;
  function labels() {
    const c=camera.carriage, lang=language();
    const key=[lang,stop,choice,!!c,c?.paused].join('/');
    if(last===key) return;
    last=key;
    const w=words[lang]??words.en;
    start.hidden=!!c;
    start.textContent=w[[0,1,0,6][stop]];
    onward.hidden=!!c||stop===0||stop===stages.length-1;
    onward.textContent=w[stop+5];
    distance.hidden=pause.hidden=speed.hidden=leave.hidden=!c;
    pause.textContent=w[c?.paused?3:2];
    speed.textContent=rates[choice]+'×';
    speed.setAttribute('aria-label',w[5]+' '+speed.textContent);
    leave.textContent=w[4];
  }
  function exit() {
    panel.hidden=true;
    if(!camera.carriage) return;
    camera.carriage=null;
    camera.y=ground(camera.x,camera.z)+1.69;
    sync();
  }
  start.onclick=()=>depart(stop===0?1:-1);
  onward.onclick=()=>depart(1);
  function depart(direction){
    if(camera.carriage||panel.hidden) return;
    const s=stages[stop],target=stages[stop+direction];
    camera.carriage={s,depart:s,target,dir:direction,heading:carriagePoint(s,direction).heading,phase:0,slope:0,rate:rates[choice],paused:false};
    camera.yaw=camera.carriage.heading;
    camera.pitch=-.22;
    camera.stride=camera.wake=camera.pace=0;
    sync();
    step(0,true,false,false);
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
  function step(dt,still,blocked,held) {
    const c=camera.carriage;
    if(!c) {
      let show=false;
      if(!blocked) {
        const {x,z}=camera;
        stop=stages.findIndex(s=>{
          const [a,b]=along(s);
          return Math.hypot(x-a,z-b)<26;
        });
        show=stop>=0;
      }
      if(panel.hidden===show) panel.hidden=!show;
      if(show) labels();
      return false;
    }
    c.rate=c.paused||held?0:rates[choice];
    const remain=Math.abs(c.target-c.s);
    const bend=Math.abs(wrap(carriagePoint(c.s+5*c.dir,c.dir).heading-c.heading));
    const pace=Math.min(4.35,1.6+Math.min(remain,Math.abs(c.s-c.depart))*.21,4.35/(1+2*bend));
    const move=Math.min(remain,dt*pace*c.rate);
    c.s+=move*c.dir;
    const {x,z,heading}=carriagePoint(c.s,c.dir);
    camera.yaw+=wrap(heading-c.heading);
    c.heading=heading;
    camera.x=x;
    camera.z=z;
    if(!still) c.phase=(c.phase+move*2.17)%(2*Math.PI);
    const base=ground(x,z);
    c.slope=(ground(x+Math.sin(heading)*3,z-Math.cos(heading)*3)-base)/3;
    c.bob=still?0:.012*Math.sin(c.phase*2);
    camera.y=base+2.34+c.bob;
    const d=Math.ceil((remain-move)/10)*10;
    if(d!==lastDist) {
      lastDist=d;
      distance.textContent=d+' m';
    }
    labels();
    if(remain<=move) {
      camera.yaw=c.target===0?Math.PI:-Math.PI/2;
      camera.pitch=.045;
      exit();
    }
    return true;
  }
  return {step,exit};
}
