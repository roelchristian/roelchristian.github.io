import {sward,flowers} from './botany.js';
// Low colonies on the lower walk. The seats and the new oaks leave the
// gravel side open, with the ferns tucked into the shade behind the seats.
import {grassWind,flowerWind,sedgeWind} from './herbs.js';
import {terrain} from './estate.js';
import {tri,quad,tint,surface,randomStream,TAU} from './mesh.js';

const {sin,cos}=Math;

export function fern(x,y,z,rand) {
  const a=TAU*rand(),size=.52+.32*rand();
  sedgeWind(72+Math.floor(5*rand()),y);
  // The older fronds bow down, the new ones stand nearly upright.
  for(let i=0;i<6;i++) {
    const angle=a+i*2.4,u=cos(angle),v=sin(angle);
    const h=size*(.75+.33*rand()),spread=h*(1.1-i*.124);
    const point=(t,w=0)=>[x+spread*t*u-h*w*v,y+h*t*(1.69-(1.2-i*.107)*t),z+spread*t*v+h*w*u];
    const green=tint(0x547531,.82+.38*rand());
    const base=[x,y-.085,z];
    tri(base,point(.26,-.024),point(.26,.024),0x7c883e);
    for(let j=0;j<5;j++) {
      const t=.26+j*.13,b=.024-.004*j;
      quad(point(t,-b),point(t,b),point(t+.13,b-.004),point(t+.13,-b+.004),green);
      for(const s of [-1,1]) {
        const tip=point(t+.17,(.17-.022*j)*s);
        tip[1]+=(rand()-.6)*.088;
        tri(point(t),point(t+.12),tip,green,green,tint(green,1.35));
      }
    }
    tri(point(.91,-.02),point(.91,.02),point(1.06),green);
  }
}

export function flower(x,y,z,rand,bell) {
  const a=rand()*TAU,u=cos(a),v=sin(a);
  flowers(x,y,z,.78+.21*cos(x+z),bell?1:0);
  const height=(bell?.34:.43)+rand()*.23;
  const point=(r,w,h)=>[x+r*u-w*v,y+h,z+r*v+w*u];
  const tip=point(.094,0,height);
  flowerWind(73+Math.floor(4*rand()),y);
  tri(point(-.01,0,-.08),point(.01,0,-.08),tip,0x677a38);
  tri(point(0,-.01,-.08),point(0,.01,-.08),tip,0x526631);
  for(const s of [-1,1]) {
    const f=s===1?.4:.57,d=height*f;
    tri(point(.094*f,0,d-.08*(1-f)),point(.06,s*.049,d+.056),point(.11,s*.104,d+.08),0x5d7b32);
  }
  // Late leaf thresholds let the flowers open after the basal foliage
  // and fade before it on both the full and software renderers.
  flowerWind(78+(rand()<.48?1:0),y);
  if(bell) {
    // Pendant blue cups, each flaring to five points.
    const blue=tint(0x7874bd,.85+.38*rand());
    const rim=(t,r,h)=>point(.094+h*.66+r*cos(t)*.75,r*sin(t),height-h*.75+r*cos(t)*.66);
    for(let j=0;j<5;j++) {
      const t=j*TAU/5,b=(j+1)*TAU/5;
      const p=rim(t,.029,.046),q=rim(b,.029,.046);
      tri(tip,p,q,0x524e8e,blue,blue);
      tri(p,q,rim((t+b)*.5,.045,.067),blue,blue,0xaca6dc);
    }
  } else {
    // Flat oxeye heads, with an ochre disc and a slight nod.
    const ray=(t,r,h)=>point(.094+r*cos(t),r*sin(t),height+h-.26*r*cos(t));
    for(let j=0;j<8;j++) {
      const t=j*TAU/8,b=(j+1)*TAU/8;
      const p=ray(t,.016,.003),q=ray(b,.016,.003);
      tri(tip,p,q,0xd8a338);
      const r=.043+rand()*.012,h=rand()*.017-.008;
      quad(p,q,ray(b-.21,r,h),ray(t+.21,r,h+.003),0xf4edce);
    }
  }
}

export function buildParkFlora() {
  // Leave gaps of unmown grass between colonies. Each patch has its own
  // seed so changes to one bend do not move flowers further down the walk.
  colonies([
    [-283,106.3,1.15,1.55,.83,5,fern],[-282.2,113.2,1,1.36,.65,14,flower],
    [-288,101,1.25,3.6,.92,19,flower],
    [-300,54,1.65,2.45,.88,5,fern],[-299.4,60,1.61,2.24,.69,4,fern],
    [-299.5,63,1.59,2.55,.87,15,flower],[-294.8,32,1.91,3.12,.9,21,flower],
    [-259.5,-5.3,2.3,2.4,.86,14,flower],[-256,-8,2.3,2,.94,5,fern],
    [-252,-12.5,2.3,2.3,.71,4,fern],[-233,-46,2.21,3.8,1.1,21,flower],
    [-209.6,-88.6,1.79,1.92,.74,14,flower],[-211,-92,1.79,1.4,.65,4,fern],
    [-208,-98,1.7,2,.61,4,fern],[-200.4,-117,1.5,3.13,.92,17,flower],
    [-201.6,-94.5,1.73,2.2,.69,21,flower],[-202.9,-90.1,1.92,1.3,.73,9,flower],
    [-205.6,-80.2,1.95,2.6,.9,12,flower],
    // First glimpse from the lime drive, on either side of the junction.
    [-279.9,-191.7,2.38,2.1,.7,4,fern],[-272.2,-200.5,2.34,2.68,.83,24,flower],
    [-266.9,-194.4,.62,3.1,.74,20,flower]
  ]);
}

export function buildRoseMargins() {
  colonies([
    // Small drifts below the terrace return and against the outside
    // of the garden wall. Leave the sightline along both walks open.
    [63.5,8.63,.47,1.12,.54,3,fern],[63.7,8.97,.57,1.43,.49,15,flower],
    [63.34,13.26,1.47,1.97,.55,2,fern],[63.98,13,1.55,1.65,.52,11,flower],
    [55.3,26.46,0,2.39,.21,3,fern],[56,26.31,0,1.54,.22,10,flower],
    [65.3,26.32,0,2.46,.24,3,fern],[65.08,25.73,0,1.84,.45,13,flower],
    [65.75,15.6,1.3,1.62,.42,9,flower],
    [70.66,38.8,1.57,1.48,.29,2,fern],[70.68,45.13,1.57,1.37,.32,2,fern],
    [71.3,39.85,0,1.91,.5,11,flower],[70.9,44.1,0,1.8,.53,9,flower]
  ]);
}

function colonies(patches) {
  for(const [x,z,angle,length,width,n,plant] of patches) {
    const rand=randomStream(Math.round(x*9937+z*711)),u=cos(angle),v=sin(angle);
    const bell=rand()<.52;
    for(let i=0;i<n;i++) {
      const t=rand()*TAU,r=Math.sqrt(rand()),a=length*r*cos(t),b=width*r*sin(t);
      const X=x+u*a-v*b,Z=z+v*a+u*b;
      const y=terrain(X,Z);
      plant(X,y,Z,rand,bell);
      const green=tint(0x728237,.79+.36*rand());
      sward(X,y,Z,.22);
      grassWind(71,y);
      for(let j=0;j<8;j++) {
        const q=rand()*TAU,dx=cos(q),dz=sin(q),h=.11+.24*rand();
        tri([X-dz*.026,y-.08,Z+dx*.026],[X+dz*.026,y-.08,Z-dx*.026],
          [X+h*dx*.77,y+h,Z+h*dz*.77],green,green,tint(green,1.3));
      }
    }
  }
  surface(0);
}
