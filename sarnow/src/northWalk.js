// The court wicket falls between the first and second clipped limes.
// A short private stair takes up the bank behind the north wing.
import {quad,box,ring,tint,randomStream,surface} from './mesh.js';
import {palaceFloor,courtOval,pavilionEnd,pavilionWest,galleryEnd,gardenAxis} from './palaceThresholds.js';

export const northStair={x:-69.7,top:6.32,foot:11,width:1.8,steps:14};
export const northWicket={x:-56,z:-64.8,gap:3.2};
const {x,top,foot,width,steps}=northStair;
const gate=northWicket.z, half=width/2;
const courtX=-courtOval.rx*Math.sqrt(1-((gate-courtOval.z)/courtOval.rz)**2);
const going=(foot-top)/(steps-1),lower=20.72+.055,drop=(palaceFloor-lower)/steps;
// Follow the music pavilion around three sides before turning back
// into the small court. The north door remains under the gallery bridge.
const outside=-pavilionEnd-3, returnZ=-22.3, landing=4.8,court=-63.7;
const garden=-11-pavilionWest+2.5,inner=-galleryEnd+4;
export const northPaths=[
  [[[courtX,gate],[northWicket.x,gate],[court,gate],[court,returnZ],[outside,returnZ],
    [outside,garden],[-98.3,garden],[inner,garden],[inner,landing],[-gardenAxis,landing],[x,landing],[x,top],[x,foot],[x,12]],width],
  [[[-98.3,garden],[-98.3,24]],width],
  [[[court,returnZ],[-62.45,returnZ]],1.6],
  [[[x,landing],[-68,landing]],width],
  [[[-40.4,12],[-35,12]],1.6]
];

export function northWalkHeight(u,v) {
  // The upper cross-path is paved level with the landing above the cut.
  if(u>=x+half && u<=-68 && Math.abs(v-4.8)<=half) return palaceFloor;
  if(Math.abs(u-x)>half || v<3 || v>12) return;
  if(v<top) return palaceFloor;
  if(v>=foot) return lower-.055*(v-foot);
  return palaceFloor-drop*(1+Math.floor((v-top)/going));
}

// Set the bank just beneath the nosings, with level landings where the
// flags turn into the open terrace and at the foot of the stair.
export function northWalkTerrain(u,v,base) {
  const blend=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  // Fall from the north door to the level outer turn, then regain the
  // landing in two easy stages along the inner wall and across the court.
  if(u< -62 && u>outside-10 && v>returnZ-9 && v<garden+2.5) {
    const low=20.72,high=palaceFloor-.055;
    const east=low+(high-low)*blend((u-outside-2)/(court-1.3-outside-2));
    const across=blend((u-inner-.75)/(-gardenAxis-inner-1));
    const west=low+blend((u-inner+6)/4)*(1.32*blend((garden-1-v)/(garden-landing-2))+
      (high-low-1.32)*across*blend((12-v)/(12-landing-1)));
    const ramp=east+(west-east)*blend((v+14)/17);
    const weight=blend((u-outside+10)/8.5)*blend((-62-u)/1.7)*
      blend((v-returnZ+9)/7.5)*blend((garden+2.5-v)/1.45);
    base+=(ramp-base)*weight;
  }
  // Continue the same earthwork under the balustrade return. The former
  // half-metre blend back to terrace height left a ridge beside the stair.
  if(v< -1 || v>=24 || u<x-5 || u>=-61) return base;
  const fade=blend((u-x+5)/2.5)*blend((-64-u)/4)*blend((v+1)/4)*blend((24-v)/3);
  const cut=v<top?palaceFloor-.035-.185*blend(v-top+1):
    palaceFloor-.22-(palaceFloor-.22-20.72)*(v-top)/(foot-top);
  const grade=base+fade*((v>=foot?20.72:cut)-base);
  // The terrace plinth retains the bank. Keep the strip of lawn in
  // front of its stonework flush with the lower walk.
  const apron=blend((u+68.85)/.85)*blend((-61-u)/2)*blend((v-8.3)/1.65)*blend((13-v)/2);
  return grade+apron*(20.72-grade);
}

export function buildNorthWalk(terrain) {
  surface(16);
  const rand=randomStream(34152);
  // Two courses of warm-grey flags with fine staggered joints. The lawn
  // and carriage gravel remain visible right up to the edge of each walk.
  function band(a,b,c,d,along,height) {
    const n=Math.round((along?b-a:d-c)/.96);
    const pt=(s,t)=>{
      const u=a+(b-a)*(along?s:t),v=c+(d-c)*(along?t:s);
      return [u,height(u,v),v];
    };
    for(let j=0;j<2;j++) {
      const t=j/2+.0025,k=(j+1)/2-.0025;
      for(let i=0;i<n+j;i++) {
        const l=(Math.max(0,i-j*.5)+.004)/n,r=(Math.min(n,i+1-j*.5)-.004)/n;
        const A=pt(l,t),B=pt(r,t),C=pt(r,k),D=pt(l,k);
        quad(A,B,C,D,tint(0xd4c7af,.963+.062*rand()));
        const p=j?D:A,q=j?C:B;
        quad(p,q,[q[0],q[1]-.246,q[2]],[p[0],p[1]-.246,p[2]],0xaa9b84);
      }
    }
  }
  const level=(u,v)=>terrain(u,v)+.055;
  const upper=(u,v)=>v>=3?palaceFloor:level(u,v)+(palaceFloor-level(u,v))*(v+1)/4;
  band(court-half,courtX-2.37,gate-half,gate+half,true,level);
  band(court-half,court+half,gate+half,returnZ+half,false,level);
  band(outside-half,court-half,returnZ-half,returnZ+half,true,level);
  band(outside-half,outside+half,returnZ+half,garden-half,false,level);
  band(outside-half,inner+half,garden-half,garden+half,true,level);
  band(inner-half,inner+half,landing+half,garden-half,false,level);
  band(-98.3-half,-98.3+half,garden+half,23,false,level);
  band(inner-half,x-half,landing-half,landing+half,true,level);
  band(x-half,x+half,landing-half,top,false,upper);
  band(court+half,-62,-23.1,-21.5,true,(u,v)=>terrain(u,v)+.055*Math.min(1,(-62-u)/.7));
  band(x+half,-68,4.8-half,4.8+half,true,()=>palaceFloor);
  band(-39.4,-35,11.2,12.8,true,level);

  // Return the drip edge around both cheeks. The top flag itself
  // provides the first nosing, the lower promenade the final landing.
  for(let i=0;i<steps;i++) {
    const z=top+i*going,h=palaceFloor-i*drop;
    box(x,h-drop-.13,z-.053,width,.13+drop-.007,.108,0xb6a88e);
    box(x,h-.045,z,width+.014,.048,.052,0xe4d7c0);
    if(i<steps-1) {
      box(x,h-drop-.234,z+going/2,width,.222,going,0xaf9e83);
      for(const sign of [-1,1]) box(x+sign*width/4,h-drop-.062,z+going/2,half-.006,.062,going-.006,tint(0xd4c7af,.965+.06*rand()));
      for(const sign of [-1,1]) {
        const u=x+sign*(half+.09);
        box(u,h-.49,z+going/2,.18,.565,going,0xb7aa91);
        box(u,h+.063,z+going/2,.205,.052,going-.005,0xdcd0b9);
      }
    }
  }
  box(x,palaceFloor-.27,(landing-half+top)/2,width-.01,.258,top-landing+half,0xbcae96);
  // Slender ironwork set into the coping, clear of the full tread.
  surface(18);
  const iron=0x39453f;
  for(const side of [-1,1]) {
    const u=x+side*(half+.09);
    const post=i=>[top+going*(i+.5),palaceFloor-i*drop];
    for(let i=0;i<steps-1;i++) {
      const [v,h]=post(i),main=i%4===0;
      const r=main?.029:.014;
      ring(u,h+.102,v,r,.772,r,iron,6);
      if(main) {
        ring(u,h+.115,v,.059,.09,.039,iron,8);
        ring(u,h+.805,v,.039,.052,.049,iron,8);
        ring(u,h+.902,v,.046,.066,.008,0x526052,8);
      }
    }
    for(const [lift,w] of [[.876,.029],[.34,.013]]) {
      const point=(i,j)=>{
        const [v,h]=post(i),a=j*Math.PI/3;
        return [u+w*Math.cos(a),h+lift+w*Math.sin(a),v];
      };
      for(let j=0;j<6;j++) quad(point(-.12,j),point(12.12,j),point(12.12,j+1),point(-.12,j+1),j===1?0x59645b:iron);
    }
  }
  surface(0);
}
