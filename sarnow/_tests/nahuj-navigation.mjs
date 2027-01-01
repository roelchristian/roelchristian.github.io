import test from 'node:test';
import assert from 'node:assert/strict';
import {views,canStand,ground} from '../src/estate.js';
import {nahujowiceViews} from '../src/districtVillages.js';
import {fieldViews} from '../src/bereznicaPlan.js';
import {areas,areaTitle,matches,visibleViews} from '../src/map.js';
import {planRoute} from '../src/mapRoutes.js';
import {itinerary,stops} from '../src/planner.js';
import {coachSpan,carriagePoint,roadLoad,carriageControls} from '../src/carriage.js';
import {westernGround} from '../src/region.js';
import {localMesh,finishSteps} from '../src/mesh.js';

const destinations=[...nahujowiceViews,...fieldViews];
test('Village directory, saddle routes and Bereźnica halts agree on both phone layouts',()=>{
  const bounds=areas.valley;
  for(const [w,h] of [[390,676],[844,278]]){
    const scale=Math.min(w/bounds.width,h/bounds.height);
    const visible=visibleViews(bounds,w/scale,h/scale);
    for(const v of destinations){
      const i=views.indexOf(v);
      assert.ok(i>=0&&visible.includes(i),v.slug);
      assert.equal(matches(v.slug)[0],i,v.slug);
      assert.ok(canStand(v.x,v.z,true),v.slug);
    }
  }
  for(const v of destinations){
    const leg=itinerary(stops[0],v,'coach');
    assert.ok(!leg.bearing&&leg.drive>0&&Number.isFinite(leg.minutes),v.slug);
    if(leg.onward<1){
      assert.equal(areaTitle(v,215),v.label);
      assert.equal(stops[leg.to].label,v.label);
    }else assert.ok(leg.onward<650&&nahujowiceViews.slice(2).includes(v),v.slug);
    const route=planRoute({...views[0],mounted:true},v);
    assert.ok(!route.via&&route.points.length>2,v.slug);
    assert.deepEqual(route.points.at(-1),[v.x,v.z]);
    for(let i=1;i<route.points.length;i++){
      const [x,z]=route.points[i-1],[a,b]=route.points[i];
      const n=Math.ceil(Math.hypot(a-x,b-z)/2);
      for(let j=1;j<=n;j++){
        const u=x+(a-x)*j/n,w=z+(b-z)*j/n;
        assert.ok(canStand(u,w,true),[v.slug,i,u,w].join(' '));
      }
    }
  }
});
test('Coach traffic slows along the populated streets in both directions',()=>{
  const i=stops.findIndex(v=>v.label==='Słoboda'),j=stops.findIndex(v=>v.label==='Nahujowice Wyżne');
  for(const [a,b] of [coachSpan(i,j),coachSpan(j,i)]){
    const dir=Math.sign(b-a);
    let metres=0;
    for(let s=a;dir*(b-s)>0;s+=10*dir){
      const {z}=carriagePoint(s,dir);
      if(z>900&&z<3650){
        assert.ok(roadLoad(s,dir,ground).town,'street at '+z);
        metres+=10;
      }
    }
    assert.ok(metres>2750);
  }
});
test('The western ground continues the meadow grid across the upper church',()=>{
  const seam=[],wing=[];
  for(let x=1750;x<=3500;x+=24)seam.push(x);
  for(let x=seam.at(-1)+24;x<=7140;x+=24)wing.push(x);
  const {data}=localMesh(()=>finishSteps(westernGround(seam,wing)));
  const {x,z}=nahujowiceViews[0];
  let close=false;
  const xyz=data.xyz;
  for(let i=0;i<xyz.length;i+=5){
    if(Math.hypot(xyz[i]-x,xyz[i+2]-z)<6){close=true;break;}
  }
  assert.ok(close);
  assert.ok(data.count/3<75000,data.count/3+' western terrain triangles');
});

test('Waiting teams stand clear of the church and field views and take bookings',t=>{
  const previous=globalThis.document;
  const node=()=>({children:[],append(b){this.children.push(b)},setAttribute(k,v){this[k]=v}});
  globalThis.document=Object.assign(new EventTarget(),{body:node(),createElement:node});
  t.after(()=>globalThis.document=previous);
  for(const [i,j] of [[9,27],[27,28],[28,9],[29,30],[30,31],[31,29]]){
    const v=views.find(v=>v.label===stops[i].label),camera={...v};
    const coach=carriageControls(camera,ground,()=>'en',()=>{},true);
    coach.step(.1,false,false,false,{},0);
    const p=camera.waitingCoach;
    assert.ok(p&&canStand(p.x,p.z,true),v.label);
    if(i===9||i===27||i===29){
      assert.ok((p.x-v.x)*Math.sin(v.yaw)-(p.z-v.z)*Math.cos(v.yaw)<0,v.label);
    }
    assert.ok(coach.interact(),v.label);
    assert.ok(coach.departTo(j,true),v.label);
    assert.ok(camera.carriage,v.label);
  }
});
