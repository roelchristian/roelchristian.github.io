import {lift} from "../src/gradeField.js";
import {stagZ,stagScale} from "../src/terracePlan.js";
import {courtOval} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {clump,peonyView,borders,buildBorders} from '../src/peonies.js';
import {matches} from '../src/map.js';
import {views,terrain} from '../src/estate.js';
import {basinLight,buildFountain} from '../src/fountain.js';
import {buildParterre,citrus,esplanadeBlocked,esplanadeUrns} from '../src/garden-detail.js';
import {buildChapel} from '../src/chapel-detail.js';
import {buildRoseGarden} from '../src/rose-detail.js';
import {buildPalaceLandscape} from '../src/palace-landscape.js';
import {canStand,ground} from '../src/estate.js';
import {frame,finial} from '../src/buildings.js';
import {buildRoseWall,wicketAngles,firstLeaf} from '../src/roseWall.js';
import {roseSeats,roseCentre as roseAxis,roseLeft,roseRight,roseGate,roseEnd} from '../src/roseWalk.js';
import {roses,wickets,wicketLeaves} from '../src/grounds.js';
import {eyeHeight,travel} from '../src/travel.js';
import {batches,TAU,localMesh,randomStream} from '../src/mesh.js';

function check(build,expected) {
  build();
  let count=0;
  const materials=new Set();
  for(const {data} of batches.values()) {
    assert.equal(data.count%3,0);
    count+=data.count/3;
    for(let i=0;i<data.count;i++) {
      const k=i*20;
      assert.ok(Number.isFinite(data.xyz[i*5]+data.xyz[i*5+1]+data.xyz[i*5+2]));
      assert.ok(data.bytes[k+12]||data.bytes[k+13]||data.bytes[k+14],build.name+' has a degenerate face');
      const kind=data.bytes[k+19];
      if(build===buildPalaceLandscape && (kind===39 || kind>=70 && kind<80)) {
        const x=Math.abs(data.xyz[i*5]),z=data.xyz[i*5+2];
        assert(x>44 && x<53.5 && z> -90 && z< -32,'Court lime crosses a wing, gate or central sightline');
      }
      materials.add(kind);
    }
  }
  for(const value of expected) assert.ok(materials.has(value),build.name+' lacks material '+value);
  batches.clear();
  console.log(build.name,count,'triangles');
}
check(()=>buildBorders(terrain),[36]);
check(()=>clump(false),[95,96,97,98,100]);
check(()=>clump(true),[95,96,97,98,99,100]);
for(const {x,z,b} of borders) {
  assert.ok(!canStand(x,z) && !canStand(x,z,true));
  assert.ok(canStand(x,z+b+.35) && canStand(x,z-b-.35));
}
assert.ok(canStand(peonyView.x,peonyView.z));
for(const term of ['peonies','Duchesse de Nemours','piwonie'])
  assert.deepEqual(matches(term),[views.indexOf(peonyView)]);
check(buildFountain,[16,18,20,21,32,67]);
for(const [x,z] of [[48,36.95],[-1.56,64.69]]) assert.ok(canStand(x,z));
// Each point of impact must remain brighter than the quiet part of the basin.
// Includes both the short jets on the tazza and the wider sheets below.
for(const [n,r,offset] of [[12,3.06,0],[6,1.034,TAU/24],[6,1.87,TAU/8]]) {
  for(let i=0;i<n;i++) {
    const a=offset+i*TAU/n;
    const light=(d,t)=>basinLight(stagScale*d*Math.cos(a),stagZ+stagScale*d*Math.sin(a),t,r<1.2);
    assert.ok(light(r,0)>light(2.48,0));
    assert.notEqual(light(r,.3),light(r,.8));
    if(r<1.2) assert.ok(light(r,0)>basinLight(stagScale*r*Math.cos(a),stagZ+stagScale*r*Math.sin(a),0));
  }
}
{
  const {data:{bytes,xyz,count}}=localMesh(buildFountain);
  const phases=new Set();
  let top=0;
  for(let j=0;j<count;j+=3) {
    const k=20*j;
    if(bytes[k+19]===18) for(let v=j;v<j+3;v++) top=Math.max(top,(xyz[v*5+1]+lift(xyz[v*5],xyz[v*5+2])-26.41)/stagScale);
    if(bytes[k+19]!==21 || !bytes[k+15]) continue;
    assert.equal(bytes[k+15],bytes[k+35]);
    assert.equal(bytes[k+15],bytes[k+55]);
    phases.add(bytes[k+15]);
  }
  assert.ok(phases.size>80,phases.size);
  assert.ok(top>5.59 && top<5.62,top);
}
check(function parterre(){buildParterre(terrain(0,60),[],terrain)},[16,18,32,34,92]);
// Test the finished shields in situ, including the seasonally hidden tubs.
function relief(data,plane,material,marble) {
  const {xyz,bytes,count}=data;
  let vertices=0,depth=0;
  for(let i=0;i<count;i++) {
    const j=5*i,k=20*i;
    const d=plane(xyz[j],xyz[j+1],xyz[j+2]);
    if(!(d>.0005)) continue;
    vertices++;
    depth=Math.max(depth,d);
    assert.equal(bytes[k+19],material);
    const r=bytes[k+16],g=bytes[k+17],b=bytes[k+18];
    assert.ok(marble?r>=g && g>=b && r-b<42:g>=r && g>=b && g-r<20);
  }
  assert.ok(vertices>500);
  assert.ok(Math.abs(depth-(marble?.026*.72:.0143))<.0001);
}
const parterre=localMesh(()=>buildParterre(0,[],()=>0)).data;
// The remaining carved vases are the smaller pair on the perron.
assert.equal(esplanadeUrns.length,2);
for(const [x,z] of esplanadeUrns) {
  relief(parterre,(X,Y,Z)=>{
    const h=(Y-.051-.36)/.72+.09,d=X-x;
    if(h>.45 && h<.975 && Math.abs(Z-z)<.24*.72 && d<.56*.72)return d-.471*.72;
  },16,true);
  for(let i=0;i<24;i++){
    const a=i*TAU/24;
    assert.ok(esplanadeBlocked(x+.91*.72*Math.cos(a),z+.91*.72*Math.sin(a)));
  }
}
for(const winter of [false,true]) for(const face of [-1,1]) {
  const tub=localMesh(()=>citrus(0,0,0,face,randomStream(15),winter)).data;
  relief(tub,(x,y,z)=>{
    if(y>.24 && y<.59 && Math.abs(z)<.13) return x*face-(.37+(y-.075)*.07/.825);
  },winter?101:102,false);
}
check(buildChapel,[11,16,17,18,30,31,32]);
check(buildRoseGarden,[16,17,33,34,35,36,93]);
check(buildPalaceLandscape,[3,16,33,34,35,36,38,39,92,93]);

check(function roseWall(){buildRoseWall(frame,finial)},[16,37,44,...wicketLeaves.map((_,i)=>firstLeaf+i)]);
assert.equal(wicketLeaves.length,8);
assert.ok(wicketAngles(0,0,true).every(a=>a===Math.PI/2));
for(const [i,{x,z,u,v}] of wickets.entries()) {
  for(const side of [-1,1]) {
    const angle=d=>wicketAngles(x+v*side*d,z-u*side*d)[i];
    assert.equal(angle(10),0);
    assert.equal(angle(3.5),Math.PI/2);
    assert.ok(angle(8)<angle(6) && angle(6)<angle(4));
    for(let j=-18;j<=18;j++) assert.ok(canStand(x+v*j/10+u*.32*side,z-u*j/10+v*.32*side));
  }
}
for(const {x,z,dx,dz,swing,span} of wicketLeaves) {
  const u=x-dz*swing*span*.77,v=z+dx*swing*span*.77;
  assert.ok(!canStand(u,v),'Open leaf must be solid');
  assert.ok(u>roseLeft && u<roseRight && v>roseGate && v<roseEnd,'Gate should open inwards');
}

for(const [x,z] of roses) assert.ok(!canStand(x,z));
for(const {x,z} of roseSeats) {
  assert.ok(!canStand(x,z));
  assert.ok(canStand(roseAxis,z) && canStand(roseAxis,z,true));
}
for(const s of [-1,1]) for(const z of [-50,-55,-60,-65,-70,-75,-85]) assert.ok(!canStand(s*49,z));
assert(canStand(0,-60) && canStand(0,-60,true));
for(const side of [-1,1]) for(const [x,z] of [[19,courtOval.z],[25.4,courtOval.z],[19,courtOval.z-6.4]]) {
  assert(!canStand(side*x,z) && !canStand(side*x,z,true));
}
for(let i=0;i<360;i++) {
  const a=i*TAU/360;
  for(const d of [-2,0,2]) {
    const x=(courtOval.rx+d)*Math.sin(a),z=courtOval.z+(courtOval.rz+d)*Math.cos(a);
    assert(canStand(x,z) && canStand(x,z,true),'Carriage sweep obstructed at '+[x,z]);
  }
}
// Ride and walk through both wickets, including the 1.28 m look-ahead
// used by the horse. Follow the cross walk to the croquet lawn.
for(const mounted of [false,true]) {
  const camera={x:176,y:ground(176,130)+eyeHeight(mounted),z:130,yaw:Math.PI/2};
  const motion={};
  for(let i=0;i<1300 && camera.x<208;i++)
    travel(camera,1/30,{f:1,still:true,mounted},motion);
  assert.ok(camera.x>=208 && Math.abs(camera.z-130)<.4,'Failed to reach the croquet lawn');
  assert.ok(Number.isFinite(camera.y));
}
console.log('Court, rose walk and chapel passed on foot and horseback.');
