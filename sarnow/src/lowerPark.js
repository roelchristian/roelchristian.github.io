import {sward} from './botany.js';
import {grassWind} from './herbs.js';
import {toHill} from './grounds.js';
import {treeWind,randomStream,surface,tint,tri,TAU} from './mesh.js';

// On the outer edge of the first bend, looking down the gravel walk.
export const lowerView={label:'Lower park',slug:'lower-park',aliases:'park walk lower walk benches',
  x:-204.3,z:-101,yaw:-3.03,pitch:-.07};

// The lawns are cut short towards the house. Beyond them, cooler, damper
// hollows alternate with patches of longer, straw-coloured grass. Bake
// the colour into the existing survey triangles, including in software 3D.
function lawn([x,,z],col) {
  const edge=Math.min(-x-107,x+459,z+313,200-z);
  if(edge<=0) return col;
  const depth=Math.min(1,edge/35);
  const hollow=Math.sin(.046*x+.013*z+1.6*Math.sin(.061*z));
  const sweep=Math.sin(.083*z-.038*x+1.5*Math.cos(.059*x))+.4*Math.cos(.16*z+.13*x);
  const warm=depth*Math.max(0,.54*sweep-.47*hollow);
  const cool=depth*Math.max(0,.51*hollow-.36*sweep);
  return col+65536*Math.round(14*warm-22*cool)+256*Math.round(6*warm-8*cool)+Math.round(5*warm+3*cool);
}
export function lowerLawn(a,b,c,d,col) {
  const A=lawn(a,col),B=lawn(b,col),C=lawn(c,col),D=lawn(d,col);
  tri(a,b,c,A,B,C);
  tri(a,c,d,A,C,D);
}

// Low skirts to the old clumps, with open turf between them. Each line
// follows a few metres of woodland edge, away from the gravel and the
// view out from the seats. The last value is the height of the oldest stool.
const skirts=[
  [-438,-13,-428,-16,1.25],[-425,-86,-415,-93,1.6],
  [-407,62,-399,72,1.1],[-389,-48,-380,-61,1.55],
  [-377,-193,-362,-182,1.5],[-349,-93,-341,-102,1.8],
  [-332,70,-326,62,1.35],[-325,-179,-317,-185,1.25],
  [-303,49,-301,66,1.7],[-301,97,-299,104,1.4],
  [-284,102,-280,106,1.25],[-275,116,-269,121,1.55],
  [-275,-182,-266,-187,1.45],[-259,-210,-251,-215,1.5],
  [-247,-9,-241,-15,1.1],[-245,-158,-235,-151,1.6],
  [-231,-189,-221,-194,1.35],[-219,-101,-211,-98,1.55],
  [-211,-87,-217,-80,1.5],[-192,-138,-196,-126,1.2],
  [-200,158,-191,167,1.45],[-177,118,-175,131,1.4],
  [-176,-62,-170,-72,1.45],[-154,-187,-157,-197,1.3],
  [-137,1,-126,5,1.15],[-118,-119,-124,-109,1.2],
  // The flanks of the Seehaus lawn and the outer side of the sweep.
  [...toHill(-30,16),...toHill(-23,35),1.76],
  [...toHill(32,34),...toHill(20,45),1.64],
  [...toHill(-20,-40),...toHill(-24,-24),1.38],
  [...toHill(24,-40),...toHill(18,-26),1.57]
];

export function buildShrubberies(crown,terrain) {
  const rand=randomStream(187903),greens=[0x566b33,0x76843b,0x455f36,0x637d43,0x4b6632];
  for(const [x,z,u,v,h] of skirts) {
    const length=Math.hypot(u-x,v-z),angle=rand()*TAU;
    const green=greens[Math.floor(rand()*greens.length)],kind=71+Math.floor(rand()*5);
    for(let d=0;d<length;d+=1.4+rand()*1.3) {
      const t=d/length,offset=.91*Math.sin(7*t+angle)+rand()-.5;
      const a=x+t*(u-x)+offset*(z-v)/length,b=z+t*(v-z)+offset*(u-x)/length;
      const y=terrain(a,b),size=h*(.45+.27*rand()+.4*Math.sin(t*Math.PI));
      // Coppiced stems fan from one stool. Leave their forks in winter.
      const col=tint(green,.85+.28*rand());
      treeWind('hazel',y,size*1.28,()=>{
        for(let j=0;j<4;j++) {
          const turn=angle+j*2.4,dx=size*Math.cos(turn),dz=size*Math.sin(turn);
          const tip=[a+dx*.59,y+size*(.55+.28*rand()),b+dz*.59];
          const fork=[a+dx*.21,y+size*.31,b+dz*.21];
          surface(39);
          tri([a-.06,y-.19,b-.045],[a+.06,y-.19,b+.045],tip,0x574330);
          tri(fork,[fork[0]+dz*.054,fork[1],fork[2]-dx*.054],[tip[0]+dz*.22,tip[1]-.13,tip[2]-dx*.22],0x705540);
          surface(kind);
          crown(...tip,size*(.43+.23*rand()),size*.48,tint(col,.86+.26*rand()),5,rand);
        }
      });
      // Tufts of coarse grass emerge from the outer lip of the thicket.
      for(let i=0;i<5;i++) {
        const s=angle+2.4*i,r=size*(.92+rand()*.62);
        const p=a+r*Math.cos(s),q=b+r*Math.sin(s),base=terrain(p,q);
        sward(p,base,q,.29);
        grassWind(3,base);
        for(let j=0;j<5;j++) {
          const w=s+j*2.4,dx=Math.cos(w),dz=Math.sin(w),reach=.14+.23*rand();
          tri([p-.046*dz,base-.13,q+.046*dx],[p+.046*dz,base-.13,q-.046*dx],
            [p+reach*dx,base+.17+.28*rand(),q+reach*dz],tint(i%2?0x89914d:0xa89e56,.77+rand()*.34));
        }
      }
    }
  }
  surface(0);
}
