// Domestic ground within the five villages only. The well, orchard apiary
// and hay barracks draw on the Franko holding at Nahujowice, as described
// before its reconstruction (https://kamenyar.info/sadyba/). The parcels
// and the distribution of trades here are interpretations of Plate I.
import {villages} from './districtVillages.js';
import {districtClearance} from './districtLand.js';
import {box,quad,hip,ring,surface,randomStream,tint,treeWind,leafQuad} from './mesh.js';

const signs=[-1,1],oak=0x684c33,split=0xa17a4d;
export const districtYards=[];
function layOut(v) {
  const {x,z,slug,lots,trees,stooks,roads,yard}=v;
  const rng=randomStream(3928+x*17+z);
  const beds=[],rails=[],objects=[],aprons=[],reserved=[];
  districtYards.push({x,z,slug,beds,rails,objects,aprons});
  for(const [a,b,w,d,kind] of lots) {
    const pad=kind==='church'||kind==='chapel'?9:kind==='belfry'?2:1;
    reserved.push([a,b,w+2*pad,d+2*pad]);
    if(kind!=='barn' && kind!=='house')continue;
    const wide=kind==='barn'?4.7:2.35,deep=kind==='barn'?6:3.6;
    for(const s of signs) {
      const p=d>w?[a+s*(w+deep)/2,b,deep,wide]:[a,b+s*(d+deep)/2,wide,deep];
      reserved.push(p);
      aprons.push([a,b,w,d,s,kind==='barn']);
    }
  }
  reserved.push(...yard);
  for(const [a,b] of trees) reserved.push([a,b,2.2,2.2]);
  for(const [a,b] of stooks) reserved.push([a,b,5.4,2]);
  // Test the same setback against the quiet lanes and the main roads.
  // Reserve a cart's turning space opposite the centre of each barn.
  function clear(a,b,w,d) {
    if(Math.abs(a-x)>207 || Math.abs(b-z)>207)return false;
    const r=.5*Math.hypot(w,d)+1.55;
    if(districtClearance(a,b,r))return false;
    for(const [u,v,du,dv,len,h] of roads) {
      const t=Math.min(1,Math.max(0,((a-u)*du+(b-v)*dv)/len));
      if((a-u-du*t)**2+(b-v-dv*t)**2<(h+r)**2)return false;
    }
    for(const [u,v,W,D] of reserved)
      if(Math.abs(a-u)<(w+W)/2+.25 && Math.abs(b-v)<(d+D)/2+.25)return false;
    return true;
  }
  function sidePlot([a,b,w,d],W,D,kind) {
    const s=rng()<.5?1:-1;
    for(const side of [s,-s])for(const end of [1,-1]){
      const X=a+side*(w/2+W/2+1.55),Z=b+end*d*.27;
      const U=a+end*w*.27,V=b+side*(d/2+D/2+1.55);
      for(const [u,v] of d>w?[[U,V],[X,Z]]:[[X,Z],[U,V]]){
        if(!clear(u,v,W,D))continue;
        const bounds=[u,v,W,D];
        reserved.push(bounds);
        (kind==='bed'?beds:objects).push([...bounds,kind,rng()]);
        return true;
      }
    }
    return false;
  }
  let wells=0,bees=0,ricks=0,troughs=0;
  for(const lot of lots){
    const [a,b,w,d,kind]=lot;
    if(kind==='barn'){
      if(ricks<3 && rng()<.54 && sidePlot(lot,3.9,3.9,'rick'))ricks++;
      else if(troughs<3 && sidePlot(lot,2.6,.93,'trough'))troughs++;
      continue;
    }
    if(kind!=='house')continue;
    if(wells<3 && sidePlot(lot,2.25,2.25,'well'))wells++;
    else if(bees<(slug==='nahujowice'?3:1) && (slug==='nahujowice'||rng()<.18) && sidePlot(lot,3.6,1.25,'apiary'))bees++;
    else if(rng()<.3)sidePlot(lot,2.8,1.12,'fuel');
    if(rng()>.73)continue;
    const W=3.4+1.1*rng(),D=4.7+2*rng();
    sidePlot(lot,W,D,'bed');
  }
  // Broken runs of hurdle or split rail beside the street. Set each run
  // along the nearest road tangent and leave both cart and foot gaps open.
  for(const [a,b,w,d,kind] of lots) {
    if(kind!=='house'||rng()<.13)continue;
    let lane,best=Infinity;
    for(const [p,q,u,v,l,h] of roads) {
      const t=Math.max(0,Math.min(1,((a-p)*u+(b-q)*v)/l));
      const X=p+t*u,Z=q+t*v,r=(X-a)**2+(Z-b)**2;
      if(r<best){best=r;lane=[X,Z,u/Math.sqrt(l),v/Math.sqrt(l),h];}
    }
    const [X,Z,u,v,h]=lane,side=(a-X)*v-(b-Z)*u>0?1:-1;
    const offset=side*(h+2.8+rng()*1.9);
    const centreX=X+v*offset,centreZ=Z-u*offset;
    for(const sign of signs){
      const start=sign*(2.4+rng()),length=3.9+rng()*3.8;
      const p=centreX+u*start,q=centreZ+v*start;
      const du=u*length*sign,dv=v*length*sign;
      const bounds=[p+du*.5,q+dv*.5,Math.abs(du)+.23,Math.abs(dv)+.23];
      let open=true;
      for(let i=0;i<=8;i++)if(!clear(p+du*i/8,q+dv*i/8,.45,.45)){open=false;break;}
      if(!open)continue;
      reserved.push(bounds);
      rails.push([p,q,du,dv,length,rng()]);
    }
  }
}
for(const village of villages)layOut(village);

export function yardBlocked(x,z){
  for(const yard of districtYards){
    if(Math.abs(x-yard.x)>216 || Math.abs(z-yard.z)>216)continue;
    for(const [a,b,w,d] of yard.objects)
      if(Math.abs(x-a)<w*.5+.31 && Math.abs(z-b)<d*.5+.31)return true;
    for(const [a,b,u,v,l] of yard.rails){
      const dx=x-a,dz=z-b;
      if(Math.abs(dx)>l+1||Math.abs(dz)>l+1)continue;
      const f=Math.min(1,Math.max(0,(dx*u+dz*v)/(l*l)));
      if((dx-f*u)**2+(dz-f*v)**2<.43**2)return true;
    }
  }
  return false;
}

function equipment(x,y,z,kind,f) {
  const timber=tint(oak,.9+.4*f);
  surface(25);
  if(kind==='well'){
    // A square timber curb with a pitched shingle cap and winding drum.
    for(const s of signs){
      box(x+s*.71,y-.32,z,.15,1.1,1.5,timber);
      box(x,y-.32,z+s*.67,1.36,1.1,.14,timber);
      box(x+s*.76,y+.4,z,.16,1.85,.17,split);
      box(x,y+.74,z+s*.69,1.72,.08,.21,split);
    }
    box(x,y+.48,z,1.32,.035,1.23,0x333834);
    box(x,y+1.42,z,1.94,.18,.18,timber);
    box(x+.99,y+1.4,z,.08,.36,.07,split);
    box(x,y+.54,z,.032,.89,.032,0xb49260);
    hip(x,y+2.12,z,2.22,1.99,.61,1.96,.05,0x584c41);
  } else if(kind==='rick'){
    // Oborih: the thatched cap lowers over the hay between four poles.
    const h=1.8+f;
    for(const a of signs)for(const b of signs)
      box(x+1.44*a,y-.56,z+1.44*b,.13,4.74,.13,timber);
    box(x,y-.49,z,2.64,h+.4,2.62,0xa77e42);
    box(x,y+h-.37,z,2.82,.37,2.8,0xc19b60);
    hip(x,y+h,z,3.79,3.78,1.31,1.36,.15,0x85673f);
  } else if(kind==='apiary'){
    for(const s of signs)box(x+s*1.18,y-.25,z,.16,.7,.21,timber);
    box(x,y+.39,z,3.42,.13,.78,split);
    for(const i of [-1,0,1]){
      const a=x+i*1.11;
      ring(a,y+.5,z,.32,1.03,.29,oak,6,1,false);
      ring(a,y+1.52,z,.55,.44,.07,0xb49159,6,1,false);
      box(a,y+.59,z+.28,.18,.06,.09,0x2e271f);
    }
  } else if(kind==='trough'){
    box(x,y-.31,z,2.54,.84,.83,timber);
    box(x,y+.535,z,2.28,.025,.62,0x465754);
    for(const s of signs)box(x,y+.5,z+s*.37,2.54,.14,.11,split);
  } else {
    // Dried cordwood is kept under two weighted planks.
    box(x,y-.21,z,2.61,1,.87,0x755337);
    for(const s of signs)for(let i=0;i<3;i++)
      box(x,y+.13+i*.21,z+s*.44,2.53,.075,.04,0xa48559);
    box(x,y+.79,z,2.71,.09,1.05,timber);
  }
}
function kitchenBed(height,x,z,w,d,_,f){
  // Share a small patch of ground between the three ridges. This avoids
  // probing the complete terrain profile for every leaf and furrow.
  const grid=[-1,0,1].map(j=>[-1,0,1].map(i=>height(x+i*w/2,z+j*d/2)));
  function grade(a,b,h){
    const u=2*(a-x)/w+1,v=2*(b-z)/d+1,i=u<1?0:1,j=v<1?0:1;
    const at=row=>row[i]+(row[i+1]-row[i])*(u-i);
    return [a,at(grid[j])*(1-(v-j))+at(grid[j+1])*(v-j)+h,b];
  }
  const left=x-w/2,top=z-d/2;
  // Keep the tilled ridges in winter. Grown leaves share the seasonal
  // ground-layer material, so they shed independently of the exposed soil.
  for(let i=0;i<3;i++){
    const a=left+(i+.5)*w/3,r=w*.145,col=i===1?0x705239:0x85603d;
    for(let k=0;k<2;k++){
      const b=top+d*k/2,e=b+d/2;
      surface(16);
      for(const s of signs)
        quad(grade(a,b,.16),grade(a+s*r,b,.055),grade(a+s*r,e,.055),grade(a,e,.16),col);
      const g=grade(a,b+.08,.14),j=grade(a,e-.08,.14);
      treeWind('fern',g[1],.39,()=>{
        const t=.24+.16*f;
        leafQuad([a-.27,g[1],g[2]],[a+.27,j[1],j[2]],[a-.09,j[1]+t,j[2]],
          [a+.09,g[1]+t,g[2]],i===1?0x778343:0x62733e,4,74,0);
      });
    }
  }
}
function fence(height,x,z,u,v,length,f){
  const n=Math.ceil(length/2.35),h=.84+.34*f,wood=tint(oak,.94+.3*f);
  let last;
  surface(25);
  for(let i=0;i<=n;i++){
    const a=x+u*i/n,b=z+v*i/n,y=height(a,b);
    const p=t=>[a,y+t,b];
    const H=h+.08*Math.sin(27*a+b);
    // Two intersecting faces retain a post in either direction of travel.
    quad([a-.07,y-.23,b],[a+.07,y-.23,b],[a+.056,y+H,b],[a-.056,y+H,b],wood);
    quad([a,y-.23,b-.07],[a,y-.23,b+.07],[a,y+H,b+.056],[a,y+H,b-.056],wood);
    if(last){
      for(const t of f<.4?[.18,.38,.58,.78]:[.34,.78])
        quad(last(t*h),last((t+(f<.4?.165:.1))*h),p((t+(f<.4?.165:.1))*h),p(t*h),wood);
    }
    last=p;
  }
}
export function buildDistrictYards(terrain){
  for(const {objects,beds,rails,aprons} of districtYards){
    for(const [x,z,,,kind,f] of objects)equipment(x,terrain(x,z),z,kind,f);
    for(const bed of beds)kitchenBed(terrain,...bed);
    for(const rail of rails)fence(terrain,...rail);
    surface(16);
    for(const [x,z,w,d,s,barn] of aprons) {
      const width=barn?1.9:.69,depth=barn?3:2;
      const p=(u,v)=>{
        const a=d>w?x+s*(w/2+v):x+u,b=d>w?z+u:z+s*(d/2+v);
        return [a,terrain(a,b)+.053,b];
      };
      quad(p(-width,0),p(width,0),p(width*1.2,depth),p(-width*.87,depth+.2),0x998460);
    }
  }
  surface(0);
}
