// Słownik geograficzny V, pp. 835–836, and Przemyśl schematism (1868).
// The 197 Greek Catholics were counted jointly across the two hamlets.
// The division into representative farmsteads and the parcels are inferred.
import {districtRoutes,luzekSites,luzekRoadStart} from './districtPlan.js';
import {districtClearance} from './districtLand.js';
import {randomStream,box,hip,surface,quad} from './mesh.js';
import {register} from './exteriorDetail.js';

const settlements=[
  ['luzek','Łużek Dolny','Luzek Dolny Dolishniy Luzhok Долішній Лужок św. Jerzy St George Georg',32,201,0x967447,1],
  ['broniczary','Broniczary','Broniczany Броничари Бронічари',15,161,0x88704c,3],
  ['kawna','Kawna','Kawne Кавне',19,182,0xa28758,4]
];

export function addLuzek(villages,views,buildings){
  for(const [slug,label,aliases,count,reach,roof,style] of settlements){
    const [x,z]=luzekSites[slug],main=slug==='luzek';
    const random=randomStream(8721+x*47+z),roads=[],lots=[],yard=[],trees=[],stooks=[],positions=[];
    const occupied=[];
    // Sample from the lane centre outwards. A broad margin round each
    // roof keeps the cart entrances and downhill plinths clear of water.
    for(const [line,width] of districtRoutes.slice(luzekRoadStart)){
      for(let i=1;i<line.length;i++){
        const [a,b]=line[i-1],[c,d]=line[i],u=c-a,v=d-b,len=Math.hypot(u,v);
        if(!len||Math.hypot(a-x,b-z)>250)continue;
        roads.push([a,b,u,v,len*len,width/2]);
        const t=.3+.4*random(),p=a+t*u,q=b+t*v,r=Math.hypot(p-x,q-z);
        if(r>reach)continue;
        for(const sign of [-1,1]){
          const dx=-sign*v/len,dz=sign*u/len,k=15+random()*(main?8:14);
          positions.push([p+k*dx,q+k*dz,dx,dz,r+random()*56]);
        }
      }
    }
    positions.sort((a,b)=>a[4]-b[4]);
    function clear(a,b,w,d,gap=3.9){
      return Math.max(Math.abs(a-x),Math.abs(b-z))<207 &&
        !districtClearance(a,b,.5*Math.hypot(w,d)+gap)&&
        !occupied.some(([p,q,W,D])=>Math.abs(a-p)<(w+W)/2+gap&&Math.abs(b-q)<(d+D)/2+gap);
    }
    function place(a,b,w,d,kind,f){
      const parcel=[a,b,w,d];
      occupied.push(parcel);
      buildings.push(parcel);
      lots.push([...parcel,kind,f]);
    }
    // V. Slobodian's survey (decerkva.org.ua/dolishniy_luzhok.html)
    // locates a three-storey timber bell tower south of St George's.
    // Keep the entire churchyard together on a free flank of the crossroads.
    if(main){
      for(const [p,q,u,v] of positions){
        const a=p+u*21,b=q+v*21;
        if(!clear(a+4,b,32,32,4))continue;
        place(a,b,9.6,20.2,'church',1);
        place(a+15,b+2,5.5,5.5,'belfry',2);
        for(const side of [-1,1]){
          for(let i=0;i<5;i++)yard.push([a+side*(8.4+.28*Math.sin(i)),b-9+i*3,.76,.46,i===2,.88+random()*.43]);
          trees.push([a+side*10,b+10,12+random()*3,random()]);
        }
        occupied.push([a+4,b,32,32]);
        break;
      }
      for(const [p,q] of positions)if(clear(p,q,18,10,5)){
        place(p,q,16,8,'school',0);
        break;
      }
    }
    let made=0;
    for(const [a,b,u,v] of positions){
      if(made>=count)break;
      const across=Math.abs(u)>.707,short=5.45+1.75*random(),long=10.4+3.6*random();
      const w=across?short:long,d=across?long:short;
      if(!clear(a,b,w,d,5.3))continue;
      place(a,b,w,d,'house',random());
      made++;
      const rear=16+random()*8,p=a+u*rear,q=b+v*rear;
      if(made%4===0){
        const W=across?4.2:6.8,D=across?6.8:4.2;
        if(clear(p,q,W,D))place(p,q,W,D,made%8?'byre':'granary',-Math.sign(across?u:v));
      }else if(random()<.77){
        const W=across?11.5:6.7,D=across?6.7:11.5;
        if(clear(p,q,W,D))place(p,q,W,D,'barn',random());
      }
    }
    // Plant in little rows behind the houses. Leave a cart's width
    // between the barn and the harvest stooks on its threshing side.
    for(const [a,b,w,d,kind] of lots){
      if(kind==='barn'){
        if(clear(a+w/2+7,b,5.6,2)){
          stooks.push([a+w/2+7,b]);
          occupied.push([a+w/2+7,b,5.6,2]);
        }
      }else if(kind==='house'){
        const s=random()<.5?1:-1;
        for(let i=0;i<3;i++){
          const p=a+s*(w/2+6.7)+random(),q=b+(i-1)*6.1+random();
          if(!clear(p,q,2,2,3.65))continue;
          trees.push([p,q,4.7+random()*2.3,random()]);
          occupied.push([p,q,2,2]);
        }
      }
    }
    const [p,q]=lots[0];
    views.push({slug,label,aliases,x,z,yaw:Math.atan2(p-x,z-q),pitch:.09});
    villages.push({x,z,slug,lots,trees,stooks,roads,roof,style,yard});
  }
}

// Close joinery and metal fittings share the existing near-camera
// exterior budget. The school, church, steps and tower remain in Basic.
export function parishDetails(x,y,z,w,d,kind){
  if(kind==='church'){
    const west=z+d/2;
    surface(25);
    box(x,y+3.03,west+.07,1.12,1.46,.15,0x624325);
    box(x,y+3.12,west+.16,.94,1.28,.05,0x4c5e61);
    hip(x,y+4.49,west+.18,1.47,.72,.21,1.21,.1,0x564536);
    register([x,y+3,west],3,()=>{
      surface(18);
      for(const [u,v,W,H] of [[0,3.24,.06,1.03],[0,3.87,.59,.06],[0,4.1,.34,.045]]){
        box(x+u,y+v,west+.2,W,H,.043,0xdab970);
      }
      surface(25);
      for(const s of [-1,1])for(let i=0;i<5;i++)
        box(x+1.1*s,y+.47+i*.46,west+.18,.19,.057,.17,0xb28954);
    });
  }else if(kind==='school'){
    surface(16);
    for(const sign of [-1,1]){
      const door=x+sign*w/2;
      box(door+sign*.16,y-.21,z,.43,.47,2.15,0x988a76);
      register([door,y+2,z],3,()=>{
        surface(25);
        box(door,y+2.79,z,.58,.14,2.27,0x805637);
        for(const s of [-1,1]){
          box(door,y+.24,z+s*.84,.32,2.51,.13,0x906f51);
          for(const h of [.63,2.06])box(door+sign*.13,y+h,z+s*.56,.056,.064,.42,0x403933);
        }
        for(let i=-2;i<=2;i++){
          const p=door+sign*.121,q=z+i*.26;
          quad([p,y+.27,q],[p,y+.27,q+.018],[p,y+2.68,q+.018],[p,y+2.68,q],0x382b22);
        }
      });
    }
  }
}
