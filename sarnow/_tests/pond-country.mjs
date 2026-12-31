import test from 'node:test';
import assert from 'node:assert/strict';
import {mapLandTile} from '../src/map.js';
import {pondPost} from '../src/pondFieldPlan.js';
import {canStand,terrain} from '../src/estate.js';
import {pondLink} from '../src/valleyPlan.js';
import {roadAt} from '../src/roadFollow.js';
import {districtPlots} from '../src/districtFields.js';
import {buildPondFields,pondPlots,pondFieldTint} from '../src/pondFields.js';
import {buildPondVerges} from '../src/pondVerges.js';
import {sapling,spacing} from '../src/woodland.js';
import {sceneBlocks} from '../src/mesh.js';

function inside({points},x,z){
  let yes=false;
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const [a,b]=points[j],[u,v]=points[i];
    if((b>z)!==(v>z) && x<a+(u-a)*(z-b)/(v-b))yes=!yes;
  }
  return yes;
}

test('Visible field and verge details stay within their terrain cells and mobile budgets',()=>{
  for(const [name,build,limit] of [
    ['fields',()=>buildPondFields(terrain),1200],
    ['verges',()=>buildPondVerges(),3200]
  ]){
    const blocks=sceneBlocks(build);
    const triangles=blocks.reduce((sum,b)=>sum+b.data.count/3,0);
    assert.ok(triangles>0&&triangles<=limit,name+' triangles '+triangles);
    let visible=false;
    for(const block of blocks){
      const {xyz,count}=block.data;
      for(let i=0;i<count*5;i+=5){
        const x=xyz[i],y=xyz[i+1],z=xyz[i+2];
        assert.ok(Number.isFinite(x+y+z));
        assert.ok(Math.hypot(x-block.x,y-15,z-block.z)<=Math.sqrt(block.radius)+.001);
        assert.ok(!roadAt(x,z),name+' on road at '+[x,z]);
        if(!visible&&y>terrain(x,z)+.15)visible=true;
      }
    }
    assert.ok(visible,name+' entirely below ground');
  }
});

test('Both edges of the Staw Długi lane stay open through the older district strips',()=>{
  const plots=pondPlots.concat(districtPlots.filter(p=>p.maxX>2140&&p.minX<2680&&p.maxZ> -580&&p.minZ< -330));
  for(let i=1;i<pondLink.length;i++){
    const [x,z]=pondLink[i-1],dx=pondLink[i][0]-x,dz=pondLink[i][1]-z;
    const d=Math.hypot(dx,dz),n=Math.ceil(d);
    for(let j=0;j<=n;j++)for(const offset of [-1.85,0,1.85]){
      const a=x+dx*j/n-dz*offset/d,b=z+dz*j/n+dx*offset/d;
      assert.ok(roadAt(a,b)&&canStand(a,b,true)&&canStand(a,b),[a,b].join(','));
      assert.ok(!plots.some(p=>inside(p,a,b)),'Crop across the lane at '+[a,b]);
    }
  }
});

test('Mapped fields are cultivated on the ground and clear of streamed woodland',()=>{
  assert.ok(pondPlots.length);
  for(const p of pondPlots){
    const xs=p.points.map(a=>a[0]),zs=p.points.map(a=>a[1]);
    const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
    const x=mean(xs),z=mean(zs);
    assert.ok(inside(p,x,z)&&Number.isInteger(p.colour));
    assert.equal(pondFieldTint(x,z),p.colour,'Untinted field at '+[x,z]);
    const row=Math.floor(x/4),col=Math.floor(-z/4);
    const tile=mapLandTile(Math.floor(row/16),Math.floor(col/16),4);
    assert.equal(tile[16*(row%16)+col%16],2,'Map shows woodland in a field');
    for(let i=Math.floor(Math.min(...xs)/spacing);i<=Math.floor(Math.max(...xs)/spacing);i++)
      for(let j=Math.floor(Math.min(...zs)/spacing);j<=Math.floor(Math.max(...zs)/spacing);j++){
        const t=sapling(i,j);
        if(t)assert.ok(!inside(p,t.x,t.z),'Woodland in the crop at '+[t.x,t.z]);
      }
  }
});

test('The timber direction post stands off both wheelways',()=>{
  assert.ok(!roadAt(...pondPost));
  assert.ok(!canStand(...pondPost,true));
  assert.ok(!canStand(...pondPost,false));
});
