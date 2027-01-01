import test from 'node:test';
import assert from 'node:assert/strict';
import {districtViews,nahujowiceViews,villages,districtBlocked} from '../src/districtVillages.js';
import {districtYards,yardBlocked,buildDistrictYards} from '../src/districtYards.js';
import {districtClearance,districtInside} from '../src/districtLand.js';
import {canStand,views} from '../src/estate.js';
import {nahujApproach} from '../src/districtPlan.js';
import {southRoad} from '../src/valleyPlan.js';
import {inWoods} from '../src/forestPlan.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {cottage} from '../src/nahujowice.js';

const {lots}=villages[2],yard=districtYards[2];
const ofKind=k=>lots.filter(l=>l[4]===k);

test('The two village ends, rear field road and detached Słoboda have distinct frontages',()=>{
  assert.equal(districtViews[2].slug,'nahujowice');
  const homes=ofKind('house');
  const inPart=part=>homes.filter(l=>l[6]===part);
  assert.equal(inPart('upper').length+inPart('lower').length+inPart('farms').length,369);
  assert.equal(inPart('sloboda').length,9);
  assert.equal(inPart('domain').length+ofKind('forestry').length,2);
  const [office]=ofKind('forestry'),[cottage]=inPart('domain');
  assert.ok(Math.hypot(office[0]-cottage[0],office[1]-cottage[1])<60);
  assert.equal(inPart('sloboda').filter(l=>l[7]==='smithHome').length,1);
  const wings=lots.filter(l=>['granary','barn','byre','forge'].includes(l[4]));
  assert.ok(wings.length>=homes.length*.78&&wings.length<homes.length);
  for(const [name,lo,hi] of [['upper',140,166],['lower',125,155],['farms',65,90],['sloboda',9,9]]){
    const section=inPart(name);
    assert.ok(section.length>=lo&&section.length<=hi,name);
    assert.ok(section.some(([x,z])=>yard.objects.some(([a,b,,,k])=>k==='well'&&Math.hypot(a-x,b-z)<12)),name);
  }
  const gap=Math.min(...homes.filter(l=>l[6]==='lower').map(l=>l[1]))-
    Math.max(...homes.filter(l=>l[6]==='sloboda').map(l=>l[1]));
  assert.ok(gap>300);
  const [[a,b]]=ofKind('church'),[[x,z]]=ofKind('chapel');
  assert.ok(x>a&&z>b&&Math.abs(Math.hypot(x-a,z-b)-1800)<100);
  assert.equal(ofKind('belfry').length,2);
  assert.equal(ofKind('forestry')[0][6],'upper');
  assert.equal(ofKind('school')[0][6],'lower');
  assert.equal(ofKind('forge')[0][6],'sloboda');
});

test('Mapped farm buildings, gates and village views agree with the walking surface',()=>{
  for(const view of [districtViews[2],...nahujowiceViews]){
    assert.ok(views.includes(view)&&canStand(view.x,view.z)&&canStand(view.x,view.z,true),view.label);
  }
  for(const [x,z,w,d,kind,,,role] of lots){
    assert.ok(districtInside(x,z)&&!inWoods(x,z)&&!districtClearance(x,z,Math.hypot(w,d)/2+2),[x,z]);
    if(['school','forestry','forge'].includes(kind)||role==='smithHome'){
      for(let i=1;i<=19;i++)assert.ok(canStand(x-w/2-i,z),[kind,x,z,i]);
    }else assert.ok(districtBlocked(x,z)&&!canStand(x,z),[x,z]);
    if(['house','barn','granary','byre','forge'].includes(kind))for(const s of [-1,1]){
      const a=d>w?x+s*(w/2+2):x,b=d>w?z:z+s*(d/2+2);
      assert.ok(!yardBlocked(a,b)&&canStand(a,b),[kind,x,z]);
    }
  }
});

test('The village keeps door and window panels in Basic and defers fine joinery',()=>{
  let mesh;
  const cells=collectExteriors(()=>{
    mesh=localMesh(()=>{
      for(const [x,z,w,d,kind,f] of lots){
        if(['house','barn','granary','byre'].includes(kind))cottage(x,0,z,w,d,kind,f,-1);
      }
    });
  });
  assert.ok(cells.length>400);
  const deferred=localMesh(()=>{
    for(const c of cells)for(const part of [...c.parts,...c.finish])part();
  }).data;
  assert.ok(deferred.count>mesh.data.count&&deferred.count/3<225000);
  for(let i=0;i<deferred.count*5;i+=5)
    assert.ok(Number.isFinite(deferred.xyz[i]+deferred.xyz[i+1]+deferred.xyz[i+2]));
  assert.ok(mesh.data.count>0&&mesh.data.count/3<24000);
});

test('Street furniture stays within its cell and the smithy holding keeps its well and beehives',()=>{
  const [x,z]=ofKind('house').find(l=>l[7]==='smithHome');
  for(const item of ['apiary','well'])
    assert.ok(yard.objects.some(([a,b,,,kind])=>kind===item&&Math.hypot(a-x,b-z)<12));
  const cells=collectExteriors(()=>localMesh(()=>buildDistrictYards(()=>0)));
  assert.ok(cells.length>0);
  for(const cell of cells){
    const {xyz,count}=localMesh(()=>{for(const part of cell.parts)part();}).data;
    for(let i=0;i<count*5;i+=5){
      assert.ok(xyz[i]>=cell.l&&xyz[i]<=cell.r);
      assert.ok(xyz[i+1]>=cell.b&&xyz[i+1]<=cell.t);
      assert.ok(xyz[i+2]>=cell.n&&xyz[i+2]<=cell.f);
    }
  }
});

test('The forest approach at the western fork stays clear from verge to verge',()=>{
  const [[[a,b],[x,z]],width]=nahujApproach;
  assert.deepEqual(southRoad.slice(-2),nahujApproach[0]);
  const length=Math.hypot(x-a,z-b),u=(x-a)/length,v=(z-b)/length;
  for(let i=0;i<length;i++)for(const w of [-width/2,0,width/2]){
    const p=a+i*u-w*v,q=b+i*v+w*u;
    assert.ok(!districtBlocked(p,q,true)&&!yardBlocked(p,q),[p,q]);
  }
});
