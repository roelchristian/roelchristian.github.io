import {roseAxis} from './roseWalk.js';
// Survey coordinates in metres south and west. Ornament recipes retain
// only a local frame, never the full ground mesh.
import {terrain,trees} from './estate.js';
import {lodges} from './grounds.js';
import {limeDrive} from './parkroads.js';
import {approachRoads} from './approach.js';
import {court,courtGrade,palaceFloor,westGoing,westSteps,westTop,riser} from './palaceThresholds.js';
import {gardenSurface} from './gardenYear.js';
import {box,quad,ring,tri,TAU,surface,tint,randomStream} from './mesh.js';
import {foldedLeaf,sward} from './botany.js';
import {register} from './exteriorDetail.js';

export const courtBays=[-5.56,5.56].map(x=>[x,court.z-.71]);
export const chapelBeds=[[roseAxis-3,152.78],[roseAxis+3,152.78]];
const oak=0x62402c,iron=0x313932,gilt=0xb39054,flags=0xcfbfa4;

// The two porters' doors already carry lanterns. The western lodge
// receives callers under its shuttered window, behind the open gate.
function lodge(){
  const [cx,cz,,d]=lodges[0],y=terrain(cx,cz),x=cx+3,z=cz-d/2;
  surface(24);
  box(x,y+.86,z-.338,1.33,.085,.475,oak);
  for(const sign of [-1,1]){
    const X=x+sign*.49;
    box(X,y+.48,z-.142,.069,.4,.104,iron);
    tri([X,y+.49,z-.19],[X,y+.867,z-.48],[X,y+.867,z-.19],iron);
  }
  trees.push([x,z-.336,.57,'fixture']);
  // A hand pull runs up through the casting to the little bell under
  // the cornice. Put the rope beside the door, clear of the approach.
  const u=cx-4.13,v=z-.233;
  surface(18);
  box(u,y+2.38,v,.047,.25,.36,iron);
  ring(u,y+2.17,v-.12,.149,.16,.068,0x927444,8,1,false);
  ring(u,y+2.33,v-.12,.068,.071,.027,gilt,8);
  ring(u,y+2.127,v-.12,.034,.05,.029,iron,6);
  ring(u,y+1.05,v-.09,.013,1.087,.011,0x8a7956,4,1,false);
  ring(u,y+.928,v-.09,.041,.13,.028,gilt,6);
  gardenSurface(24,'reading');
  box(x,y+.946,z-.338,.497,.051,.323,0x4d251e);
  for(const s of [-1,1]){
    const p=(a,b)=>[x+s*a,y+.998+a*.094,z-.344+b];
    quad(p(.003,-.151),p(.232,-.151),p(.232,.151),p(.003,.151),0xe6d5aa);
  }
  ring(x+.436,y+.949,z-.36,.064,.086,.061,0x264442,6);
  register([x,y+1,z-.3],1,()=>{
    gardenSurface(24,'reading');
    for(const s of [-1,1])for(let j=0;j<7;j++){
      const p=(a,b)=>[x+s*a,y+1.001+a*.094,z-.454+j*.031+b];
      const end=.135+.056*Math.sin(j+s)**2;
      quad(p(.025,0),p(end,0),p(end,.005),p(.025,.005),0x6e6752);
    }
    const q=[x+.436,y+1.025,z-.36],end=[x+.62,y+1.313,z-.40];
    tri(q,[x+.455,y+1.033,z-.36],end,0xbaa074);
    tri([x+.482,y+1.1,z-.371],[x+.503,y+1.237,z-.383],end,0xf1e3c5);
    surface(0);
  });
}

// A cut edge of turf and bursts of pale binding gravel. Omit the spur
// into the lane and the lodge steps, leaving the crossings flush.
function avenue(ground){
  const rand=randomStream(182304);
  for(const [line,start,end] of [[approachRoads[0][0],-580,-504],[limeDrive,-456,-422]]){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[X,Z]=line[i];
      if(x<start||X>end)continue;
      const len=Math.hypot(X-x,Z-z);
      if(!len)continue;
      const u=(X-x)/len,v=(Z-z)/len;
      for(const s of [-1,1]){
        const at=(t,r,h)=>{
          const a=x+u*t-v*r*s,b=z+v*t+u*r*s;
          return [a,ground(a,b)+h,b];
        };
        for(let j=0;j<len;j+=.92){
          const k=Math.min(len,j+.92);
          surface(35);
          quad(at(j,2.84,.007),at(k,2.84,.007),at(k,3.023,.028),at(j,3.023,.028),tint(0xc0ad8b,.94+.092*rand()));
          surface(36);
          quad(at(j,3.023,.028),at(k,3.023,.028),at(k,3.111,-.014),at(j,3.111,-.014),0x7f694b);
          sward(...at(j,3.175+rand()*.22,0),.056+rand()*.047);
        }
      }
    }
  }
}

function standard(x,z){
  const y=courtGrade+.036;
  surface(102);
  for(const [h,a,d,b,col] of [[-.062,.41,.091,.414,iron],[.029,.396,.71,.495,0x3c5549],
      [.219,.429,.045,.436,iron],[.664,.49,.069,.506,iron],[.734,.485,.015,.485,0x59432d],
      [.749,.058,1.03,.043,oak]]){
    ring(x,y+h,z,a,d,b,col,10,1,h===.734);
  }
  const rand=randomStream(1825+x*100);
  // A dark inner mass shows through the uneven tips of clipped bay.
  let prev;
  for(const [h,w] of [[1.44,.046],[1.58,.396],[1.98,.541],[2.35,.421],[2.51,.022]]){
    const row=Array.from({length:10},(_,i)=>{
      const a=i*TAU/10,r=w*(.94+.12*rand());
      return [x+r*Math.cos(a),y+h+.029*rand(),z+r*Math.sin(a)];
    });
    if(prev)for(let i=0;i<10;i++){
      const j=(i+1)%10;
      quad(prev[i],row[i],row[j],prev[j],tint(0x374d2d,.63+h*.15+rand()*.24));
    }
    prev=row;
  }
  register([x,y+1.28,z],1.56,()=>{
    surface(102);
    const r=randomStream(187802);
    for(let i=0;i<30;i++){
      const a=i*2.4,c=Math.cos(a),s=Math.sin(a),b=(i-14.5)/16,d=.501*Math.sqrt(1-b*b);
      foldedLeaf([x+d*c,y+1.98+.53*b,z+d*s],a,.13+.074*r(),.22,b*.8,tint(0x486137,.8+.32*r()));
      if(i>=10)continue;
      const l=i*TAU/10,m=Math.cos(l),n=Math.sin(l);
      const p=(h,t)=>[x+m*(.396+h*.139)-n*t,y+h,z+n*(.396+h*.139)+m*t];
      quad(p(.267,-.008),p(.661,-.008),p(.661,.008),p(.267,.008),0x233b34);
      quad(p(.674,-.014),p(.725,-.014),p(.725,.014),p(.674,.014),gilt);
    }
    surface(0);
  });
  trees.push([x,z,.82,true]);
}

function chapel(){
  const y=terrain(roseAxis,150);
  // Four courses fan from the existing lower step into the gravel.
  surface(16);
  for(let j=0;j<4;j++){
    const n=j%2?5:4,w=3.3/n;
    for(let i=0;i<n;i++){
      const u=roseAxis-1.65+w*i,v=148.603+.673*j;
      const p=(x,z)=>[u+x,y+.028-.004*j-z*.005,v+z];
      quad(p(.005,0),p(w-.005,0),p(w-.005,.664),p(.005,.664),tint(flags,.953+.046*Math.cos(i+j*4)));
    }
  }
  const rand=randomStream(184755);
  for(const [x,z] of chapelBeds){
    surface(36);
    const p=(i,h,r=1)=>[x+r*.68*Math.cos(i*TAU/14),y+h,z+r*.45*Math.sin(i*TAU/14)];
    for(let i=0;i<14;i++){
      tri([x,y+.061,z],p(i,.042),p(i+1,.042),0x57422f);
      surface(16);
      quad(p(i,.042),p(i,.056,1.12),p(i+1,.056,1.12),p(i+1,.042),flags);
      surface(36);
    }
    // Keep the court and its transept open. White spring bells give
    // way to taller stems of white lilies before the summer holidays.
    for(let i=0;i<9;i++){
      const a=2.4*i,r=.24+.57*rand(),u=x+.61*r*Math.cos(a),v=z+.4*r*Math.sin(a);
      const base=[u,y+.037,v],h=y+.42+.29*rand();
      surface(71);
      for(const d of [-1,1])foldedLeaf(base,a+d,.26,.24,.94,0x4a622d);
      gardenSurface(3,'earlyCrop');
      tri([u-.013,y+.04,v],[u+.013,y+.04,v],[u+.058,y+.33,v],0x628346);
      tri([u+.058,y+.33,v],[u+.109,y+.256,v],[u+.029,y+.267,v],0xf3f4dc);
      gardenSurface(3,'summer');
      tri([u-.008,y+.04,v],[u+.008,y+.04,v],[u,h,v],0x62764c);
      for(let k=0;k<5;k++){
        const t=TAU*k/5+a;
        const petal=d=>[u+.105*Math.cos(t+d),h+.046+.026*Math.cos(d*2),v+.105*Math.sin(t+d)];
        tri([u,h,v],petal(-.47),petal(.47),0xbfb379,0xf2efdf,0xfff9e8);
      }
    }
    trees.push([x,z,.93,'fixture']);
  }
}

// Short scores and repaired arrises only along the steps one can reach.
function perron(){
  register([0,palaceFloor-1.1,16.5],7.8,()=>{
    const rand=randomStream(181006);
    surface(16);
    for(let j=0;j<westSteps;j++){
      const y=palaceFloor-riser*(j+1)+.004,z=westTop+(j+1)*westGoing+.04;
      for(const side of [-1,1]){
        const u=side*(1+rand()*.54);
        quad([u-.49,y,z-.025],[u+.44,y,z-.026],[u+.33,y,z-.074],[u-.21,y,z-.083],0xe2d6bc);
      }
      for(let i=0;i<4;i++){
        const u=(i-1.5)*2.57+rand()*.35;
        tri([u-.19,y,z-.022],[u+.014,y,z-.036],[u+.14,y,z-.022],0xc6b596);
      }
    }
    surface(0);
  });
}

export function buildResidence(ground=terrain){
  avenue(ground);
  lodge();
  for(const [x,z] of courtBays)standard(x,z);
  chapel();
  perron();
  surface(0);
}
