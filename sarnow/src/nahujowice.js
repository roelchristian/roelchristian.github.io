// The 1853 parcel study by Parkhuts and Atroshko (2020, pp. 26–29)
// distinguishes a street village, a river village and a detached hamlet.
// Approximate sites from the two adjoining 1880 sheets (Zone 8, XXVIII–IX).
// Houses follow the 1880 census (Galizien, Drohobycz, pp. 114–116).
// The split between streets, individual dwellings and trades are inferred.
import {districtSites,nahujSites,nahujStreets} from './districtPlan.js';
import {districtClearance} from './districtLand.js';
import {inWoods} from './forestPlan.js';
import {hillChannel,hillBridges} from './belwederDrainage.js';
import {randomStream,quad,hip,box,ring,tri,surface,tint} from './mesh.js';
import {register} from './exteriorDetail.js';

const signs=[-1,1],oak=0x60412d,wood=0x89603e,iron=0x37332c,glass=0x42565c;
export const nahujowiceViews=[];

// A single district record preserves existing destination indices. Restrict
// collision and yard setback tests to the neighbouring part of the village.
export function frontageIndex(){
  const cells=new Map(),none=[];
  return {
    add(item,w=item[2],d=item[3],pad=1){
      const [x,z]=item;
      for(let i=Math.floor((x-w/2-pad)/64);i<=Math.floor((x+w/2+pad)/64);i++)
        for(let j=Math.floor((z-d/2-pad)/64);j<=Math.floor((z+d/2+pad)/64);j++){
          const key=i*512+j;
          if(!cells.has(key))cells.set(key,[]);
          cells.get(key).push(item);
        }
    },
    near(x,z){return cells.get(Math.floor(x/64)*512+Math.floor(z/64))||none;}
  };
}
const solids=frontageIndex();
export function nahujBlocked(x,z){
  for(const [a,b,w,d] of solids.near(x,z))
    if(Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2)return true;
  return false;
}
function view(slug,label,aliases,[x,z],[a,b]){
  return {slug,label,aliases,x,z,yaw:Math.atan2(a-x,z-b),pitch:.055};
}

export function buildNahujPlan(v,buildings){
  const {lots,trees,stooks,roads,yard}=v;
  const random=randomStream(18531885),reserved=frontageIndex();
  const lower=districtSites.nahujowice,{wyzne,sloboda}=nahujSites;
  function reserve(rect){reserved.add(rect,rect[2],rect[3],24);}
  function clear(x,z,w,d,gap=4){
    const r=.5*Math.hypot(w,d)+gap;
    // Keep the crofts clear of both the Zbór feeders and the sloping
    // earth approaches to the new timber bridges.
    if(inWoods(x,z)||districtClearance(x,z,r)||hillChannel(x,z)?.edge<r+12)return false;
    if(hillBridges.some(([a,b,u,v,w])=>Math.abs((x-a)*u+(z-b)*v)<r+90 &&
      Math.abs((x-a)*v-(z-b)*u)<r+w/2+14))return false;
    for(const [a,b,W,D] of reserved.near(x,z))
      if(Math.abs(x-a)<(W+w)/2+gap&&Math.abs(z-b)<(D+d)/2+gap)return false;
    return true;
  }
  function lot(x,z,w,d,kind,f,part){
    reserve([x,z,w,d]);
    solids.add([x,z,w+.8,d+.8]);
    buildings.push([x,z,w,d]);
    const p=[x,z,w,d,kind,f,part];
    lots.push(p);
    return p;
  }
  function tree(x,z,h){
    const d=.72+h*.052;
    trees.push([x,z,h,random()]);reserve([x,z,3,3]);
    solids.add([x,z,d,d]);
  }
  // Reserve a complete churchyard on the southern side of each street.
  // The 1885 gazetteer calls the surviving 1801 upper church a chapel.
  function parish([a,b],upper){
    const part=upper?'upper':'lower';
    let position,best=Infinity;
    for(let i=29;i<=86;i+=3)for(let j=-103;j<=103;j+=3){
      const score=(i-35)**2+j*j;
      if(score<best&&clear(a+i,b+j,45,36,3)){position=[a+i,b+j];best=score;}
    }
    const [x,z]=position;
    reserve([x,z,45,36]);
    const church=lot(x-4,z,upper?8.7:9.4,upper?18:20,upper?'chapel':'church',upper?5:2,part);
    lot(upper?x-18:x+11,z+6,5.5,5.5,'belfry',2,part);
    for(const side of signs){
      tree(x-4+side*12,z-13,12+random()*3);
      tree(x-4+side*10,z+13,10+random()*3);
      for(let i=0;i<(upper?4:7);i++){
        const u=x-4+side*(8.2+random()),v=z-10+i*2.94;
        yard.push([u,v,.76,.46,i===2,.89+random()*.41]);
        solids.add([u,v,1.28,.98]);
      }
    }
    return church;
  }
  const church=parish(lower,false),chapel=parish(wyzne,true);

  // Stations follow the road by distance. Independent spacing on opposite
  // banks leaves gaps between cottage frontages and between the field lanes.
  function frontages(line,spacing){
    const options=[];
    for(const side of signs){
      let next=spacing*random();
      for(let i=1;i<line.length;i++){
        const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,len=Math.hypot(dx,dz);
        if(!len)continue;
        if(side===1)roads.push([x,z,dx,dz,len*len,3]);
        for(;next<len;next+=spacing*(.82+.42*random())){
          const a=x+dx*next/len,b=z+dz*next/len,u=-side*dz/len,v=side*dx/len;
          options.push({a,b,u,v,order:random()});
        }
        next-=len;
      }
    }
    return options.sort((a,b)=>a.order-b.order);
  }
  const fronts={};
  for(const [name,spacing] of [['upper',22],['lower',21],['farms',29],['sloboda',34]])
    fronts[name]=frontages(nahujStreets[name],spacing);

  function institution(part,[x,z],kind,w,d){
    const options=fronts[part].slice().sort((p,q)=>Math.hypot(p.a-x,p.b-z)-Math.hypot(q.a-x,q.b-z));
    for(const {a,b,u,v} of options){
      const p=a+u*24,q=b+v*24;
      if(!clear(p,q,w,d,7))continue;
      const building=lot(p,q,w,d,kind,.45,part);
      return [[a,b],building];
    }
  }
  const school=institution('lower',[lower[0],lower[1]-210],'school',16,8);
  const office=institution('upper',[wyzne[0]+180,wyzne[1]+270],'forestry',16,10);
  // Give the smithy its own holding, with a house, store and cattle range.
  // The historical family property in Słoboda was recorded as parcel 351.
  let forge,forgeFront;
  for(const {a,b,u,v} of fronts.sloboda){
    const p=a+u*37,q=b+v*37;
    if(!clear(p,q,40,37,3))continue;
    const along=Math.abs(u)>.707,side=Math.sign(along?u:v);
    const place=(i,j,w,d,type)=>lot(p+(along?i*side:j),q+(along?j:i*side),
      along?w:d,along?d:w,type,random(),'sloboda');
    forgeFront=[a,b];forge=place(-11,9,6,9,'forge');
    place(-10,-9,6.5,13,'house')[7]='smithHome';
    place(10,6,7,14,'barn');
    place(9,-10,4,6,'granary');
    reserve([p,q,40,37]);
    break;
  }
  nahujowiceViews.push(
    view('nahujowice-upper','Nahujowice Wyżne','Nahujowice Wyzne Upper Вижні Нагуєвичі',wyzne,chapel),
    view('sloboda','Słoboda','Sloboda Swoboda Nowosiadki Слобода',sloboda,forge),
    view('nahujowice-school','Nahujowice school','szkoła школа Schule',...school),
    view('nahujowice-forestry','Forest and domains office','Nahujowice zarząd lasów i domen Forstamt',...office),
    view('sloboda-forge','Słoboda smithy','kuźnia кузня Schmiede Franko',forgeFront,forge)
  );
  // Represent the two houses of the separate Gutsgebiet by the office
  // with staff quarters and a forester's cottage in its immediate vicinity.
  const [,head]=office;
  const distance=p=>Math.hypot(p.a+40*p.u-head[0],p.b+40*p.v-head[1]);
  for(const {a,b,u,v} of fronts.upper.slice().sort((p,q)=>distance(p)-distance(q))){
    const x=a+u*40,z=b+v*40;
    if(!clear(x,z,11,6,6))continue;
    lot(x,z,11,6,'house',.95,'domain');
    break;
  }
  const holdings=[];
  function houses(part,limit){
    let made=0;
    // Fill dry gaps along the lane first. On the narrow lower terraces
    // a second holding may stand back behind the roadside row.
    for(const offset of [0,35,56])for(const {a,b,u,v} of fronts[part]){
      if(made>=limit)break;
      // The lower street has fewer houses towards the water. Behind the
      // north-bank row, the scattered crofts run out along the field road.
      if(part==='lower'&&u>0&&random()<.31)continue;
      const k=17+offset+random()*10,x=a+k*u,z=b+k*v;
      const across=(Math.abs(u)>.707)!==(random()<(part==='lower'?.54:.18));
      const wide=5.55+random()*1.72,long=10.4+random()*3.8;
      const w=across?wide:long,d=across?long:wide;
      if(!clear(x,z,w,d,5.2))continue;
      const home=lot(x,z,w,d,'house',random(),part);
      holdings.push({home,u,v,across});
      made++;
    }
  }
  // Census houses, not a count of families. The forge compound already
  // includes one of Swoboda's nine dwellings. The school is non-residential.
  houses('upper',152);houses('lower',137);houses('farms',80);houses('sloboda',8);
  let wings=0;
  for(const {home:[x,z,w,d,,,part],u,v,across} of holdings){
    if(random()<.11)continue;
    const small=random()<.21,long=small?7:10+3*random(),short=small?4.5:6.4;
    const W=across?long:short,D=across?short:long;
    for(const dist of [20+random()*4,26,17,31]){
      const a=x+u*dist,b=z+v*dist;
      if(!clear(a,b,W,D,4.4))continue;
      lot(a,b,W,D,small?(wings%2?'granary':'byre'):'barn',random(),part);
      wings++;break;
    }
  }
  for(const {home:[x,z],u,v} of holdings){
    if(random()>.31)continue;
    const s=random()<.5?1:-1;
    for(let j=0;j<2;j++){
      const a=x+u*(10+6*j)+s*v*10,b=z+v*(10+6*j)-s*u*10;
      if(clear(a,b,3,3,3.7))tree(a,b,4.6+random()*2.7);
    }
  }
  for(const [x,z,w,d,k] of lots)if(k==='barn'&&d<w&&random()<.09&&clear(x+w/2+8,z,6,2)){
    stooks.push([x+w/2+8,z]);reserve([x+w/2+8,z,6,2]);
  }
  return church;
}

// Keep every wall, door, window and roof in the shared spatial mesh.
// Joinery and thatch bindings are built only for the near-camera cells.
export function cottage(x,y,z,w,d,kind,f,foot){
  const home=kind==='house',grain=kind==='granary',barn=kind==='barn';
  const across=d>w,L=Math.max(w,d),B=Math.min(w,d);
  const h=(home?2.66:grain?2.79:barn?3.14:2.42)+.42*f;
  const bare=!home||f<.28,wall=tint(bare?0x835d41:0xe0d4b9,.83+.24*f);
  const thatch=!grain&&f<.92,roof=tint(thatch?0x907047:0x59493c,.82+f*.32);
  const pitch=B*(thatch?.52:.4),ridge=L-B*(thatch?.74:.3);
  const at=(u,k,v)=>across?[x+v,y+k,z+u]:[x+u,y+k,z+v];
  const panel=(s,u,k,l,H,c,r)=>{
    const v=s*(B/2+r);
    quad(at(u-l/2,k,v),at(u+l/2,k,v),at(u+l/2,k+H,v),at(u-l/2,k+H,v),c);
  };
  const door=barn?3.7:grain?1.12:1.27,top=barn?2.92:grain?1.87:2.08;
  const sill=grain?.52:.21,trim=f<.33?0xbf9c6f:f<.73?0xcbbe9d:0x667b75;
  // On east–west cottages the chamber looks south. Smaller households
  // leave a blind bay on the cold side, beside the unheated pantry.
  const light=(s,q)=>q===1||s===1||f>(across?.72:.39);
  const end=(s,u,k,l,H,c,r)=>{
    const v=s*(L/2+r);
    quad(at(v,k,u-l/2),at(v,k,u+l/2),at(v,k+H,u+l/2),at(v,k+H,u-l/2),c);
  };
  surface(bare?25:30);
  for(const s of signs){
    const t=s*L/2;
    panel(s,0,foot-y,L,h+y-foot,wall,0);
    quad(at(t,foot-y,-B/2),at(t,foot-y,B/2),at(t,h,B/2),at(t,h,-B/2),wall);
    panel(s,0,sill,door,top,tint(oak,.8+.5*f),.03);
    if(home){
      for(const q of signs)if(light(s,q))panel(s,q*L*.294,.92,1.14,1.19,glass,.025);
      if(s>0||f>.43)end(s,0,.93,1.08,1.12,glass,.025);
    }
  }
  surface(25);
  hip(x,y+h,z,w+1.4,d+1.4,pitch,across?.34:ridge,across?ridge:.34,roof);
  if(home&&f>.48){
    const [a,b,c]=at(1.29,h+pitch-1,0);
    box(a,b,c,.55,1.96,.61,0x9b6544);
  }
  register([x,y+h,z],L*.6+1,()=>{
    surface(25);
    for(const s of signs){
      const footColour=grain?0x877e71:bare?oak:0x8f7254;
      panel(s,0,-.19,L,sill+.22,footColour,.01);
      end(s,0,-.19,B,sill+.22,footColour,.01);
      panel(s,0,sill+top,door+.28,.14,wood,.08);
      for(const q of signs){
        panel(s,q*(L/2-.1),sill,.18,h-sill,oak,.024);
        panel(s,q*door*.5,sill,.1,top+.1,wood,.06);
        for(const height of [.28,top-.28])
          panel(s,q*door*.32,sill+height,door*.31,.067,iron,.073);
        if(home&&light(s,q)){
          const u=q*L*.294;
          panel(s,u,.91,.062,1.21,trim,.043);
          panel(s,u,1.62,1.15,.061,trim,.043);
          panel(s,u,.84,1.31,.094,oak,.046);
          panel(s,u,2.1,1.31,.094,trim,.046);
          for(const side of signs){
            panel(s,u+.59*side,.93,.081,1.17,trim,.043);
            if(f>.68)panel(s,u+.81*side,.9,.37,1.21,0x516264,.039);
          }
        }else if(!home){
          panel(s,q*L*.32,top-.24,.67,.15,iron,.04);
          // Long diagonal braces tie the leaves of the threshing doors.
          if(barn){
            const brace=(u,k)=>at(q*u,k,s*(B/2+.09));
            quad(brace(.12,.42),brace(1.74,2.64),brace(1.74,2.8),brace(.12,.58),wood);
          }
        }
      }
      if(home&&(s>0||f>.43)){
        end(s,0,.87,1.25,.08,oak,.056);
        end(s,0,1.6,1.09,.071,trim,.048);
        end(s,0,.92,.064,1.13,trim,.048);
      }
      if(bare)for(let j=1;j<9;j++){
        const k=sill+(h-sill)*j/9;
        panel(s,0,k,L,.024,oak,.014);
        end(s,0,k,B,.024,oak,.014);
      }
      panel(s,0,h-.14,L+1.4,.15,tint(roof,.7),.699);
      end(s,0,h-.14,B+1.4,.15,tint(roof,.7),.699);
      if(thatch)for(const k of [.17,.36,.58]){
        const e=(B/2+.7)*(1-k)+.17*k,l=(L+1.4)*(1-k)+ridge*k;
        panel(s,0,h+k*pitch,l,.038,tint(roof,.76),e-B/2+.04);
        end(s,0,h+k*pitch,2*e,.038,tint(roof,.76),l/2-L/2+.04);
      }
      // A low plank outside the sunny windows. Keep seat and supports
      // within the existing 40 cm wall margin, clear of the door apron.
      if(home&&s>0&&f>.27){
        const u=L*.294;
        const plank=(i,k,l,H,D,c)=>{
          const [a,b,t]=at(i,k,B/2+D/2);
          box(a,b,t,across?D:l,H,across?l:D,c);
        };
        plank(u,.46,1.96,.075,.38,wood);
        for(const q of signs)plank(u+q*.74,-.22,.135,.68,.29,oak);
      }
    }
  },()=>{
    surface(25);
    for(const s of signs){
      // Slats, thumb latch, rafter ends and the ties on the shutters.
      const n=barn?14:6;
      for(let i=1;i<n;i++)panel(s,door*(i/n-.5),sill,.021,top,0x392a20,.05);
      panel(s,door*.29,sill+.86,.105,.18,iron,.076);
      panel(s,door*.29-.06,sill+.94,.17,.038,0xb58750,.095);
      for(let j=-2;j<=2;j++)panel(s,L*j*.22,h-.26,.17,.14,oak,.14);
      if(home&&f>.68)for(const q of signs)if(light(s,q))
        for(const t of signs)for(const k of [1.08,1.91])
          panel(s,q*L*.294+t*.81,k,.37,.063,trim,.067);
    }
    if(home&&f>.48){
      surface(16);
      const [a,b,c]=at(1.29,h+pitch+.84,0);
      box(a,b,c,.68,.13,.74,0x7e4e36);
      box(a,b+.13,c,.39,.02,.46,0x312d29);
    }
  });
}

// The lower church had a continuous gable over the nave and vestibule,
// a narrower sanctuary and a ridge lantern (Slobodian, 1998, p. 165).
export function lowerChurchRoof(x,y,z,w,d){
  const shade=0x4e4237,h=5.91,rise=4.04;
  const west=z+d*.5,east=z-d*.2;
  for(const a of [east,west]){
    tri([x-w/2,y+h,a],[x+w/2,y+h,a],[x,y+h+rise,a],wood);
    for(const s of signs)box(x+s*.42,y+h+1.2,a,.36,.78,.1,iron);
  }
  hip(x,y+h,z+d*.15,w+1.3,d*.7+1.25,rise,.16,d*.7+1.25,shade);
  const top=y+h+rise-.16;
  ring(x,top,z+.7,.69,1.22,.55,wood,8);
  ring(x,top+1.21,z+.7,.85,.38,.43,shade,8);
  ring(x,top+1.58,z+.7,.5,.69,.05,shade,8);
  box(x,top+2.2,z+.7,.08,1.2,.08,iron);
  box(x,top+2.96,z+.7,.68,.074,.08,iron);
}

// A plastered forestry office with a shingled porch, paired chimneys,
// green shutters and the district's enamel plaque beside the door.
export function forestOffice(x,y,z,w,d,foot){
  surface(16);box(x,foot,z,w,y+.62-foot,d,0x897c68);
  surface(30);box(x,y+.61,z,w,3.69,d,0xe9d7ad);
  surface(25);hip(x,y+4.3,z,w+1.4,d+1.4,3.67,w-6,.22,0x524538);
  for(const s of signs){
    box(x+s*4,y+6.3,z,.72,2.63,.74,0x996345);
    const a=x+s*w/2;
    box(a,y+.41,z,.14,2.89,1.65,oak);
    box(a+s*.11,y+2.04,z+1.49,.14,.83,.68,0x28443e);
    box(a+s*.19,y+2.31,z+1.49,.06,.28,.27,0xcfa14d);
    hip(a+s*.37,y+3.33,z,1.78,2.98,.85,1.5,.1,0x5c4c3c);
    for(let i=1;i<=3;i++)box(a+s*(.15+.28*(i-1)),y-.22,z,.3,.85-.19*(i-1),2.2,0x968977);
    for(const q of signs)for(const off of [1.98,4.92]){
      const X=x+q*off,Z=z+s*d/2;
      box(X,y+1.33,Z,1.34,1.94,.19,glass);
      box(X,y+1.3,Z,.076,2.01,.22,wood);
      box(X,y+2.59,Z,1.33,.07,.22,wood);
      for(const t of signs)box(X+t*.99,y+1.33,Z,.58,1.94,.17,0x496052);
    }
  }
}
