// Side gardens face away from the drive. From the village the narrow
// beds of hollyhocks and old currants show at either end of the lodges.
import {lodges} from './grounds.js';
import {terrain,trees} from './estate.js';
import {estateTree} from './estateTrees.js';
import {flowers,foldedLeaf} from './botany.js';
import {quad,tri,tint,surface,randomStream,TAU} from './mesh.js';

const {cos,sin}=Math;
function mallow(x,z,h,pink,rng){
  const y=terrain(x,z)+.072;
  const p=(t,k=0)=>[x+t*t*.092+k,y+t*h,z-.076*t*t+k*.4];
  surface(92);
  quad(p(0,-.017),p(0,.017),p(1,.008),p(1,-.008),0x648049);
  for(let j=0;j<7;j++)
    foldedLeaf(p(.12+j*.09),2.4*j,.33-j*.022,.42,.22,0x477342);
  for(let i=0;i<8;i++){
    const t=i*2.4,r=.112-.008*i,c=tint(pink,.84+.32*rng());
    const root=p(.54+i*.059);
    const lip=j=>{
      const d=TAU*j/6;
      return [root[0]+r*(cos(t)+sin(d)*sin(t)),root[1]+r*(.43+cos(d)),root[2]+r*(sin(t)-sin(d)*cos(t))];
    };
    for(let j=0;j<6;j++) tri(root,lip(j),lip(j+1),0x852744,c,tint(c,1.17));
  }
}
function plot(x,z,w,d,kind,rng) {
  // Small terraced strips laid to the fall of the bank.
  const edge=(i,s)=>{
    const a=x+(i/5-.5)*w,b=z+s*d/2;
    return [a,terrain(a,b)+.079,b];
  };
  surface(36);
  for(let i=0;i<5;i++){
    const l=edge(i,-1),r=edge(i,1),a=edge(i+1,-1),b=edge(i+1,1);
    quad(l,r,b,a,tint(0x684934,.93+.13*rng()));
    for(const [p,q] of [[l,a],[r,b],...(i===0?[[l,r]]:i===4?[[a,b]]:[])])
      quad(p,q,[q[0],q[1]-.17,q[2]],[p[0],p[1]-.17,p[2]],0x805c3a);
  }
  if(kind==='currant') {
    for(let i=-1;i<=1;i++) {
      const u=x+w*.34*i;
      estateTree(u,terrain(u,z)+.068,z,1.18+.41*rng(),.028,'spindle');
      trees.push([u,z,.54,'fixture']);
    }
    return;
  }
  for(let i=0;i<7;i++){
    const u=x+w*(i-3)/7.5,v=z+.13*sin(i*2.4);
    if(kind==='mallow'){
      mallow(u,v,1.14+.78*rng(),i%3===0?0xf3d3b9:i%3===1?0xc25268:0x993141,rng);
      continue;
    }
    for(const s of [-1,1]){
      const a=u+.055*s,b=v+s*.22,y=terrain(a,b)+.074;
      surface(93);
      for(let j=0;j<5;j++) foldedLeaf([a,y,b],2.4*j+.16*i,.265-j*.021,.23,.35+.174*j,
        tint(kind==='sage'?0x839876:0x5b7a39,.88+rng()*.23));
      if(i%2)flowers(a,y,b,.63,kind==='sage'?1:0);
    }
  }
}

function screens() {
  // Screen the boiler house at its present position on the nursery
  // bench, leaving the firing door and the barrow way unobstructed.
  const rng=randomStream(18562);
  for(const [x,v,h] of [[-199.1,-4.4,7.8],[-200.6,-1.5,6.7],[-198.8,1.3,5.8],
    [-200.3,5.1,6.9],[-199.8,7.9,4.7],[-196.7,6.3,3.8]]) {
    const z=v-183;
    if(trees.some(([a,b])=>Math.hypot(x-a,z-b)<1.6)) continue;
    estateTree(x,terrain(x,z),z,h,h*.022,'fir');
    trees.push([x,z,h*.022+.37]);
  }
  for(let i=0;i<13;i++) {
    const x=-197.1+sin(i*.67),z=-189.1+i*1.17;
    estateTree(x,terrain(x,z),z,1.11+rng()*1.24,.038,i%2?'hazel':'elder');
  }
}

export function buildLodgeGardens() {
  const rng=randomStream(184307);
  for(let i=0;i<2;i++){
    const [x,z,,depth]=lodges[i],s=i?-1:1;
    const outer=z+s*depth/2;
    plot(x-3.25,outer+s*1.24,3.18,.94,i?'sage':'mallow',rng);
    plot(x+3.16,outer+s*1.29,3.38,.92,i?'mallow':'herbs',rng);
    plot(x+(i?-3.13:3.19),outer+s*3.52,3.72,1.25,'currant',rng);
    plot(x+(i?3.29:-2.94),outer+s*4.18,3.31,1.12,i?'herbs':'sage',rng);
    // The fruit trees stand clear of the railings between the beds.
    const a=x+(i?3.43:-2.77),b=outer+s*(i?7.2:6.58);
    estateTree(a,terrain(a,b),b,i?5.2:4.6,.127,i?'pear':'apple');
    trees.push([a,b,.51]);
  }
  screens();
  surface(0);
}
