// Shared by the walkers, the stock animator and the static farm fittings.
// The cross passage opens to a central alley. Each quarter contains a row
// of individual standings or group pens, counted from the cross passage.
const groupSize={pigs:6,calves:5,sheep:20};
export function courtRows(b,fn) {
  const length=b.w/2-3;
  let i=0;
  for(const face of [-1,1])for(const side of [-1,1]){
    const places=Math.floor((b.n+i++)/4);
    if(!places)continue;
    const count=Math.ceil(places/(groupSize[b.kind]||1));
    const depth=b.d/2-1.95;
    fn(side*2.55,face*(1.05+depth/2),side,face,count,length/count,depth,places);
  }
}

export function courtBlocked(b,u,v) {
  const w=b.w/2,d=b.d/2,x=Math.abs(u),z=Math.abs(v);
  if(x>w+.32||z>d+.32)return false;
  if(x>w-.6||v<.6-d)return true;
  if(v>d-.63&&x>1.64)return true;
  if(x<2.22)return false;
  switch(b.kind){
    case 'stable':case 'byre':case 'calves':case 'ox':case 'sheep':case 'pigs':
      return z>.68;
    case 'grain':case 'barn':case 'oldbarn':case 'hay':case 'straw':
      return z>1;
    case 'cart':case 'tools':case 'wool':case 'dairy':
      return z>d-2.98;
    default:return false;
  }
}
