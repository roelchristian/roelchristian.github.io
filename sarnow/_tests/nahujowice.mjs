import test from 'node:test';
import assert from 'node:assert/strict';
import {districtViews,nahujowiceViews,villages,districtBlocked} from '../src/districtVillages.js';
import {districtYards,yardBlocked} from '../src/districtYards.js';
import {districtClearance,districtInside} from '../src/districtLand.js';
import {canStand,views} from '../src/estate.js';
import {inWoods} from '../src/forestPlan.js';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {cottage} from '../src/nahujowice.js';

const {lots}=villages[2],yard=districtYards[2];
const ofKind=k=>lots.filter(l=>l[4]===k);

test('The two village ends, rear field road and detached Słoboda have distinct frontages',()=>{
  assert.equal(districtViews[2].slug,'nahujowice');
  const homes=ofKind('house');
  assert.ok(homes.length>=250&&homes.length<=295);
  const wings=lots.filter(l=>['granary','barn','byre','forge'].includes(l[4]));
  assert.ok(wings.length>=199&&wings.length<=253);
  for(const [name,lo,hi] of [['upper',100,115],['lower',90,115],['farms',25,45],['sloboda',10,15]]){
    const section=homes.filter(l=>l[6]===name);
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
  for(const [x,z,w,d,kind] of lots){
    assert.ok(districtInside(x,z)&&!inWoods(x,z)&&!districtClearance(x,z,Math.hypot(w,d)/2+2),[x,z]);
    assert.ok(districtBlocked(x,z)&&!canStand(x,z),[x,z]);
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
  assert.ok(cells.length>200);
  assert.ok(mesh.data.count>0&&mesh.data.count/3<24000);
});
