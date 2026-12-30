import {leafQuad,randomStream,TAU} from './mesh.js';

// Fixed in the branch frame so that a rider can pass under and behind
// a crown. A positive tilt leans the top away from the horizontal axis.
export function spray(x,y,z,width,height,colour,azimuth,tilt=0,kind=0,threshold=94) {
  // Kind 4 still marks spring blossom independently of the leaf shape.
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
export const tileSize=384,sheetSize=tileSize*4;
export function prepareLeaves() {
  if(typeof OffscreenCanvas==='undefined' || typeof Worker==='undefined') return null;
  const url=new URL('./canopyWorker.js',import.meta.url);
  url.search=new URL(import.meta.url).search;
  let worker;
  try {worker=new Worker(url,{type:'module'});} catch {return null;}
  return new Promise(resolve=>{
    const finish=data=>{
      clearTimeout(timer);
      worker.terminate();
      resolve(data);
    };
    const timer=setTimeout(()=>finish(null),8000);
    worker.onmessage=event=>finish(event.data);
    worker.onerror=event=>{event.preventDefault();finish(null);};
  });
}
export function leafSheet(canvas=document.createElement('canvas')) {
  canvas.width=canvas.height=sheetSize;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const ink=Array.from({length:256},(_,i)=>'rgb('+i+',0,0)');
  let rand,ox,oy;
  const scale=.9*tileSize/512;
  const {sin,cos}=Math,jitter=()=>rand()-.5;
  function twig(x,y,a,b,w,value=66) {
    ctx.strokeStyle=ink[value];ctx.lineWidth=w;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke();
  }
  // The origin is the petiole, the positive x-axis the midrib. Reuse the
  // contours for every blade. Small fluctuations in angle suggest folds.
  const oval=new Path2D('M0 0 Q.31 -.64 1 0 Q.38 .63 0 0Z');
  const heart=new Path2D('M0 0 C-.17 -.47 .32 -.54 1 0 C.39 .43 -.13 .5 0 0Z');
  const lance=new Path2D('M0 0 Q.47 -.22 1 0 Q.43 .24 0 0Z');
  const lobed=new Path2D('M0 0 Q.04 -.23 .23 -.14 Q.21 -.37 .43 -.2 Q.48 -.49 .66 -.19 Q.91 -.32 .88 -.09 Q1.17 0 .89 .11 Q.84 .33 .68 .2 Q.5 .43 .42 .19 Q.21 .38 .23 .12 Q.09 .21 0 0Z');
  const leaflet=new Path2D('M0 0 Q.8 -.47 1 0 Q.81 .45 0 0Z');
  const round=new Path2D('M0 0 C.37 -.42 1.09 -.5 .91 0 C1.07 .48 .4 .47 0 0Z');
  const birch=new Path2D('M0 0 L.23 -.37 L.54 -.29 L1 0 L.53 .28 L.21 .35Z');
  const shapes=[oval,lance,lance,heart,lobed,oval,heart,leaflet,round,lance,oval,oval,oval,lance,birch,lance];
  function blade(shape,x,y,t,length,aspect,value,vein=false) {
    const u=cos(t)*scale*length,v=sin(t)*scale*length;
    ctx.setTransform(u,v,-v*aspect,u*aspect,ox+scale*x,oy+scale*y);
    ctx.fillStyle=ink[Math.min(255,Math.max(29,value|0))];
    ctx.fill(shape);
    if(vein) twig(0,0,.83,0,.045,Math.min(255,value+46|0));
    ctx.setTransform(scale,0,0,scale,ox,oy);
  }
  // The twigs subdivide into sunlit outer fans and shadowed inner leaves.
  // Leave slits of sky between the ends, even on dense summer crowns.
  function broad(id) {
    const palm=id===7,pinnate=id===10,small=id===14||id===5;
    const size=[18,0,0,25,23,16,21,23,20,0,19,19,17,0,15][id];
    const n=small?23:id===3?15:19,phase=rand()*TAU;
    for(let j=0;j<n;j++) {
      const t=j*2.4+phase,r=169*Math.sqrt((j+.6)/n)*(.85+.22*rand());
      const x=254+cos(t)*r,y=247+sin(t)*r;
      const e=240+(x-240)*.55+23*jitter(),f=190+(y-190)*.55+23*jitter();
      twig(248+26*cos(t),187+28*sin(t),e,f,2.9,95);twig(e,f,x,y,2.1,82);
      const value=84+y*.25+55*jitter();
      for(let k=0;k<8;k++) {
        const a=t+k*2.4,d=16+rand()*46,u=x+cos(a)*d,v=y+sin(a)*d;
        twig(x,y,u,v,1.65);
        const light=value+(v-y)*.35+46*jitter();
        const shoots=palm?4:pinnate?3:small?27:19;
        for(let m=0;m<shoots;m++) {
          const turn=a+m*2.4+.64*jitter(),reach=(small?36:31)*Math.sqrt(rand());
          const X=u+cos(turn)*reach,Y=v+sin(turn)*reach;
          const len=size*(.73+rand()*.6),tone=light+85*jitter();
          if(palm) {
            twig(u,v,X,Y,1.8);
            for(let i=-3;i<=3;i++)
              blade(leaflet,X,Y,turn+i*.51,len*(1.25-.17*Math.abs(i)),.88,tone+42*jitter(),true);
          } else if(pinnate) {
            const dx=cos(turn)*len,dy=sin(turn)*len;
            twig(X-dx,Y-dy,X+dx,Y+dy,1.6);
            for(let i=0;i<3;i++) for(const s of [-1,1])
              blade(oval,X+dx*(.59*i-.75),Y+dy*(.59*i-.75),turn+s*1.02,len,.74,tone+43*jitter());
            blade(oval,X+.73*dx,Y+.73*dy,turn,len,.77,tone+18,true);
          } else {
            blade(shapes[id],X,Y,turn+1.18*jitter(),len,(id===5?.71:.89)+.39*jitter(),tone,m%5===0);
          }
        }
      }
    }
  }
  // Orchard plates carry two additional masks. Rosettes and fruit occupy
  // separate channels, with the same wind, depth and mipmaps as the leaves.
  function orchard(pear) {
    ctx.save();
    ctx.globalCompositeOperation='source-atop';
    const spot=(x,y,r,w,colour)=>{
      ctx.fillStyle=colour;ctx.beginPath();ctx.ellipse(x,y,r,w,0,0,TAU);ctx.fill();
    };
    for(let j=0;j<68;j++) {
      const a=j*2.4,r=185*Math.sqrt(rand()),x=256+r*cos(a),y=246+r*sin(a);
      for(let k=0;k<3;k++) {
        const u=x+21*jitter(),v=y+22*jitter();
        const size=2.2+2.2*rand(),fold=.51+.48*rand();
        for(let m=0;m<5;m++) {
          const t=a+m*TAU/5;
          const light=Math.round(167+74*cos(t)+23*jitter());
          spot(u+size*cos(t),v+size*fold*sin(t),size*.87,size*fold,
            'rgb('+light+','+(164+Math.floor(rand()*91))+',0)');
        }
        spot(u,v,size*.34,size*.36,'rgb(182,73,0)');
      }
    }
    for(let j=0;j<12;j++) {
      const a=j*2.4,r=74+102*rand(),x=256+r*cos(a),y=221+r*sin(a);
      const size=4.6+rand()*2.7;
      if(pear) spot(x,y+size*.64,size*.48,size,'rgb(121,0,143)');
      spot(x,y,pear?size*.81:size,size*.92,'rgb(107,0,182)');
      spot(x-size*.15,y+size*.23,size*.62,size*.61,'rgb(163,0,243)');
      spot(x-size*.32,y+size*.47,size*.2,size*.19,'rgb(226,0,230)');
    }
    ctx.restore();
  }
  function conifer(spruce) {
    for(let j=0;j<14;j++) {
      const sign=j%2?1:-1,h=96+24*j+27*jitter(),w=sign*(211-54*j/14+42*jitter());
      const dip=(spruce?78:41)+29*rand();
      let x=256,y=h;
      for(let k=1;k<=23;k++) {
        const f=k/23,u=256+f*w,v=h-dip*sin(2.7*f)+31*f;
        twig(x,y,u,v,5-3*f);x=u;y=v;
        const t=(spruce?-1.04:(k%2?1:-1)*.87)+.81*jitter();
        const l=(1-.56*f)*(74+58*rand()),dx=sign*Math.min(242-f*Math.abs(w),l*cos(t)),dy=l*sin(t);
        twig(x,y,x+dx,y+dy,3,97);
        for(let m=0;m<18;m++) {
          const p=m/18;
          blade(lance,x+dx*p,y+dy*p,Math.atan2(dy,dx)+(m%2?1:-1)*(.56+.96*rand()),
            (13+rand()*14)*(1-.32*p),1.44,71+h*.21+p*52+96*jitter());
        }
      }
    }
  }
  function willow(upright) {
    for(let i=0;i<48;i++) {
      const x=57+rand()*398,y=405+rand()*54,drop=232+rand()*179;
      const bend=jitter()*85;
      let a=256+(x-256)*.51,b=407+54*jitter();
      for(let k=0;k<29;k++) {
        const f=k/28,u=x+bend*f*f+7*sin(i+f*5),v=y-drop*f;
        const U=upright?256+(u-256)*(.43+f*.69):u,V=upright?512-v:v;
        twig(a,upright?512-b:b,U,V,2.7-f*1.9);
        a=U;b=v;
        const sign=k%2?1:-1;
        blade(lance,U,V,(upright?1:-1)*1.57+sign*(.47+.64*rand()),21+rand()*19,1.35,111+.12*V+82*jitter()+35*cos(i));
      }
    }
  }
  function fern() {
    for(let i=0;i<13;i++) {
      const angle=i*2.4,reach=cos(angle)*(156+rand()*56),h=193+rand()*245;
      let a=248,b=40;
      for(let j=1;j<=22;j++) {
        const f=j/22,u=248+reach*f,v=40+h*(f+.23*sin(3*f));
        twig(a,b,u,v,5-3*f,142);
        const t=Math.atan2(v-b,u-a);
        for(const s of [-1,1])
          blade(lance,u,v,t+s*1.07,5+49*sin(3.14*f)**.65,1.14,102+77*f+65*jitter(),true);
        a=u;b=v;
      }
    }
  }
  for(let id=0;id<16;id++) {
    rand=randomStream(189508+id*157);
    ctx.save();ctx.translate((id&3)*tileSize,(id>>2)*tileSize);
    ctx.scale(tileSize/512,tileSize/512);
    ctx.beginPath();ctx.rect(7,7,498,498);ctx.clip();
    ox=((id&3)+.05)*tileSize;oy=((id>>2)+.05)*tileSize;
    ctx.setTransform(scale,0,0,scale,ox,oy);
    if(id===1||id===13) conifer(id===13);
    else if(id===2||id===9) willow(id===9);
    else if(id===15) fern();
    else broad(id);
    if(id===11||id===12)orchard(id===12);
    ctx.restore();
  }
  return ctx.getImageData(0,0,sheetSize,sheetSize).data;
}
