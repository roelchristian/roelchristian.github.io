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
  // Replacement glass is drawn as contiguous rows. Only join panes
  // sharing a centre, width and edge, so missing rows still fail.
  const cx=(x+xyz[k+5])/2,cz=(z+xyz[k+7])/2,width=Math.hypot(x-xyz[k+5],z-xyz[k+7]);
  const prior=sheets.at(-1);
  if(prior && close(cx,prior[0]) && close(cz,prior[1]) && close(width,prior[4]) && close(prior[3],xyz[k+1]))
    prior[3]=xyz[k+11];
  else sheets.push([cx,cz,xyz[k+1],xyz[k+11],width]);
}
let offset=0,matched=0,enclosed=0;
for(const plan of [groundPlan,firstPlan]) {
  for(const q of plan.windows) {
    const [e,s,side]=q,[nx,nz]={N:[-1,0],S:[1,0],W:[0,1],E:[0,-1]}[side];
    const {sill,head,jamb,rows}=sash(q,plan.upper);
    const y=palaceFloor+(plan.upper?storey:0);
    // Scheme B retains the surveyed room side. Four former return bays
    // and the two ground-floor carriage arches no longer face the exterior.
    if(Math.abs(s)===48 && e<27 || !plan.upper && side==='E' && Math.abs(s)===29.9) {
      enclosed++;
      offset+=6;
      continue;
    }
    // The exterior is measured independently while the original rooms
    // remain in use. Project each survey window onto its new wall.
    const u=Math.abs(s),sign=Math.sign(s);
    let advance=0,outward=0;
    if(side==='E'){
      advance=u<48?20:16;
      if(u>=48)outward=(!plan.upper && s===50.48?59:s+4*sign)-s;
      else if(u>13)outward=sign*(14.95+3.9*Math.round((u-14.95)/3.9)-u);
    }else if(side==='W'){
      outward=u>13?4*sign:0;
      if(plan.upper && u===46) { advance=-2; outward=8.48*sign; }
      if(plan.upper && u===50.48)outward=0;
    }
    else {
      outward=4*sign;
      if(u===48) advance=32.75+3.5*Math.round((e-28.24)/3.72)-e;
    }
    const matches=sheets.filter(([x,z,b,t])=>{
      const dx=x-s-outward,dz=z+11+e+advance;
      return close(nx*dz,nz*dx) && nx*dx+nz*dz>0 && nx*dx+nz*dz<2.1 &&
        close(b,y+sill) && close(t,y+jamb);
    });
    assert.equal(matches.length,1,'unpaired exterior at '+q+' height '+y);
    assert.ok(close(inner.xyz[offset*5+1],y+sill) && close(inner.xyz[offset*5+11],y+head));
    const [x,z]=matches[0];
    const separation=nx*(x-outward-inner.xyz[offset*5])+nz*(z+advance-inner.xyz[offset*5+2]);
    assert.ok(close(separation,.195),'glass offset at '+q);
    const code=inner.bytes[20*offset+18];
    assert.equal(code>110?4:3,rows);
    assert.ok(Math.abs(code%110/100-(jamb-sill)/(head-sill))<.0051);
    matched++;
    offset+=6;
  }
  offset+=plan.outerDoors.length*6;
}
assert.equal(enclosed,18);
assert.equal(matched,192);
console.log(matched,'paired windows agree across the façades, returns and interior glass.');
