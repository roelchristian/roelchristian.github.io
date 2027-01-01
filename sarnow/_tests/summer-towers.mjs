import assert from 'node:assert/strict';
import {localMesh} from '../src/mesh.js';
import {collectExteriors} from '../src/exteriorDetail.js';
import {buildLoggias} from '../src/palaceLoggias.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {storey} from '../src/palaceStairs.js';
import {summerOctagon,upperLoggia,arcadeEnd,summerTower} from '../src/loggiaPlan.js';

let base;
const cells=collectExteriors(()=>{base=localMesh(buildLoggias).data;});
const detail=localMesh(()=>{for(const c of cells)for(const build of [...c.parts,...c.finish])build();}).data;
const close=(a,b)=>Math.abs(a-b)<.001;
for(const sign of [-1,1]){
  const panes=Array.from({length:8},()=>[[],[],[],[]]);
  const roof=[],folds=[];
  for(const data of [base,detail]){
    const {count,bytes,xyz}=data;
    for(let i=0;i<count;i++){
      const x=sign*xyz[5*i]-140,y=xyz[5*i+1]-palaceFloor,z=xyz[5*i+2]-summerTower.z;
      const material=bytes[i*20+19];
      if(material===11 && x>=-9){
        assert(y>=19.399 && y<=24.801);
        if(data===detail)folds.push(y);
        else {
          assert(new Int8Array(bytes.buffer,bytes.byteOffset+i*20+13,1)[0]>0,'Downward roof normal');
          roof.push(y);
        }
      }
      if(material!==15 || x< -9 || data!==base)continue;
      const face=(Math.round(Math.atan2(z,x)*4/Math.PI)+7)%8;
      const [u,v]=summerOctagon[face],[r,s]=summerOctagon[(face+1)%8];
      const nx=((r+u)/2-140)/8,nz=((s+v)/2-summerTower.z)/8;
      assert(close(x*nx+z*nz,8.123),'Glass inset differs from surveyed flat');
      panes[face][y<5?0:y<10?1:y<15?2:3].push([z*nx-x*nz,y]);
    }
  }
  assert(close(Math.min(...roof),19.4) && close(Math.max(...roof),24.8));
  assert(folds.length>0);
  for(const [i,levels] of panes.entries())for(const [j,window] of levels.entries()){
    const xs=window.map(p=>p[0]),ys=window.map(p=>p[1]);
    if(j===3){
      for(const side of [-1,1]){
        const half=xs.map(x=>side*x).filter(x=>x>0);
        assert(close(Math.min(...half),1.04-.59*1.24) && close(Math.max(...half),1.04+.59*1.24));
      }
      assert(close(Math.min(...ys),15.98) && close(Math.max(...ys),18.34));
      continue;
    }
    assert(close(Math.min(...xs),-1.24) && close(Math.max(...xs),1.24),'Off-axis window');
    assert(close(Math.min(...ys),i===3?[.025,storey,11.35][j]:[(i===1?.025:.73),6.09,11.35][j]));
    assert(close(Math.max(...ys),[4.71,8.97,14.53][j]));
  }
  assert(upperLoggia(sign*(arcadeEnd-.5),summerTower.z));
  assert.equal(upperLoggia(sign*arcadeEnd,summerTower.z),false);
}
console.log('Both octagons have four glazed storeys with paired upper lights, two closed arcade entrances and upward copper facets.');
