import assert from 'node:assert/strict';
import {buildPalace} from '../src/palace.js';
import {buildPanes} from '../src/palaceInterior.js';
import {groundPlan} from '../src/palacePlan.js';
import {firstPlan} from '../src/palaceFirst.js';
import {sash} from '../src/palaceSash.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {storey} from '../src/palaceStairs.js';
import {localMesh} from '../src/mesh.js';

const inner=localMesh(buildPanes).data;
const {bytes,xyz,count}=localMesh(buildPalace).data;
const close=(a,b)=>Math.abs(a-b)<.0001;
const sheets=[];
for(let i=0;i<count;i+=3) {
  if(bytes[20*i+19]!==15 || bytes[20*i+15]>60) continue;
  const k=i*5,x=xyz[k],z=xyz[k+2];
  if(!close(xyz[k+1],xyz[k+6]) || Math.hypot(x-xyz[k+5],z-xyz[k+7])<1.5) continue;
  sheets.push([(x+xyz[k+5])/2,(z+xyz[k+7])/2,xyz[k+1],xyz[k+11]]);
}
let offset=0,matched=0;
for(const plan of [groundPlan,firstPlan]) {
  for(const q of plan.windows) {
    const [e,s,side]=q,[nx,nz]={N:[-1,0],S:[1,0],W:[0,1],E:[0,-1]}[side];
    const {sill,head,jamb,rows}=sash(q,plan.upper);
    const y=palaceFloor+(plan.upper?storey:0);
    // A replacement pane splits the exterior glass into horizontal rows.
    // Match its complete opening and verify every joint, including the two
    // edges beside the replacement. Do not count the rows as separate sashes.
    const panes=sheets.filter(([x,z,b,t])=>{
      const dx=x-s,dz=z+11+e;
      return close(nx*dz,nz*dx) && nx*dx+nz*dz>0 && nx*dx+nz*dz<2.1 &&
        b>=y+sill-.0001 && t<=y+jamb+.0001;
    }).sort((a,b)=>a[2]-b[2]);
    assert(panes.length===1 || panes.length===rows,'unpaired exterior at '+q+' height '+y);
    for(const [j,[x,z,b,t]] of panes.entries()) {
      const h=(jamb-sill)/panes.length;
      assert(close(x,panes[0][0]) && close(z,panes[0][1]),'misaligned row at '+q);
      assert(close(b,y+sill+j*h) && close(t,y+sill+(j+1)*h),'glass gap or overlap at '+q);
    }
    assert.ok(close(inner.xyz[offset*5+1],y+sill) && close(inner.xyz[offset*5+11],y+head));
    const [x,z]=panes[0];
    const separation=nx*(x-inner.xyz[offset*5])+nz*(z-inner.xyz[offset*5+2]);
    assert.ok(close(separation,.195),'glass offset at '+q);
    const code=inner.bytes[20*offset+18];
    assert.equal(code>110?4:3,rows);
    assert.ok(Math.abs(code%110/100-(jamb-sill)/(head-sill))<.0051);
    matched++;
    offset+=6;
  }
  offset+=plan.outerDoors.length*6;
}
assert.equal(matched,145);
console.log(matched,'paired windows agree across the façades, returns and interior glass.');
