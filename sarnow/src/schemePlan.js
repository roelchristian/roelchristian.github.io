import {hearthBounds} from './palaceFires.js';
import {bookStair} from './libraryGallery.js';
import {survey} from './residenceSurvey.js';
import {furnish} from './schemeFixtures.js';

// All drawing, mesh, route and collision data come from the same survey.
// Convert to easting/southing only at the boundary with the walk.
export const mainWell=[8.22,-3.81,15.85,3.8];
export const sideWells=[-1,1].flatMap(sign=>[0,1].map(i=>{
  const s=sign*(58.78+4.4*i);
  return [5.01+9.5*i,s-2.38,10.53+9.5*i,s+2.38];
}));
export const stairKeys={'State staircase':'A','North back stair':'B','South back stair':'C','Guest stair':'D','Serving stair':'E'};
export function roomAt(x,z,level) {
  return survey[level]?.rooms.find(([l,t,r,b])=>x>=l&&x<=r&&-z>=t&&-z<=b);
}
const near=(x,e,[a,b,c,d],pad)=>x>b-pad&&x<d+pad&&e>a-pad&&e<c+pad;
export function floorClear(x,z,plan) {
  const e=-11-z;
  return !!roomAt(x,z,plan.level) && !plan.solids.some(q=>near(x,e,q,.214));
}

function compile({rooms,doors},level) {
  const walls=[],windows=[],openings=[],outerDoors=[],rails=[],lines=new Map();
  const gates=doors.filter(([x,y])=>!(Math.abs(x)===62&&y===19.75));
  for(const side of [-1,1]) {
    // The second pair of flights lands on the wing passage.
    gates.push([56*side,22.92,1,1.38],[60.5*side,32,1,1.38],[62*side,22.65,1,1.38]);
    if(level===1) gates.push([66*side,13.25,1,1.64]);
  }
  function edge(v,k,a,b,side,kind) {
    const key=v+'_'+k;
    if(!lines.has(key))lines.set(key,{v,k,spans:[]});
    lines.get(key).spans.push({a,b,side,kind});
  }
  for(const [l,t,r,b,kind] of rooms) {
    edge(1,l,t,b,'N',kind);edge(1,r,t,b,'S',kind);
    edge(0,t,l,r,'W',kind);edge(0,b,l,r,'E',kind);
  }
  for(const {v,k,spans} of lines.values()) {
    // The two returns are part of the same gallery, with uninterrupted
    // parquet across the walk and a rail only along the edge of the well.
    const galleryReturn=level===2 && v && (k===-23 || k===-45.8);
    const ends=[...new Set(spans.flatMap(s=>[s.a,s.b]))].sort((a,b)=>a-b);
    const rect=(a,b)=>v?[a-11,k-.09,b-11,k+.09]:[k-11.09,a,k-10.91,b];
    const coords=u=>v?[u-11,k]:[k-11,u];
    const cuts=[];
    for(const [x,y,axis,w] of gates) {
      if(axis!==v || (v?x:y)!==k || galleryReturn)continue;
      const u=v?y:x;
      if(cuts.some(([a,b])=>u>=a&&u<=b))continue;
      const touching=spans.filter(s=>s.a<=u && s.b>=u);
      if(!touching.length)continue;
      cuts.push([u-w/2,u+w/2]);
      const outside=touching.length===1&&!(v&&Math.abs(k)===66&&y<15);
      const open=outside||touching.every(s=>'PT'.includes(s.kind))||w>2.7;
      // Open the four gallery doors away from the walk and the stair.
      const gallery=v && x===-48 && y===7.94?'N':v && x===-20.8 && y===5.75?'S':
        !v && y===11.5 && (x===-46.9 || x===-34.4)?'E':'-';
      openings.push([...coords(u),v?'E':'S',w,.18,open?'-':level===2?gallery:v?'S':'E']);
      if(outside)outerDoors.push([...coords(u),touching[0].side,w]);
    }
    for(let i=1;i<ends.length;i++) {
      const a=ends[i-1],b=ends[i],u=(a+b)/2;
      const active=spans.filter(s=>s.a<u&&s.b>u);
      if(!active.length)continue;
      if(!v&&k===21.6)continue;
      if(level===2 && ((!v&&k===8.5) || galleryReturn)) {
        if(!v && k===8.5) {
          const [,n,,s]=bookStair;
          rails.push(rect(a,(n+s)/2),rect(s,b));
        } else if(b<=8.5)rails.push(rect(a,b));
        continue;
      }
      const gaps=cuts.slice();
      if(active.length===1 && b-a>=3 && (v?Math.abs(k)>=52||Math.abs(k)===13:k<=0||[15,31,42,44.5,77].includes(k))) {
        const n=Math.max(1,Math.round((b-a)/4));
        for(let j=0;j<n;j++) {
          const p=a+(j+.5)*(b-a)/n;
          if(gaps.some(([l,r])=>p>l-1.14&&p<r+1.14))continue;
          if(v&&Math.abs(k)===66&&p>=7&&p<=17)continue;
          const w=level===2?1.07:1.52;
          windows.push([...coords(p),active[0].side,w]);

        }
      }
      let start=a;
      for(const [l,r] of gaps.sort((a,b)=>a[0]-b[0])) {
        if(l>=b||r<=start)continue;
        if(l>start+.001)walls.push(rect(start,l));
        start=r;
      }
      if(b>start+.001)walls.push(rect(start,b));
    }
  }
  const fixtures=furnish(rooms,level);
  const furniture=fixtures.furniture;
  const solids=[...hearthBounds(level),...(level===1?[bookStair]:[]),...walls,...furniture,...rails,...windows.map(([e,s,side,w])=>{
    const a='NS'.includes(side)?w/2:.09,b=a===.09?w/2:.09;
    return [e-a,s-b,e+a,s+b];
  })];
  const finishes=rooms.map(([l,t,r,b,k,name])=>{
    const stone='PT'.includes(k)||/hall|lobby/i.test(name);
    const bookRoom=k==='B' && level>0 && b<=11.5 && l>=-66 && r<=-17;
    const paint=bookRoom?0x593922:({S:0xdecba9,F:0xb4b9a2,J:0xabbab8,B:0x9da996,W:0xd6cebd,G:0xc8bda6})[k]??0xece0c9;
    return [t-11,l,b-11,r,paint,stone?0xe5d6ba:0xa3754d,stone?64:65,
      !stone&&'SJF'.includes(k)?0xe6d6b7:undefined,bookRoom];
  });
  const plan={finishes,level,rooms,walls,windows,openings,outerDoors,rails,furniture,solids,
    lights:fixtures.lights,presses:fixtures.presses,columns:[],thickness:.09,outerWallCount:0,upper:level===1,build:fixtures.build};
  plan.labels=rooms.flatMap(([l,t,r,b,k,name],i)=>{
    if(!name)return [];
    let x=(l+r)/2,y=(t+b)/2;
    if(k==='T')y=name.includes('back stair')?22.62:b-.65;
    const clear=(x,y)=>floorClear(x,-y,plan)&&!solids.some(q=>near(x,y-11,q,.36))&&![mainWell,...sideWells].some(rect=>near(x,y-11,rect,.25));
    if(!clear(x,y)) {
      let best=Infinity;
      for(let a=l+.8;a<r-.6;a+=.45)for(let c=t+.8;c<b-.6;c+=.45) {
        const d=Math.hypot(a-(l+r)/2,c-(t+b)/2);
        if(d<best&&clear(a,c)){x=a;y=c;best=d;}
      }
    }
    return [[y-11,x,stairKeys[name]??String(i+1),name]];
  });
  if(level<2)plan.labels.push([25.35,52.96,'L','Food lift']);
  return plan;
}
export const levels=survey.map(compile);
export const destination=(level,name)=>levels[level].labels.find(q=>q[3]===name);
