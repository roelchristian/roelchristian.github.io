// Transparent and opaque passes use identical sash pivots. The masonry
// and walks are supplied by glassRooms and the estate path survey.
import {frameGlass} from './workGardens.js';
import {gardenSurface} from './gardenYear.js';
import {box,quad,tri,ring,surface,tint,randomStream} from './mesh.js';
import {houses,walls,doors} from './glassPlan.js';
import {terrain} from './estate.js';
import {register} from './exteriorDetail.js';
const iron=0x27453f,sage=0x698478,bronze=0x797256,base=0xb0a38c;

function wall(x,y,z,angle) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(u,h,v)=>[x+v*c-u*s,y+h,z+v*s+u*c];
  const block=(u,h,v,w,l,d,col)=>box(...p(u,h,v),d,l,w,col,angle);
  function bar(a,b,r,v,col) {
    const dx=b[0]-a[0],dy=b[1]-a[1],k=r/(2*Math.hypot(dx,dy));
    const edge=([u,h],q)=>p(u+q*dy*k,h-q*dx*k,v);
    quad(edge(a,1),edge(b,1),edge(b,-1),edge(a,-1),col);
  }
  return {block,bar};
}

const vents=[-5.5,.5,6.5];
function sashPoint(at,u,t,h,open) {
  if(!open)return at(u,t,h);
  const run=.972-t;
  return at(u,t-.071*run,h+1.16*run);
}

export function productionGlass() {
  frameGlass();
  const rand=randomStream(189523);
  surface(22);
  for(const b of walls) {
    const {site:s,x,z,w,d}=b;
    if(s.h<2) {
      const y=terrain(s.x,s.z),low=.51;
      const count=Math.ceil(Math.max(w,d)),rows=Math.ceil(s.h-low);
      const p=(i,j)=>[x+(w>d?w*(i/count-.5):0),y+low+(s.h-low)*j/rows,z+(d>w?d*(i/count-.5):0)];
      for(let i=0;i<count;i++) for(let j=0;j<rows;j++)
        quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),tint(0x94b8b5,.94+.1*rand()));
    }
  }
  for(const s of houses) {
    if(s.h>=2)continue;
    const y=terrain(s.x,s.z);
    for(const side of [-1,1]) {
      const roof=(u,t)=>[s.x+side*3.6*(1-t),y+1.48+t*1.44,s.z+u];
      for(let i=-s.d/2;i<s.d/2;i+=.5){
        const hue=tint(0x98b7bb,.95+.09*rand());
        if(vents.some(a=>Math.abs(i+.25-a)<1)) {
          for(const [lo,hi] of [[0,.56],[.972,1]])
            quad(roof(i,lo),roof(i+.5,lo),roof(i+.5,hi),roof(i,hi),hue);
          const at=(u,t,h)=>{const p=roof(u,t);p[1]+=h;return p;};
          for(const open of [false,true]){
            gardenSurface(22,open?'frameOpen':'frameShut');
            const pane=(a,t)=>sashPoint(at,a,t,.015,open);
            quad(pane(i,.56),pane(i+.5,.56),pane(i+.5,.972),pane(i,.972),hue);
          }
          surface(22);
        } else quad(roof(i,0),roof(i+.5,0),roof(i+.5,1),roof(i,1),hue);
      }
      const z=s.z+side*s.d/2;
      {
        // Leave the centre clear for the head of the forcing-house door.
        for(const k of [-1,1]) {
          const a=s.x+k*.81;
          tri([s.x+k*3.5,y+1.46,z],[a,y+1.46,z],[a,y+2.58,z],0x90b4b8);
          tri([a,y+2.58,z],[s.x,y+2.58,z],[s.x,y+2.92,z],0x90b4b8);
        }
      }
    }
  }
  for(const b of doors) {
    const s=b.site;
    if(s.h>=2)continue;
    const y=terrain(s.x,s.z);
    const at=(a,v)=>[b.x+a,y+v,b.z];
    const a=b.opening/2;
    quad(at(-a,2.46),at(a,2.46),at(a,2.58),at(-a,2.58),0x91b4b3);
  }
}

function forcingHouse({x,z,w,d},y) {
  box(x,y+2.9,z,.27,.12,d+.14,sage);
  box(x,y+3.016,z,.148,.046,d+.22,0x64786d);
  for(const side of [-1,1]) {
    const Z=z+side*d/2;
    for(const sign of [-1,1]) {
      box(x+sign*.86,y+.12,Z,.109,2.403,.166,iron);
      box(x+sign*.86,y+.09,Z,.164,.365,.221,base);
    }
    box(x,y+2.548,Z,1.94,.044,.204,sage);
    register([x,y+3.1,Z],.27,()=>{
      surface(0);
      ring(x,y+3.036,Z,.082,.11,.052,iron,8);
      ring(x,y+3.146,Z,.052,.097,.007,bronze,8);
    });
  }
  for(const k of [-1,1]) {
    box(x+k*3.5,y+1.38,z,.22,.1,d+.1,iron);
    const at=(u,t,l=0)=>[x+k*(w/2+.1)*(1-t),y+1.48+t*1.44+l,z+u];
    for(let j=-d/2;j<=d/2;j++) {
      for(const v of [-.024,.025]) quad(at(j,0,v),at(j+.064,0,v),at(j+.064,1,v),at(j,1,v),sage);
      const X=x+k*3.5;
      // Between the principal posts only a thin glazing bar is needed.
      if((j+d/2)%5===0) box(X,y+.49,z+j,.09,.98,.062,sage);
      else for(const dx of [-.02,.02])
        quad([X+dx,y+.49,z+j-.028],[X+dx,y+1.47,z+j-.028],
          [X+dx,y+1.47,z+j+.028],[X+dx,y+.49,z+j+.028],sage);
    }
    const {bar,block}=wall(x,y,z+k*d/2,k*Math.PI/2);
    for(let i=-3;i<=3;i++) bar([i,i?.5:2.46],[i,2.92-.4*Math.abs(i)],.07,.04,sage);
    block(0,2.46,0,1.72,.13,.13,iron);
    for(const side of [-1,1]) {
      block(side*2.16,.439,.105,2.65,.11,.147,base);
      block(side*2.16,1.013,.055,2.64,.046,.093,iron);
    }
    // Zinc eaves trough with paired outlets and a narrow backing board.
    const X=x+k*(w/2+.145);
    box(X,y+1.364,z,.158,.036,d+.22,0x455754);
    box(X+k*.071,y+1.398,z,.019,.082,d+.22,0x64736c);
    for(const side of [-1,1]) {
      const Z=z+side*(d/2-.26);
      box(X,y+.065,Z,.094,1.32,.094,0x4e5e5b);
      register([X,y+.73,Z],.84,()=>{
        surface(0);
        ring(X,y+1.252,Z,.061,.117,.08,0x7f8c82,7);
        for(const h of [.38,1.06]) box(X,y+h,Z,.159,.034,.117,iron);
        box(X,y+.04,Z,.129,.065,.155,base);
      });
    }
    register([x+k*1.8,y+2.1,z],10.6,()=>{
      surface(0);
      // Lapped panes, putty lines and the iron purlin beneath the roof.
      for(const t of [.204,.408,.612,.816])
        quad(at(-d/2,t,.009),at(d/2,t,.009),at(d/2,t+.004,.009),at(-d/2,t+.004,.009),0x91a49a);
      box(...at(0,.501,-.084),.074,.089,d,iron);
      for(let i=-8;i<=8;i+=4) {
        const q=(t,h)=>at(i,t,h);
        quad(q(.018,-.065),q(.04,-.065),q(.489,-.109),q(.466,-.134),sage);
        // Knee brace from upright to rafter.
        quad(q(.021,-.51),q(.021,-.434),q(.224,-.028),q(.206,-.038),iron);
        box(...q(.496,-.055),.104,.112,.086,0x415f54);
      }
    });
    // The jointed vent stays follow the ridge and clear the central walk.
    box(...at(0,.762,-.189),.038,.036,d-.72,0x5c665a);
    for(const open of [false,true]){
      gardenSurface(0,open?'frameOpen':'frameShut');
      const pane=(u,t)=>sashPoint(at,u,t,.043,open);
      for(const u of vents) {
        for(const j of [-1,1]){
          const a=u+j*.928;
          quad(pane(a,.56),pane(a+.052,.56),pane(a+.052,.972),pane(a,.972),iron);
          const v=u+j*.664;
          quad(at(v,.764,-.19),at(v+.031,.764,-.19),pane(v+.031,.56),pane(v,.56),iron);
        }
        for(const t of [.56,.964]) quad(pane(u-.928,t),pane(u+.98,t),
          pane(u+.98,t+.019),pane(u-.928,t+.019),iron);
      }
    }
    // External woven shades cover only the sunny lower lights.
    if(k>0){
      gardenSurface(61,'summerShade');
      for(const u of [-8,-4,0,4,8]){
        for(let i=0;i<6;i++){
          const t=.01+i*.086;
          quad(at(u-1.9,t,.106),at(u+1.9,t,.106),at(u+1.9,t+.076,.106),at(u-1.9,t+.076,.106),
            i%2?0xb49a69:0xbda777);
        }
        for(const v of [-1.5,1.5]){
          quad(at(u+v,.01,.113),at(u+v+.029,.01,.113),at(u+v+.029,.53,.113),at(u+v,.53,.113),0x71583b);
        }
      }
    }
    surface(0);
  }
}

export function buildProduction(){
  surface(0);
  for(const s of houses) if(s.h<2) forcingHouse(s,terrain(s.x,s.z));
  surface(0);
}
