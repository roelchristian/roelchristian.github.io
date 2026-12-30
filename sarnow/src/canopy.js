import {leafQuad,randomStream,TAU} from './mesh.js';

// Fixed in the branch frame so that a rider can pass under and behind
// a crown. A positive tilt leans the top away from the horizontal axis.
export function spray(x,y,z,width,height,colour,azimuth,tilt=0,kind=0,threshold=94) {
  // Kind 4 uses the broadleaf tile, with spring blossom on fruit trees.
  const u=Math.cos(azimuth),v=Math.sin(azimuth);
  const dx=width*.5*u,dz=width*.5*v;
  const rise=height*.5*Math.cos(tilt),lean=height*.5*Math.sin(tilt);
  const tx=-lean*v,tz=lean*u;
  leafQuad([x-dx-tx,y-rise,z-dz-tz],[x+dx-tx,y-rise,z+dz-tz],
    [x+dx+tx,y+rise,z+dz+tz],[x-dx+tx,y+rise,z-dz+tz],
    colour,kind,kind===1?69:threshold,Math.floor(x*31+z*13+y*7)&1);
}

// One deterministic sheet for the entire estate. Leaf values are local
// shading, the species and the calendar supply the colour at draw time.
// The first row in memory corresponds to the bottom edge of a spray.
export const sheetSize=1024;
export function leafSheet() {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=sheetSize;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const rand=randomStream(189508),jitter=()=>rand()-.5;
  const ink=Array.from({length:256},(_,i)=>'rgb('+i+',0,0)');
  function twig(x,y,a,b,w) {
    ctx.strokeStyle=ink[65];ctx.lineWidth=w;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();
  }
  function leaf(x,y,t,r,aspect,value) {
    ctx.fillStyle=ink[Math.min(255,Math.max(36,value|0))];
    ctx.beginPath();ctx.ellipse(x,y,r,r*aspect,t,0,TAU);ctx.fill();
  }
  function tuft(x,y,r,value,broad) {
    const phase=rand()*TAU;
    for(let k=0;k<26;k++) {
      const a=k*2.4+phase,d=r*Math.sqrt(rand());
      const u=x+Math.cos(a)*d,v=y+Math.sin(a)*d*.8;
      leaf(u,v,a+jitter(),(broad?9:6.7)*(.55+rand()),.36+.31*rand(),value+(v-y)*.84+86*jitter());
    }
  }
  function broadleaf(hazel) {
    const n=hazel?10:17;
    for(let j=0;j<n;j++) {
      const a=j*2.4,r=(hazel?158:180)*Math.sqrt((j+1)/n)*(.8+.23*rand());
      const x=256+r*Math.cos(a),y=249+r*Math.sin(a);
      twig(250,185,x,y,3);
      for(let k=0;k<7;k++) {
        const t=a+k*2.4,d=(hazel?58:48)*Math.sqrt(rand());
        const u=x+d*Math.cos(t),v=y+d*Math.sin(t);
        twig(x,y,u,v,1.45);
        tuft(u,v,hazel?43:35,78+v*.28+74*jitter(),hazel);
      }
    }
  }
  function fir() {
    for(let j=0;j<12;j++) {
      const sign=j%2?1:-1,h=121+25*j+26*jitter(),w=sign*(210-54*j/12+40*jitter());
      const dip=55+45*rand();
      for(let k=0;k<25;k++) {
        const f=k/24,x=256+f*w,y=h-dip*Math.sin(2.7*f)+33*f;
        twig(x,y,x+w/24,y-dip*.11*Math.cos(2.7*f)+1,4-3*f);
        const t=sign*(k%2?1:-1)*(.37+.96*rand()),l=(1-.55*f)*(54+60*rand());
        const dx=sign*Math.min(248-f*Math.abs(w),l*Math.cos(t)),dy=l*Math.sin(t);
        twig(x,y,x+dx,y+dy,2);
        for(let m=0;m<15;m++) {
          const u=m/15;
          leaf(x+dx*u+8*jitter(),y+dy*u+11*jitter(),sign*t+jitter()*2,8+rand()*6,.23,68+h*.23+u*43+83*jitter());
        }
      }
    }
  }
  function willow() {
    for(let i=0;i<45;i++) {
      const x=66+rand()*380,y=405+rand()*50,drop=210+rand()*192;
      const bend=jitter()*100;
      let a=256+(x-256)*.67,b=450;
      twig(256,389,a,b,2);
      for(let k=0;k<26;k++) {
        const f=k/25,u=x+bend*f*f+6*Math.sin(i+f*5),v=y-drop*f;
        twig(a,b,u,v,1.6);
        a=u;b=v;
        leaf(u+jitter()*17,v,(k%2?1:-1)*(1.07+rand()*.5),11+rand()*11,.18,139+69*jitter()+40*Math.cos(i));
      }
    }
  }
  for(let tile=0;tile<4;tile++) {
    ctx.save();ctx.translate((tile&1)*512,(tile>>1)*512);
    ctx.translate(256,256);ctx.scale(.91,.91);ctx.translate(-256,-256);
    if(tile===1) fir();
    else if(tile===2) willow();
    else broadleaf(tile===3);
    ctx.restore();
  }
  return ctx.getImageData(0,0,sheetSize,sheetSize).data;
}
