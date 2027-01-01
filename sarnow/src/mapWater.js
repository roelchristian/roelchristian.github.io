import {burns,burnBridges,flowing} from './foothillWater.js';
import {districtRivers,districtBridges} from './districtPlan.js';
import {highBridge} from './villagePlan.js';
import {shore,lake,island} from './estate.js';
import {footBridge} from './erlenBrookPlan.js';
import {erlenWidth} from './erlenBridge.js';
import {channels,bridges} from './waterways.js';
import {millRace,raceWidth,millBypass} from './mill.js';
import {regionStream,halfChannel} from './regionPlan.js';
import {ponds,pondOutline} from './ponds.js';
import {pondDrop} from './pondClimate.js';

// Walk only the cells crossed by the lake margin. The edge points from
// dry ground to water. Interpolate the zero of the same signed distance
// that determines the bank in the landscape. The island is a separate ring.
export function shoreline() {
  const step=2;
  let z=450;
  while(z>200 && shore(0,z)<0) z-=step;
  const start=z;
  let x=0,u=0,v=step,a=shore(0,z),b=shore(0,z+step);
  const ring=[];
  do {
    const t=a/(a-b);
    ring.push([x+t*u,z+t*v]);
    // Inspect the opposite edge of the square on the left. Turn along
    // either side if the water ends or fills the far edge.
    const dx=-v,dz=u;
    const c=shore(x+dx,z+dz);
    if(c<0) {
      u=dx;v=dz;b=c;
    } else {
      const d=shore(x+u+dx,z+v+dz);
      if(d>=0) {
        x+=u+dx;z+=v+dz;u=-dx;v=-dz;a=d;
      } else {
        x+=dx;z+=dz;a=c;b=d;
      }
    }
    if(ring.length>5000) return lake;
  } while(x!==0 || z!==start || u!==0 || v!==step);
  return ring;
}

// Keep the mill race and bridge alignments fixed. Round short portions
// of stream bends, and generalise small bays on the valley sheet.
function path(points,reach,closed) {
  const line=new Path2D(),n=points.length;
  function towards(i,j) {
    const [x,z]=points[i],[a,b]=points[(j+n)%n];
    const t=Math.min(.5,reach/(Math.hypot(a-x,b-z)||1));
    return [-(z+t*(b-z)),x+t*(a-x)];
  }
  line.moveTo(...(closed?towards(0,-1):[-points[0][1],points[0][0]]));
  for(let i=closed?0:1;i<(closed?n:n-1);i++) {
    line.lineTo(...towards(i,i-1));
    line.quadraticCurveTo(-points[i][1],points[i][0],...towards(i,i+1));
  }
  if(closed) line.closePath();
  else line.lineTo(-points.at(-1)[1],points.at(-1)[0]);
  return line;
}
// Smoothing over a few metres keeps the rippled margin from flickering
// at riding scale. Use the full trace when inspecting a landing on foot.
let bank,streams,river,tributaries;
const sheets=[];
// The arms have unequal lengths. Bound the cached sheets once in estate
// coordinates, allowing for the ripples on the surveyed bank and its stroke.
const lakeX=lake.map(p=>p[0]), lakeZ=lake.map(p=>p[1]);
const xMin=Math.min(...lakeX)-6,xMax=Math.max(...lakeX)+6;
const zMin=Math.min(...lakeZ)-6,zMax=Math.max(...lakeZ)+6;
function lakeInFrame(x,z,scale,w,h) {
  const dx=(h/2+2)/scale,dz=(w/2+2)/scale;
  return x+dx>=xMin && x-dx<=xMax && z+dz>=zMin && z-dz<=zMax;
}
function sheet(detail) {
  const points=detail?(bank??=shoreline()):lake;
  const coast=detail===1?points.filter((_,i)=>i%3===0).map((_,i)=>{
    const n=points.length;
    return [0,1].map(k=>{
      let sum=0;
      for(let j=-4;j<=4;j++) sum+=points[(3*i+n+j)%n][k]*(5-Math.abs(j));
      return sum/25;
    });
  }):points;
  const rim=path(coast,detail===2?2:detail?4:6,true);
  const isle=path(island,detail===2?2:7,true);
  const surface=new Path2D(rim);
  surface.addPath(isle);
  // One cached ribbon per scale, clipped to the live shoreline. The
  // submerged channel remains dark between the two sediment shelves.
  const inlet=detail && path([[395,497],[438,512],[467,529],[488,554],[523,586]],8,false);
  return {rim,isle,surface,inlet};
}

// Trace each wet margin once, in map coordinates. Regional cross-sections
// run along x, whereas the estate widths are measured normal to the flow.
function channelPath([points,width,widths]) {
  const regional=points===regionStream;
  if(!widths && !regional) return {line:path(points,1,false),width};
  const line=new Path2D(),banks=new Path2D(),back=[];
  let ux=0,uz=0;
  for(let i=0;i<points.length;i++) {
    const [x,z]=points[i];
    let dx=0,dz=0;
    if(regional || z===-2340) dx=halfChannel(z);
    else {
      const [a,b]=points[i+1]??points[i],len=Math.hypot(a-x,b-z);
      const vx=len?(a-x)/len:ux,vz=len?(b-z)/len:uz;
      if(!i) {ux=vx;uz=vz;}
      // Bisect bends, limiting the mitre at very tight corners.
      const k=.5*widths[i]/Math.max(1.35,1+ux*vx+uz*vz);
      dx=-(uz+vz)*k;dz=(ux+vx)*k;
      ux=vx;uz=vz;
    }
    line.lineTo(-z,x);
    banks.lineTo(-z-dz,x+dx);
    back.push([-z+dz,x-dx]);
  }
  for(let i=back.length-1;i>=0;i--) banks.lineTo(...back[i]);
  banks.closePath();
  return {line,banks,width:0};
}

// Include the margin of the rotating minimap's backing image. Each basin
// is culled against its full spring extent.
function inFrame(p,{x,z,scale},w,h) {
  return Math.abs(p.x-x)<Math.max(100,p.a+5)+h/(2*scale) && Math.abs(p.z-z)<100+w/(2*scale);
}
export function pondsInFrame(frame) {
  return frame?.scale && (ponds.some(p=>inFrame(p,frame,frame.w,frame.h)) ||
    seasonalBounds.some(([a,b,u,v])=>frame.x+frame.h/(2*frame.scale)>=a&&frame.x-frame.h/(2*frame.scale)<=b&&
      frame.z+frame.w/(2*frame.scale)>=u&&frame.z-frame.w/(2*frame.scale)<=v));
}

// Share the two sheets' paths. Keep the high-water mark and at most one
// current contour per pond, rebuilding only when that pond changes.
const seasonalBounds=burns.slice(3).map(([line])=>{
  const x=line.map(p=>p[0]),z=line.map(p=>p[1]);
  return [Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)];
});
const margins=[];
function pondMargins(i) {
  const entry=margins[i]??={high:path(pondOutline(i,0),.6,true)};
  const drop=pondDrop(i);
  if(drop!==entry.drop) {
    const ring=drop?pondOutline(i,drop):null;
    entry.wet=!drop?entry.high:ring.length>=3?path(ring,.6,true):null;
    entry.drop=drop;
  }
  return entry;
}

export function drawWater(ctx,centre,palette,frozen,w,h) {
  const {water,lakeInk,shallows,ice,lawn}=palette;
  const {x,z,scale}=centre;
  const detail=scale>1.2?2:scale>=.15?1:0;
  streams??=[...channels,...districtRivers,[millRace,4,millRace.map((_,i)=>raceWidth(i))],[millBypass,1.4]].map(channelPath);
  const visible=streams.slice();
  if(z-w/(2*scale)<-2240)visible.push(river??=channelPath([regionStream]));
  tributaries??=burns.map(channelPath);
  if(scale>.048)for(let i=0;i<burns.length;i++){
    if(i<3 || (scale>.13&&flowing(i)))visible.push(tributaries[i]);
  }
  const nearLake=lakeInFrame(x,z,scale,w,h);
  ctx.save();
  ctx.scale(scale,scale);
  ctx.translate(z,-x);
  const stroke=(path,colour,pixels)=>{
    ctx.strokeStyle=colour;ctx.lineWidth=pixels/scale;ctx.stroke(path);
  };
  const edge=Math.min(1.6,.85+.55*scale, .38+6*scale);
  const thin=Math.min(1.05,.45+7*scale);
  // A broken earth-coloured line records the flood limit at close range.
  // A dry hollow must never show as open water or ice on the valley sheet.
  for(let i=0;i<ponds.length;i++) {
    if(!inFrame(ponds[i],centre,w,h)) continue;
    const {high,drop}=pondMargins(i);
    if(detail && drop>ponds[i].depth*.2) {
      ctx.save();
      ctx.fillStyle=palette.stone;
      ctx.globalAlpha=.32;
      ctx.fill(high);
      ctx.globalAlpha=.75;
      ctx.setLineDash([3/scale,3/scale]);
      stroke(high,palette.ink,.8);
      ctx.restore();
    }
  }
  if(scale>.26){
    const dx=(h/2+2)/scale,dz=(w/2+2)/scale;
    let dashed=false;
    for(let i=3;i<burns.length;i++){
      const [a,b,u,v]=seasonalBounds[i-3];
      if(x+dx<a || x-dx>b || z+dz<u || z-dz>v || flowing(i))continue;
      if(!dashed){
        ctx.save();
        ctx.globalAlpha=.62;
        ctx.setLineDash([3/scale,3/scale]);
        dashed=true;
      }
      stroke(tributaries[i].line,palette.stone,.94);
    }
    if(dashed)ctx.restore();
  }
  // Paint all banks first, then the connected water. No seams across
  // tributaries or at the three mouths of the lake.
  for(const {line,banks,width} of visible) {
    if(banks) stroke(banks,lakeInk,edge);
    stroke(line,lakeInk,Math.max(thin,width*scale)+edge);
  }
  const fillChannels=()=>{
    ctx.fillStyle=water;
    for(const {line,banks,width} of visible) {
      if(banks) ctx.fill(banks);
      // Keep even the narrowest brook legible at the overview scale.
      stroke(line,water,Math.max(thin,width*scale));
    }
  };
  // A frozen lake covers the submerged ends of the channels.
  if(frozen) fillChannels();
  for(let i=0;i<ponds.length;i++) {
    if(!inFrame(ponds[i],centre,w,h)) continue;
    const {wet}=margins[i];
    if(wet) {
      ctx.fillStyle=frozen?ice:water;
      ctx.fill(wet);
      stroke(wet,lakeInk,edge);
    }
  }
  if(nearLake) {
    const {rim,isle,surface,inlet}=sheets[detail]??=sheet(detail);
    ctx.fillStyle=frozen?ice:water;ctx.fill(rim);
    ctx.fillStyle=lawn;ctx.fill(isle);
    if(detail && !frozen) {
      ctx.save();
      ctx.clip(surface,'evenodd');
      if(x+h/(2*scale)>360 && z+w/(2*scale)>440 && z-w/(2*scale)<600) {
        ctx.globalAlpha=.32;
        stroke(inlet,shallows,83*scale);
        ctx.globalAlpha=.85;
        stroke(inlet,water,16*scale);
      }
      const band=Math.min(13,2+9*scale);
      ctx.globalAlpha=.27;
      stroke(surface,shallows,band*2);
      ctx.globalAlpha=.58;
      stroke(surface,shallows,band);
      ctx.restore();
    }
    stroke(surface,lakeInk,edge);
  }
  if(!frozen) fillChannels();
  ctx.restore();
}

// Two rails along a light deck keep the road continuous over the water.
const crossings=[...bridges,...burnBridges.map(b=>[...b.slice(0,6),b[6]??10]),footBridge,[-442.73,232.58,0,1,4.4],[-475.5,131.45,0,1,2.3,0,7.05],
  ...districtBridges.filter(b=>!b.rail).map(({x,z,dx,dz,width,length})=>[x,z,dx,dz,width,0,length/2])];
export function drawBridges(ctx,centre,palette,w,h) {
  const {scale}=centre;
  if(scale<.15) return; // Decks under three pixels would obscure the stream.
  ctx.save();
  ctx.lineCap='butt';
  for(const crossing of crossings) {
    const [x,z,u,v,width,,halfSpan=9]=crossing;
    const a=(centre.z-z)*scale,b=(x-centre.x)*scale;
    const half=(x===-442.73?4.5:halfSpan)*scale;
    const extent=crossing===bridges[0]?24*scale:half;
    if(Math.abs(a)>w/2+extent+5 || Math.abs(b)>h/2+extent+5) continue;
    const r=Math.max(1.45,width*scale/2),length=Math.max(2.1,half);
    ctx.save();
    ctx.translate(a,b);
    ctx.rotate(Math.atan2(u,-v));
    // Earthwork batters flank the masonry throat on the dam road.
    if(crossing===bridges[0] && scale>=.35) {
      ctx.fillStyle=palette.hedge;
      for(const side of [-1,1]) {
        const start=side<0?-24:9;
        ctx.fillRect(start*scale,-7*scale,15*scale,14*scale);
        ctx.fillStyle=palette.deck;
        ctx.fillRect(start*scale,-r,15*scale,r*2);
        ctx.fillStyle=palette.hedge;
      }
    }
    ctx.fillStyle=palette.deck;
    ctx.fillRect(-length,-r,2*length,2*r);
    ctx.strokeStyle=palette.bridge;
    ctx.lineWidth=Math.min(2,.9+.21*scale);
    ctx.beginPath();
    const extended=crossing===highBridge && scale>=.65;
    const flare=extended?5.36*scale:Math.min(2.6,length*.21);
    for(const sign of [-1,1]) {
      if(crossing===bridges[1] && scale>1) {
        ctx.moveTo(-length,sign*r);
        for(const s of [-2.15,-.95,.95,2.15])ctx.lineTo(s*scale,sign*erlenWidth(s)*scale);
        ctx.lineTo(length,sign*r);
        ctx.fill();
        continue;
      }
      if(extended) {
        const lip=sign*(r+.56*scale);
        ctx.moveTo(-length-flare,lip);
        ctx.quadraticCurveTo(-length-1.9*scale,lip,-length,sign*r);
        ctx.lineTo(length,sign*r);
        ctx.quadraticCurveTo(length+1.9*scale,lip,length+flare,lip);
        continue;
      }
      ctx.moveTo(-length-flare,sign*(r+flare*.65));
      ctx.lineTo(-length,sign*r);
      ctx.lineTo(length,sign*r);
      ctx.lineTo(length+flare,sign*(r+flare*.65));
    }
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
