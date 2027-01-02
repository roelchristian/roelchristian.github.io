import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildBalcony} from '../src/palaceLoggias.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {localMesh} from '../src/mesh.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {storey} from '../src/palaceStairs.js';
import {balconyBounds,upperLoggia,readingGroup} from '../src/loggiaPlan.js';

const deck=palaceFloor+storey;
function geometry(sign) {
  let base;
  const cells=collectExteriors(()=>{base=localMesh(()=>buildBalcony(sign)).data;});
  const meshes=cells.map(c=>['parts','finish'].map(k=>localMesh(()=>c[k].forEach(f=>f())).data));
  return {base,meshes};
}
const south=geometry(1),north=geometry(-1);

test('Józef’s paving covers the whole L-shaped deck with chamfered snow-bearing stone',()=>{
  const {base}=south,{xyz,bytes}=base.pack();
  const colours=new Set();
  let area=0,flags=0,edges=0;
  for(let i=0;i<base.count;i+=3){
    if(bytes[i*20+19]!==14)continue;
    const [a,b,c]=[0,1,2].map(j=>Array.from(xyz.subarray((i+j)*5,(i+j)*5+3)));
    for(const [x,y,z] of [a,b,c]){
      assert(x>=balconyBounds.returnEdge-1e-5 && x<=balconyBounds.outer+1e-5);
      assert(z>=balconyBounds.back-1e-5 && z<=(x<balconyBounds.inner-.001?balconyBounds.returnFront:balconyBounds.front)+1e-5);
      assert(Math.abs(y-deck)<.0031);
    }
    const projection=((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]))/2;
    assert(projection>0,'degenerate or inverted dressed flag');
    area+=projection;
    if([a,b,c].every(v=>Math.abs(v[1]-deck)<1e-5))flags++;
    else edges++;
    colours.add(bytes.slice(i*20+16,i*20+19).join('/'));
  }
  const expected=(balconyBounds.outer-balconyBounds.inner)*(balconyBounds.front-balconyBounds.back)+
    (balconyBounds.inner-balconyBounds.returnEdge)*(balconyBounds.returnFront-balconyBounds.back);
  assert(Math.abs(area-expected)<.001);
  assert(flags>300&&edges>600&&colours.size>15);
});

test('South balcony has bounded local carving and furniture detail; its walk remains clear',()=>{
  const stats=({base,meshes})=>[base.count,...[0,1].map(k=>meshes.reduce((n,m)=>n+m[k].count,0))];
  const a=stats(south),b=stats(north);
  assert(a.every((v,i)=>v>b[i]));
  assert(a[0]/3<6000,'Basic triangle budget');
  assert((a[1]+a[2])*20<1.5*1024*1024,'Detailed and Max geometry budget');
  for(const [parts,finish] of south.meshes){
    assert((parts.count+finish.count)*20<1.5*1024*1024);
    for(const mesh of [parts,finish]) {
      const {xyz}=mesh.pack();
      for(let i=0;i<mesh.count*5;i+=5)assert(Number.isFinite(xyz[i]+xyz[i+1]+xyz[i+2]));
    }
  }
  for(let x=54.48;x<=64.6;x+=.05)assert(upperLoggia(x,5.8));
  for(const [x,z] of readingGroup)assert.equal(upperLoggia(x,z),false);
  console.log({basic:a[0]/3,detailed:a[1]/3,max:a[2]/3,nearBytes:(a[1]+a[2])*20});
});
