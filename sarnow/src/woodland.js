// One stand per jittered grid cell. The walk and the renderer ask for
// the same tree independently, even before its patch is in sight.
import {forestRoads,valleyCore,toEdge} from './valleyPlan.js';
import {watercourse} from './valleyWater.js';
export const spacing=7;

const rides=[];
for(const [line,width] of forestRoads) for(let i=1;i<line.length;i++) {
  const [x,z]=line[i-1],[a,b]=line[i],r=width/2+2.3;
  rides.push({x,z,dx:a-x,dz:b-z,len:(a-x)**2+(b-z)**2,r,
    l:Math.min(x,a)-r,h:Math.max(x,a)+r,m:Math.min(z,b)-r,n:Math.max(z,b)+r});
}
function clearing(x,z) {
  for(const s of rides) {
    if(x<s.l || x>s.h || z<s.m || z>s.n) continue;
    const u=x-s.x,v=z-s.z,t=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)/s.len));
    if((u-t*s.dx)**2+(v-t*s.dz)**2<s.r*s.r) return true;
  }
  return (watercourse(x,z)?.edge??Infinity)<3;
}
export function sapling(i,j) {
  let seed=Math.imul(i,15823)^Math.imul(j,332873)^1895;
  seed=Math.imul(seed^(seed>>>16),0x7feb352d);
  seed=Math.imul(seed^(seed>>>15),0x846ca68b);
  const bits=(seed^(seed>>>16))>>>0;
  const x=(i+.11+.78*(bits&1023)/1024)*spacing,z=(j+.11+.78*((bits>>>10)&1023)/1024)*spacing;
  const rim=Math.max(Math.abs(x),Math.abs(z))-valleyCore;
  if(rim<0 || rim<15+10*Math.sin(.035*x+.026*z)+5*Math.cos(.08*z-.1*x) || toEdge(x,z)<0 || clearing(x,z)) return;
  const scale=.7+.59*((bits>>>20)&255)/255;
  const fir=(bits>>>28)<6+3*Math.sin(.012*x+.018*z);
  return {x,z,scale,fir};
}
export function hitsTrunk(x,z,mounted) {
  if(Math.max(Math.abs(x),Math.abs(z))<valleyCore-2) return false;
  const a=Math.floor(x/spacing),b=Math.floor(z/spacing);
  for(let i=a-1;i<=a+1;i++) for(let j=b-1;j<=b+1;j++) {
    const tree=sapling(i,j);
    if(tree && (tree.x-x)**2+(tree.z-z)**2<(.36*tree.scale+(mounted?.61:.31))**2) return true;
  }
  return false;
}
