// Domestic ground within the district villages. The well, orchard apiary
// and hay barracks draw on the Franko holding at Nahujowice, as described
// before its reconstruction (https://kamenyar.info/sadyba/). The parcels
// and the distribution of trades here are interpretations of Plate I.
import {register} from './exteriorDetail.js';
import {frontageIndex} from './nahujowice.js';
import {villages} from './districtVillages.js';
import {districtClearance} from './districtLand.js';
import {box,quad,hip,ring,surface,randomStream,tint,treeWind,leafQuad} from './mesh.js';

const signs=[-1,1],oak=0x684c33,split=0xa17a4d;
export const districtYards=[];
function layOut(v) {
  const {x,z,slug,lots,trees,stooks,roads,yard}=v;
  const rng=randomStream(3928+x*17+z);
  const beds=[],rails=[],objects=[],aprons=[],reserved=[];
  const long=slug==='nahujowice',setbacks=long&&frontageIndex();
  const record={x,z,slug,beds,rails,objects,aprons};
  districtYards.push(record);
  const reserve=rect=>long?setbacks.add(rect,rect[2],rect[3],5):reserved.push(rect);

  for(const [a,b,w,d,kind,side,,role] of lots) {
    const pad=kind==='church'||kind==='chapel'?9:kind==='belfry'?2:1;
    reserve([a,b,w+2*pad,d+2*pad]);
    if(long&&(kind==='school'||kind==='forestry'||kind==='forge'||role==='smithHome')){
      // Keep the public entrances and the shared approach to the smithy
      // clear of both kitchen beds and street hurdles.
      reserve([a-w/2-13,b,26,3.8]);
      reserve([a+w/2+2,b,4,3.8]);
    }
    // Keep the return wings' doors clear when the new fork displaces yard furniture.
    if(!long&&(kind==='granary'||kind==='byre')){
      const door=kind==='byre'?-1.42:0;
      reserved.push(w<d?[a+side*(w/2+1.8),b+door,3.6,2.2]:
        [a+door,b+side*(d/2+1.8),2.2,3.6]);
    }
    if(kind!=='barn' && kind!=='house' && (!long||!['granary','byre','forge'].includes(kind)))continue;
    const wide=kind==='barn'?4.7:2.35,deep=kind==='barn'?6:3.6;
    for(const s of signs) {
      const p=d>w?[a+s*(w+deep)/2,b,deep,wide]:[a,b+s*(d+deep)/2,wide,deep];
      reserve(p);
      aprons.push([a,b,w,d,s,kind==='barn']);
    }
  }
  for(const p of yard)reserve(p);
  for(const [a,b] of trees) reserve([a,b,2.2,2.2]);
  for(const [a,b] of stooks) reserve([a,b,5.4,2]);
  // Test the same setback against the quiet lanes and the main roads.
  // Reserve a cart's turning space opposite the centre of each barn.
  function clear(a,b,w,d) {
    if(!long&&(Math.abs(a-x)>207 || Math.abs(b-z)>207))return false;
    const r=.5*Math.hypot(w,d)+1.55;
    if(districtClearance(a,b,r))return false;
    if(!long)for(const [u,v,du,dv,len,h] of roads) {
      const t=Math.min(1,Math.max(0,((a-u)*du+(b-v)*dv)/len));
      if((a-u-du*t)**2+(b-v-dv*t)**2<(h+r)**2)return false;
    }
    for(const [u,v,W,D] of long?setbacks.near(a,b):reserved)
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
        reserve(bounds);
        (kind==='bed'?beds:objects).push([...bounds,kind,rng()]);
        return true;
      }
    }
    return false;
  }
  let wells=0,bees=0,ricks=0,troughs=0;
  // Spread a finite set of working yards along all four reaches. Include
  // the smithy household, and avoid loading every doorway with a hurdle.
  const furnished=long?lots.filter((lot,i)=>i<10||i%4===0):lots;
  let part;
  for(const lot of furnished){
    if(long&&part!==lot[6]){
      part=lot[6];wells=bees=ricks=troughs=0;
    }
    const [a,b,w,d,kind]=lot;
    if(kind==='barn'){
      if(ricks<3 && rng()<.54 && sidePlot(lot,3.9,3.9,'rick'))ricks++;
      else if(troughs<(long?2:3) && sidePlot(lot,2.6,.93,'trough'))troughs++;
      continue;
    }
    if(kind!=='house')continue;
    if(lot[7]==='smithHome')sidePlot(lot,3.6,1.25,'apiary');
    if(wells<(long?4:slug==='kranzberg'?5:3) && sidePlot(lot,2.25,2.25,'well'))wells++;
    else if(bees<(part==='sloboda'?2:1) && (slug==='nahujowice'||rng()<.18) && sidePlot(lot,3.6,1.25,'apiary'))bees++;
    else if(rng()<(long?.12:.3))sidePlot(lot,2.8,1.12,'fuel');
    if(rng()>(slug==='kranzberg'?.93:.73))continue;
    const W=3.4+1.1*rng(),D=4.7+2*rng();
    sidePlot(lot,W,D,'bed');
  }
  // Broken runs of hurdle or split rail beside the street. Set each run
  // along the nearest road tangent and leave both cart and foot gaps open.
  for(const [a,b,w,d,kind] of furnished) {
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
      reserve(bounds);
      rails.push([p,q,du,dv,length,rng()]);
    }
  }
  if(long){
    record.tools=frontageIndex();
    record.fences=frontageIndex();
    for(const item of objects)record.tools.add(item);
    for(const rail of rails)record.fences.add(rail,16,16);
  }
}
for(const village of villages)layOut(village);

export function yardBlocked(x,z){
  for(const yard of districtYards){
    if(!yard.tools&&(Math.abs(x-yard.x)>216 || Math.abs(z-yard.z)>216))continue;
    for(const [a,b,w,d] of yard.tools?.near(x,z)??yard.objects)
      if(Math.abs(x-a)<w*.5+.31 && Math.abs(z-b)<d*.5+.31)return true;
    for(const [a,b,u,v,l] of yard.fences?.near(x,z)??yard.rails){
      const dx=x-a,dz=z-b;
      if(Math.abs(dx)>l+1||Math.abs(dz)>l+1)continue;
      const f=Math.min(1,Math.max(0,(dx*u+dz*v)/(l*l)));
      if((dx-f*u)**2+(dz-f*v)**2<.43**2)return true;
    }
  }
  return false;
}

// Two narrow crossed faces keep slender implements legible even at the
// end of a lane. All the equipment stays inside the existing yard solids.
function rod(a,b,r,c){
  const edge=([x,y,z],dx,dy,dz)=>[x+dx,y+dy,z+dz];
  for(const [u,v,w] of [[r,0,0],Math.abs(a[1]-b[1])>.1?[0,0,r]:[0,r,0]])
    quad(edge(a,u,v,w),edge(a,-u,-v,-w),edge(b,-u,-v,-w),edge(b,u,v,w),c);
}
function equipment(x,y,z,kind,f,long) {
  // Keep silhouettes in the static mesh along the long village street.
  // Windlasses, fittings, stacking and alighting boards resolve near by.
  const detail=build=>long?register([x,y+1.5,z],3,build):build();
  const timber=tint(oak,.9+.4*f);
  surface(25);
  if(kind==='well'){
    // A square timber curb with a pitched shingle cap and winding drum.
    for(const s of signs){
      box(x+s*.71,y-.32,z,.15,1.1,1.5,timber);
      box(x,y-.32,z+s*.67,1.36,1.1,.14,timber);
      box(x+s*.76,y+.4,z,.16,1.85,.17,split);
      detail(()=>{surface(25);box(x,y+.74,z+s*.69,1.72,.08,.21,split);});
    }
    box(x,y+.48,z,1.32,.035,1.23,0x333834);
    box(x,y+1.42,z,1.94,.18,.18,timber);
    detail(()=>{
      surface(25);
      box(x+.99,y+1.4,z,.08,.36,.07,split);
      // A stave pail hangs at a different height on each windlass.
      const foot=y+.58+.21*f;
      box(x,foot+.44,z,.032,y+1.43-foot-.44,.032,0xb49260);
      ring(x,foot,z,.157,.32,.193,split,7,1,false);
      surface(18);
      for(const [t,r] of [[.04,.167],[.28,.195]])ring(x,foot+t,z,r,.026,r+.003,0x423e34,7,1,false);
      for(const s of signs)rod([x+s*.19,foot+.29,z],[x,foot+.49,z],.012,0x473c32);
      surface(25);
    });
    hip(x,y+2.12,z,2.22,1.99,.61,1.96,.05,0x584c41);
  } else if(kind==='rick'){
    // Oborih: the thatched cap lowers over the hay between four poles.
    const h=1.8+f;
    for(const a of signs)for(const b of signs)
      box(x+1.44*a,y-.56,z+1.44*b,.13,4.74,.13,timber);
    box(x,y-.49,z,2.64,h+.4,2.62,0xa77e42);
    box(x,y+h-.37,z,2.82,.37,2.8,0xc19b60);
    hip(x,y+h,z,3.79,3.78,1.31,1.36,.15,0x85673f);
    detail(()=>{
      surface(25);
      // Through-pegs under the adjustable frame, with spare holes above.
      for(const a of signs)for(const b of signs){
        const p=x+a*1.44,q=z+b*1.44;
        rod([p,y+h-.15,q-.26],[p,y+h-.15,q+.26],.045,split);
        for(let k=1;k<=3;k++){
          const v=y+h-.15+k*.34,u=p+a*.067;
          quad([u,v,q-.022],[u,v,q+.022],[u,v+.045,q+.022],[u,v+.045,q-.022],0x38291b);
        }
      }
      for(const s of signs)box(x+s*1.44,y+h-.106,z,.18,.13,3.38,timber);
    });
  } else if(kind==='apiary'){
    for(const s of signs)box(x+s*1.18,y-.25,z,.16,.7,.21,timber);
    box(x,y+.39,z,3.42,.13,.78,split);
    for(const i of [-1,0,1]){
      const a=x+i*1.11;
      ring(a,y+.5,z,.32,1.03,.29,oak,6,1,false);
      ring(a,y+1.52,z,.55,.44,.07,0xb49159,6,1,false);
      detail(()=>{
        surface(25);
        box(a,y+.59,z+.28,.18,.06,.09,0x2e271f);
        // Sloping alighting board at the flight hole of each hollow log.
        quad([a-.154,y+.59,z+.31],[a+.154,y+.59,z+.31],
          [a+.154,y+.54,z+.55],[a-.154,y+.54,z+.55],split);
        ring(a,y+1.68,z,.395,.04,.351,0x765632,6,1,false);
      });
    }
  } else if(kind==='trough'){
    box(x,y-.31,z,2.54,.84,.83,timber);
    box(x,y+.535,z,2.28,.025,.62,0x465754);
    detail(()=>{
      surface(25);
      for(const s of signs){
        box(x,y+.5,z+s*.37,2.54,.14,.11,split);
        box(x+s*1.21,y+.5,z,.115,.14,.66,timber);
        for(const end of signs){
          const a=x+end*.94,b=z+s*.427;
          quad([a-.034,y,b],[a+.034,y,b],[a+.034,y+.535,b],[a-.034,y+.535,b],0x494437);
        }
      }
    });
  } else {
    // Dried cordwood is kept under two weighted planks.
    box(x,y-.21,z,2.61,1,.87,0x755337);
    detail(()=>{
      surface(25);
      for(const s of signs)for(let i=0;i<3;i++)
        box(x,y+.13+i*.21,z+s*.44,2.53,.075,.04,0xa48559);
    });
    box(x,y+.79,z,2.71,.09,1.05,timber);
    surface(16);
    for(const side of signs)box(x+side*.93,y+.88,z+side*.21,.32,.12+.07*f,.21,0x797364);
  }
}
export function kitchenBed(height,x,z,w,d,_,f){
  // Share a small patch of ground between the three ridges. This avoids
  // probing the complete terrain profile for every leaf and furrow.
  const grid=[-1,0,1].map(j=>[-1,0,1].map(i=>height(x+i*w/2,z+j*d/2)));
  function grade(a,b,h){
    const u=2*(a-x)/w+1,v=2*(b-z)/d+1,i=u<1?0:1,j=v<1?0:1;
    const at=row=>row[i]+(row[i+1]-row[i])*(u-i);
    return [a,at(grid[j])*(1-(v-j))+at(grid[j+1])*(v-j)+h,b];
  }
  const left=x-w/2,top=z-d/2;
  // Climbing beans occupy the end ridge of some kitchen plots. Bare
  // paired poles and their ridge stick remain after the foliage falls.
  if(f<.32){
    surface(25);
    const a=left+w/6;
    const ridge=[];
    for(const t of [.17,.5,.83]){
      const b=top+d*t,tip=grade(a,b,1.83+f*.42);
      ridge.push(tip);
      for(const s of signs){
        const base=grade(a+s*.43,b,.04);
        rod(base,tip,.027,split);
        treeWind('fern',base[1],1.72,()=>{
          const edge=(p,shift)=>[p[0],p[1],p[2]+shift];
          leafQuad(edge(base,-.32),edge(base,.32),edge(tip,.24),edge(tip,-.24),0x556e32,4,75,0);
        });
      }
    }
    for(let i=1;i<ridge.length;i++)rod(ridge[i-1],ridge[i],.031,oak);
  }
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
function fence(height,x,z,u,v,length,f,long){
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
      const start=last;
      const rail=t=>{
        const top=(t+(f<.4?.165:.1))*h;
        quad(start(t*h),start(top),p(top),p(t*h),wood);
      };
      rail(f<.4?.18:.34);rail(.78);
      if(f<.4){
        const weave=()=>{surface(25);rail(.38);rail(.58);};
        if(long)register([a,y,b],3,weave);
        else weave();
      }
    }
    last=p;
  }
}
export function buildDistrictYards(terrain){
  for(const {slug,objects,beds,rails,aprons} of districtYards){
    for(const [x,z,,,kind,f] of objects)equipment(x,terrain(x,z),z,kind,f,slug==='nahujowice');
    for(const bed of beds)kitchenBed(terrain,...bed);
    for(const rail of rails)fence(terrain,...rail,slug==='nahujowice');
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
