// Three detached ranges. The doors stand open against the partitions.
// Local X points out of the entrance, Z runs along the eaves. Both the
// site and its visible solids use world-space centres in the map.
function range(id,label,x,z,w,d,n) {
  const rects=[], bays=[], pitch=d/n, face=w/2, door=1.03;
  const add=(a,b,u,v,kind)=>rects.push([x+a,z+b,u,v,kind]);
  add(-face+.09,0,.18,d,'wall');
  for(const s of [-1,1]) add(0,s*(d/2-.09),w-.36,.18,'wall');
  for(let i=0;i<n;i++) {
    const v=(i+.5)*pitch-d/2;
    bays.push(z+v);
    if(i) add(0,v-pitch/2,w-.36,.08,'partition');
    for(const s of [-1,1])
      add(face-.09,v+s*(pitch+door)/4,.18,(pitch-door)/2,'wall');
    add(face-.18-door/2,v-door/2+.029,door,.058,'leaf');
    add(-face+.48,v,.60,pitch-.42,'seat');
  }
  add(face+1.64,0,.18,d+.18,'screen');
  return {id,label,x,z,w,d,rects,bays,pitch};
}
export const privies=[
  range('domestic','Servants’ privy',116,-84,3,6,4),
  range('stable','Stable privy',180,-319,2.5,4,2),
  range('garden','Gardeners’ privy',-235.5,-41.8,2,3,2)
];
export function privyBlocked(x,z,mounted) {
  for(const p of privies) {
    if(Math.abs(z-p.z)>p.d/2+.8 || x<p.x-p.w/2-.6 || x>p.x+p.w/2+2.4) continue;
    if(mounted) return true;
    for(const [a,b,w,d] of p.rects)
      if(Math.abs(x-a)<w/2+.22 && Math.abs(z-b)<d/2+.22) return true;
  }
  return false;
}
export const privyDatum=(p,terrain)=>terrain(p.x+p.w/2,p.z)+(p.id==="stable"?.072:.105);
export function privyFloor(x,z,terrain) {
  for(const p of privies)
    if(Math.abs(x-p.x)<=p.w/2+.09 && Math.abs(z-p.z)<=p.d/2)
      return privyDatum(p,terrain);
  return null;
}
