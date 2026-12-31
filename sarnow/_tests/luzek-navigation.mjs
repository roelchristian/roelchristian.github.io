import test from 'node:test';
import assert from 'node:assert/strict';
import {carriageControls,coachSpan,roadLoad,carriagePoint} from '../src/carriage.js';
import {luzekViews} from '../src/districtVillages.js';
import {luzekSites,districtRoutes,luzekRoadStart} from '../src/districtPlan.js';
import {matches,areaTitle,visibleViews,areas} from '../src/map.js';
import {placeText} from '../src/placeText.js';
import {planRoute} from '../src/mapRoutes.js';
import {itinerary,stops} from '../src/planner.js';
import {views,canStand} from '../src/estate.js';

const flat=()=>0;
test('The two hamlets and Łużek Dolny have searchable regional pins and stable coach halts',()=>{
  const visible=visibleViews(areas.valley,areas.valley.width,areas.valley.height);
  assert.equal(areaTitle({x:-3930,z:-1960},215),'Łozy');
  assert.equal(stops[19].label,'Dublany–Kranzberg station');
  assert.equal(stops[23].label,'Łan Sołtyski');
  for(const [i,v] of luzekViews.entries()){
    const id=views.indexOf(v);
    assert.ok(visible.includes(id));
    assert.equal(areaTitle(v,200),v.label);
    assert.equal(matches(['luzek','Broniczany','Kawne'][i])[0],id);
    assert.equal(stops[24+i].label,v.label);
    assert.deepEqual([v.x,v.z],luzekSites[v.slug]);
    assert.ok(canStand(v.x,v.z,true));
    assert.ok(canStand(v.x,v.z));
    assert.deepEqual(placeText[v.label],[v.slug==='luzek'?'Łużek dolny':v.label,v.label]);
    const trip=itinerary(stops[7],v,'coach');
    assert.equal(trip.to,24+i);
    assert.ok(!trip.bearing&&trip.onward<1&&trip.minutes>0);
  }
});

test('The woodland fork serves Broniczary and retains the full through drive to Bronica',()=>{
  const [spur]=districtRoutes[luzekRoadStart],fork=spur[0];
  for(const [i,j] of [[7,25],[25,7],[7,11],[11,7]]){
    const [a,b]=coachSpan(i,j),d=Math.sign(b-a);
    assert.deepEqual(coachSpan(j,i),[b,a]);
    if(i===11||j===11)assert.ok(Math.abs(b-a)>8300&&Math.abs(b-a)<8500);
    let gap=Infinity;
    for(let s=a+d*25;d*(b-s)>25;s+=d*8){
      const p=carriagePoint(s,d);
      gap=Math.min(gap,Math.hypot(p.x-fork[0],p.z-fork[1]));
      if(i===25||j===25)assert.ok(roadLoad(s,d,flat).woodland);
    }
    assert.ok(gap<6);
    for(const mounted of [true,false]){
      const {points,via}=planRoute({...stops[i],mounted},stops[j]);
      assert.ok(!via && points.some(([x,z])=>Math.hypot(x-fork[0],z-fork[1])<15));
    }
  }
  const [a,b]=coachSpan(25,26);
  assert.equal(roadLoad((a+b)/2,1,flat).woodland,false);
});

test('Carriage selectors open at every parish and valley halt in all three languages',t=>{
  const previous=globalThis.document;
  t.after(()=>globalThis.document=previous);
  const node=()=>({children:[],style:{},append(el){this.children.push(el)},setAttribute(k,v){this[k]=v}});
  for(const lang of ['en','pl','de'])for(let i=20;i<stops.length;i++){
    globalThis.document={body:node(),createElement:node};
    const camera={...stops[i]},coach=carriageControls(camera,flat,()=>lang,()=>{},true);
    assert.ok(coach.choose());
    const options=document.body.children[0].children.filter(el=>!el.hidden&&el.className==='carriage-destination');
    const j=i===25?26:25;
    const buttons=options.filter(el=>el.textContent===stops[j].label);
    assert.equal(buttons.length,1);
    buttons[0].onclick();
    assert.deepEqual([camera.carriage.origin,camera.carriage.target],coachSpan(i,j));
  }
});

test('The parish circuit clears the bridges, yards and forks in both directions',()=>{
  for(const [i,j] of [[7,25],[25,26],[26,24],[24,11],[24,14],[24,19]]){
    const [a,b]=coachSpan(i,j),d=Math.sign(b-a);
    assert.deepEqual(coachSpan(j,i),[b,a]);
    for(let s=a;d*(b-s)>0;s+=d*5){
      const {x,z,heading}=carriagePoint(s,d);
      assert.ok(canStand(x,z,true),[i,j,x,z].join(','));
      assert.ok(Math.abs(1+Math.cos(heading-carriagePoint(s,-d).heading))<1e-6);
    }
  }
});
