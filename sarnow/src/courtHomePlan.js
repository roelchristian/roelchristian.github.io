// Two house types, shared by all eight farms. The same plan drives both
// collision and joinery, including the sleeping recesses and back plots.
function house(lodging) {
  const w=lodging?24:25,d=lodging?9:8,parts=[];
  const add=(kind,x,z,a,b)=>parts.push({kind,x,z,a,b});
  for(const s of [-1,1]) add('wall',s*(w/2-.11),0,.22,d);
  const centres=lodging?[0]:[-9.375,-3.125,3.125,9.375];
  const gap=lodging?1.9:1.48;
  let end=-w/2;
  for(const x of centres) {
    add('wall',(end+x-gap/2)/2,d/2-.11,x-gap/2-end,.22);
    // A single leaf fastened open against the right-hand jamb.
    const width=gap-.09;
    add('leaf',x+gap/2,d/2-.22-width/2,.085,width);
    end=x+gap/2;
  }
  add('wall',(end+w/2)/2,d/2-.11,w/2-end,.22);
  add('wall',0,.11-d/2,w,.22);
  if(lodging){
    for(const s of [-1,1]) {
      for(const t of [-1,1]){
        add('partition',s*3.9,t*2.59,.16,3.4);
        for(const u of [5.35,7.94,10.53]) add('bunk',s*u,t*3.04,1,2.08);
        add('bench',s*1.84,t*2.2,.4,2.46);
        add('table',s*2.69,t*2.2,.84,2.62);
      }
    }
    add('stove',0,-3.63,1.72,1.25);
    for(const s of [-1,1])add('washstand',2.48*s,-3.9,1.74,.61);
  }else{
    for(const x of [-6.25,0,6.25]) add('partition',x,0,.16,7.6);
    for(const x of centres){
      for(const s of [-1,1])add('partition',x+s*1.91,-.69,2.24,.15);
      add('bed',x-1.87,-2.67,1.52,2.03);
      add('bed',x+1.98,-2.67,.98,2.03);
      add('stove',x+2.07,.17,1.29,1.21);
      add('table',x-2.44,1.79,.84,1.49);
      add('bench',x-1.57,1.79,.37,1.62);
      add('chest',x+2.08,3.39,1.18,.62);
      add('garden',x-.97,-7.95,3.31,3.11);
      add('stack',x+1.88,-5.1,1.55,.88);
      add(x<0?'coop':'privy',x+1.88,-8.54,1.62,1.62);
    }
  }
  return {parts,centres,gap};
}
export const homePlans={quarters:house(false),lodging:house(true)};
export function homeBlocked(b,u,v){
  for(const {kind,x,z,a,b:d} of homePlans[b.kind].parts)
    if(kind!=='garden'&&Math.abs(u-x)<a/2+.29&&Math.abs(v-z)<d/2+.29)return true;
  return false;
}
