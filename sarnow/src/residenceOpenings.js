import {courtDoors} from './courtPlan.js';
import {survey} from './residenceSurvey.js';

// The façade builder also needs the two principal floors' sash centres.
// Keep the opening survey independent of the interior furniture graph.
export function openingsFor({rooms,doors},level,bookStair) {
  const walls=[],windows=[],openings=[],outerDoors=[],rails=[],lines=new Map();
  const gates=doors.filter(([x,y])=>!(Math.abs(x)===62&&y===19.75));
  if(level===0) for(const {x,z,width} of courtDoors) gates.push([x,-z,0,width]);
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
    for(const [x,y,axis,w,override] of gates) {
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
      openings.push([...coords(u),v?'E':'S',w,.18,override??(open?'-':level===2?gallery:v?'S':'E')]);
      if(outside)outerDoors.push([...coords(u),touching[0].side,w]);
    }
    for(let i=1;i<ends.length;i++) {
      const a=ends[i-1],b=ends[i],u=(a+b)/2;
      const active=spans.filter(s=>s.a<u&&s.b>u);
      if(!active.length)continue;
      if(!v&&k===21.6)continue;
      // No partition across the open side of the L-shaped dressing room.
      if(level===1&&!v&&k===7.8&&a===63.16&&b===66)continue;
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
  return {walls,windows,openings,outerDoors,rails};
}

export const principalFloors=survey.slice(0,2).map((floor,i)=>openingsFor(floor,i));
