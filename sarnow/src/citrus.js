import {spray} from './canopy.js';
import {tri,quad,TAU,tint,randomStream} from './mesh.js';
import {branch,foldedLeaf} from './botany.js';

const {cos,sin}=Math;
function fruit([x,y,z],r,a,colour) {
  // Three parallels give the fruit shoulders and a slightly flattened pole.
  const point=(i,k,h)=>[x+r*k*cos(a+i*TAU/7),y+r*h,z+r*k*sin(a+i*TAU/7)];
  const bottom=[x,y-.94*r,z],top=[x,y+.91*r,z];
  for(let i=0;i<7;i++) {
    const j=i+1,b=point(i,.71,-.67),c=point(j,.71,-.67);
    const d=point(i,1,0),e=point(j,1,0),f=point(i,.73,.65),g=point(j,.73,.65);
    tri(b,c,bottom,tint(colour,.82));
    quad(b,c,e,d,colour);
    quad(d,e,g,f,tint(colour,1.08));
    tri(f,g,top,tint(colour,1.14));
    if(i%2===0) tri(point(i,.39,.84),point(i+.94,.12,.96),top,0x576125);
  }
}

// The caller supplies the seasonal material of the whole plant. Position
// seeds vary the habit without coupling pruning to the neighbouring beds.
export function citrusCrown(x,h,z,size,small=false,material=93) {
  const rand=randomStream(Math.round(x*17939+z*3923+h*1307));
  const turn=TAU*rand(),count=small?13:21;
  // The winter tubs are pruned as standards, with differences in age,
  // height and spread. Do not advance the outdoor planting stream.
  const tub=material===107,habit=randomStream(Math.round(x*677+z*17789));
  const standard=!tub && !small;
  // A pruned crown still grows unevenly towards the light. Carry each
  // tree's bias through the scaffold, leaves and pendant fruit.
  const height=tub?.78+.32*habit():standard?.81+.26*habit():.94;
  const load=tub?.42+.39*habit():standard?.38+.42*habit():.67;
  const spreadScale=tub?.83+.19*habit():standard?.91+.14*habit():1;
  const lean=standard?.09*habit():0,ripe=standard?.13+.43*habit():.28;
  const trunk=[x,h-.65*size,z],heart=[x,h+.09*size,z];
  branch([trunk,heart],[.052*size,.024*size],turn,0x6d5032);
  for(let i=0;i<count;i++) {
    const a=turn+i*2.4+.21*rand(),k=(i+.5)*2/count-1;
    const spread=Math.sqrt(1-k*k)*spreadScale;
    const reach=size*(.93+.14*rand())*(tub||standard?1+.085*cos(2*a+turn)+.043*sin(a):1);
    const p=(t,side=0,lift=0)=>[x+reach*(t*spread*cos(a)-side*sin(a)+lean*t*(1+k)*cos(turn)),
      h+reach*(k*t*height+lift),z+reach*(t*spread*sin(a)+side*cos(a)+lean*t*(1+k)*sin(turn))];
    const start=[x,h+size*(.29*k-.22),z];
    const elbow=p(.38,.08,-.13),tip=p(1.02),bark=tint(0x725137,.83+.24*rand());
    branch([start,elbow,tip],[.029*size,.017*size,0],a,bark);
    // A shaded interior behind the open outer shoots. Leave gaps between
    // the lower branches where the pruned framework meets the trunk.
    const green=tint(0x42652f,.88+.18*k+.26*rand());
    const width=reach*(small?1.26:1.06);
    spray(...p(.56),width,width*.89,tint(green,.79),a+.68,.42*k-.27,0,material);
    spray(...p(.72,.08),width*.92,width*.84,green,a+1.62,.37+.82*k,0,material);
    spray(...p(.81,-.11),width*.73,width*.62,tint(green,1.09),a-.27,.93-.35*k,0,material);
    for(const s of [-1,1]) {
      const node=elbow.map((v,l)=>v+(tip[l]-v)*(.5+.07*s));
      const end=p(.94,.27*s,.14*rand()-.05);
      branch([node,end],[.013*size,0],a+s*.94,bark);
      for(let j=0;j<4;j++) {
        const t=.36+.21*j;
        const foot=node.map((v,l)=>v+t*(end[l]-v));
        const bearing=a+s*(j%2?1.59:-.44)+.46*rand();
        const length=(small?.145:.208)*(.76+.41*rand());
        foldedLeaf(foot,bearing,length,.24,.85*rand()-.38,tint(green,1.02+.12*j));
      }
    }
    foldedLeaf(tip,a,.166*size,.26,k*.64,tint(green,1.32));
    if(k<.72 && (i===1 || rand()<(small?.42:load))) {
      const r=.041+.016*rand(),stem=p(1.09,0,-.073);
      branch([tip,stem],[.007,0],a,0x637132);
      if(tub) {
        foldedLeaf(tip,a+1.33,.158,.21,-.27,tint(green,1.24));
        if(habit()<.24) {
          const second=p(1.06,.105,-.114);
          branch([tip,second],[.006,0],a+1,0x667634);
          fruit([second[0],second[1]-.77*r,second[2]],r*.84,a+.36,0xe6a326);
        }
      }
      fruit([stem[0],stem[1]-.9*r,stem[2]],r,a,rand()<ripe?0xe69d25:0xf28417);
    }
  }
}
