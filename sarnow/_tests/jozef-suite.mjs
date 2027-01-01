import assert from 'node:assert/strict';
import {test} from 'node:test';
import {levels} from '../src/schemePlan.js';
import {palaceStep} from '../src/palaceAccess.js';
import {palaceDestinations,residenceViews} from '../src/mapRooms.js';
import {palaceRoom} from '../src/indoorMap.js';
import {planRoute} from '../src/mapRoutes.js';
import {upperDoors} from '../src/palaceDoors.js';
import {suite} from '../src/southFittings.js';
import {localMesh} from '../src/mesh.js';
import {chambers} from '../src/jozefChambers.js';
import {gallery} from '../src/jozefGallery.js';
import {saloon} from '../src/jozefSaloon.js';

const floor=levels[1];
const rooms=palaceDestinations.filter(r=>r.level===1&&r.label.startsWith('Józef’s'));
const hall=palaceDestinations.find(r=>r.label==='Great saloon');
test('Every apartment destination can be approached and left on foot',()=>{
  assert.equal(rooms.length,8);
  for(const room of rooms){
    assert.equal(palaceRoom(room.x,room.z,room.palaceRise),room.number+' · '+room.label);
    for(const [from,to] of [[hall,room],[room,hall]]){
      const walker={...from},route=planRoute(from,to);
      assert(route?.points?.length>=2,from.label+' to '+to.label);
      assert.deepEqual(route.points.at(-1),[to.x,to.z]);
      for(let i=1;i<route.points.length;i++){
        const [x,z]=route.points[i-1],[a,b]=route.points[i];
        const n=Math.ceil(Math.hypot(a-x,b-z)/.04);
        for(let j=1;j<=n;j++)
          assert(palaceStep(walker,x+(a-x)*j/n,z+(b-z)*j/n),room.label+' near '+[x,z]);
      }
    }
  }
  for(const [name,[e,s,,,palaceRise]] of Object.entries(residenceViews))
    if(name.startsWith('jozef'))assert(palaceStep({palaceRise},s,-11-e),name);
});

test('Furnishings clear walls, hearths, each other and the full leaf arcs',()=>{
  const pieces=floor.furniture.filter(([e,s])=>s>48&&s<66&&e<=.5);
  assert(pieces.length>=35);
  const doors=upperDoors.filter(d=>d.s>=48&&!d.locked&&d.e<1);
  for(const a of pieces){
    for(const b of floor.solids)if(a!==b)
      assert(a[2]<=b[0]||b[2]<=a[0]||a[3]<=b[1]||b[3]<=a[1],'Overlap '+[a,b]);
    for(const d of doors)for(const side of d.hinges){
      for(let i=0;i<=24;i++)for(let j=0;j<=24;j++){
        const t=i*Math.PI/48,u=side*(d.w/2-d.span*j/24*Math.cos(t));
        const v=d.offset+d.swing*d.span*j/24*Math.sin(t);
        const x=d.e+(d.east?u:v),y=d.s+(d.east?v:u);
        assert(Math.hypot(Math.max(0,a[0]-x,x-a[2]),Math.max(0,a[1]-y,y-a[3]))>.05,'Swing '+[a,d.e,d.s]);
      }
    }
  }
});

test('Additional apartment furnishings fit a single 1.5 MiB upload',()=>{
  const kit=suite(true,s=>s,8);
  for(const add of [saloon,chambers,gallery])add(kit);
  const {count,xyz}=localMesh(kit.build).data;
  assert(count>0&&count*20<1.5*1024*1024);
  for(let i=0;i<count*5;i+=5)assert(Number.isFinite(xyz[i]+xyz[i+1]+xyz[i+2]));
});
