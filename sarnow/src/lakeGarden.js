// Plates XXXVII, XXXIX and XLI. The open turf and the line of sight
// between the middle arch and the island are kept clear.
import {lantern} from './illumination.js';
import {house,toHill} from './grounds.js';
import {ring,box,tri,quad,tint,surface,TAU,randomStream} from './mesh.js';

const green=0x344f42,brass=0xba9858,bronze=0x38433b;
function citrus(u,v,y,trees,rnd) {
  const [x,z]=toHill(u,v);
  trees.push([x,z,.62]);
  const rim=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
  const rot=house.angle+rnd();
  for(let i=0;i<16;i++) {
    const a=rot+TAU*i/16,b=a+.381;
    quad(rim(a,.323,.057),rim(b,.323,.057),rim(b,.421,.647),rim(a,.421,.647),tint(green,.9+rnd()*.34));
  }
  ring(x,y+.04,z,.305,.599,.408,0x493829,16);
  for(const [h,w] of [[.052,.33],[.19,.36],[.522,.413],[.61,.432]])
    ring(x,y+h,z,w,.047,w+.005,0x928970,16);
  ring(x,y+.652,z,.40,.012,.40,0x4d3926);
  surface(93);
  ring(x,y+.66,z,.057,.64,.042,0x71563c,7);
  // Rounded crowns with leaves and a few last fruits below the canopy.
  const h=y+1.49+rnd()*.13,r=.566+rnd()*.13;
  for(let j=0;j<19;j++) {
    const a=j*2.4,d=Math.sqrt(j/19)*r*.79,k=.26+.11*rnd();
    const b=x+d*Math.sin(a),c=z+d*Math.cos(a),base=h+.30-.56*j/19;
    const col=tint(0x486432,1.14-j*.018+.15*rnd());
    ring(b,base-k*.93,c,.05,k,k,col,6);
    ring(b,base,c,k,k*.91,.056,tint(col,1.17),6);
    for(let i=0;i<5;i++) {
      const t=a+i*1.25,dx=Math.cos(t)*k,dz=Math.sin(t)*k;
      tri([b+dx*.83,base,c+dz*.83],[b+dx*1.34,base+.104,c+dz*1.34],
          [b+dx-dz*.26,base+.08,c+dz+dx*.26],tint(col,1.41));
    }
    if(j>9 && j%2) ring(b+k*Math.sin(a),base-.09,c+k*Math.cos(a),.043,.074,.031,0xd89028,6);
  }
  surface(0);
}

function lamp(x,z,y,trees) {
  trees.push([x,z,.4]);
  for(const [h,r,d,t] of [[-.13,.195,.26,.195],[.13,.172,.46,.11],[.59,.13,.093,.13],
    [.683,.087,2.02,.058],[2.70,.085,.11,.085],[2.81,.069,.23,.205],[3.04,.211,.052,.211],
    [3.58,.306,.059,.306],[3.64,.279,.207,.072],[3.85,.058,.117,.011]])
    ring(x,y+h,z,r,d,t,bronze,8);
  surface(2,lantern([x,y+3.336,z],.25));
  ring(x,y+3.09,z,.178,.493,.249,0xe7d8ac,6);
  surface(0);
  for(let i=0;i<6;i++) {
    const p=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
    const a=i*TAU/6;
    quad(p(a-.081,.19,3.086),p(a+.081,.19,3.086),p(a+.058,.265,3.59),p(a-.058,.265,3.59),bronze);
  }
  surface(18);
  for(const h of [.69,2.67]) ring(x,y+h,z,.094,.034,.094,brass,8);
  surface(0);
}

function border(u,v,terrain,rnd) {
  // The four narrow beds lie below the terrace coping.
  const [x,z]=toHill(u,v),base=terrain(x,z);
  box(x,base-.12,z,5.48,.174,1.27,0x64533b,house.angle);
  for(const side of [-1,1]) {
    const [a,b]=toHill(u,v+side*.64);
    box(a,base-.072,b,5.54,.208,.086,0xc4b08c,house.angle);
  }
  surface(3);
  for(let j=0;j<92;j++) {
    surface(3);
    const du=(rnd()-.5)*5.26,dv=(rnd()-.5)*1.01;
    const [a,b]=toHill(u+du,v+dv),h=base+.224+.246*rnd();
    const c=tint(0x536a34,.74+.41*rnd());
    ring(a,base+.03,b,.161,h-base,.101,c,6);
    for(let k=0;k<6;k++) {
      const t=k*2.4+j,dx=.235*Math.cos(t),dz=.235*Math.sin(t);
      tri([a,base+.1,b],[a+dx,h,b+dz],[a+dx*.64-dz*.44,h+.048,b+dz*.64+dx*.44],tint(c,1.23));
    }
    surface(92);
    const colour=[0xf3dda9,0xdc9d92,0xc27270,0xf4e5c9][j%4];
    for(let i=0;i<4;i++) {
      const t=i*1.571+j,dx=.085*Math.cos(t),dz=.085*Math.sin(t);
      tri([a,h,b],[a+dx-dz*.76,h+.079,b+dz+dx*.76],[a+dx+dz*.76,h+.049,b+dz-dx*.76],colour);
    }
  }
  surface(0);
}

function grassEdge() {
  const rim=(i,k,y)=>{
    const a=i*TAU/96,[x,z]=toHill((10.5+k)*Math.cos(a),-29.6+(7.5+k)*Math.sin(a));
    return [x,house.floor-.81+y,z];
  };
  for(let i=0;i<96;i++) {
    const j=i+.991;
    // Sunken edging, with a cut turf lip just above the carriage gravel.
    surface(16);
    quad(rim(i,.105,.033),rim(j,.105,.033),rim(j,-.055,.043),rim(i,-.055,.043),i%3?0xbba88a:0xc4b494);
    quad(rim(i,.105,.033),rim(i,.105,-.10),rim(j,.105,-.10),rim(j,.105,.033),0x978064);
    surface(0);
    quad(rim(i,-.055,.04),rim(j,-.055,.04),rim(j,-.33,-.012),rim(i,-.33,-.012),0x738245);
  }
}

export function lakeGarden(terrain,trees) {
  const rnd=randomStream(1887);
  for(const s of [-1,1]) {
    for(const [a,b] of [[6.3,11.2],[24.4,11.87],[5.8,12.98],[18.7,11.87]])
      citrus(s*a,b,house.floor-.12,trees,rnd);
    for(const a of [5.93,24.86]) citrus(s*a,-11.27,terrain(...toHill(s*a,-11.27)),trees,rnd);
    for(const a of [13.8,22]) border(s*a,16.97,terrain,rnd);
  }
  grassEdge();
  for(const u of [8,24]) lamp(...toHill(u,14.56),house.floor-.12,trees);
  for(const [x,z] of [[-40,13],[-40,78],[-69,106],[-102,113]])
    lamp(x,z,terrain(x,z),trees);
}
