import {ribbon} from './current.js';
// Plate II. Each station gives south, west and water level above the pond.
// The upper wood brook skirts the east of the farm enclosure.
const mouth=[-630.504854368932,-574.7864077669904,-11.65];
const reaches=[
  [7,[mouth,[-630,-661,-12.8],[-629,-840,-14],[-567,-1070,-15],[-412,-1470,-17],
    [-450,-1670,-19],[-447,-1960,-21],[-350,-2340,-23]]],
  [6,[[520,585,0],[609,700,3],[674,833,7],[923,1050,11],[1240,1590,18],
    [1620,1760,30],[1710,2080,40],[2050,2350,49]]],
  [3,[[609,700,3],[634,584,7],[691,552,11],[864,477,23],[1150,541,38],
    [1360,420,48],[1690,300,62]]],
  [3,[[-630,-661,-12.8],[-722,-659,-11],[-892,-643,-6],[-1057,-749,-2],
    [-1188,-850,1],[-1310,-885,4],[-1352,-885,5],[-1440,-870,8],[-1500,-810,10],[-1690,-758,14]]],
  [4,[[-137,845,0],[-105,937,8],[-66,1020,16]]]
];
// Full wetted widths in metres. Leave the surveyed stations in place,
// adding sections between them so a long straight can carry several bars.
export function sections(line,width,id) {
  const points=[],widths=[],depths=[],shifts=[];
  let distance=0;
  for(let i=1;i<line.length;i++) {
    const [x,z,y=0]=line[i-1],[a,b,h=0]=line[i],dx=a-x,dz=b-z,len=Math.hypot(dx,dz);
    const n=Math.ceil(len/(width<5?6:9));
    for(let j=i===1?0:1;j<=n;j++) {
      const t=j/n,s=distance+len*t,X=x+t*dx,Z=z+t*dz;
      const p=s/(width*1.24)+id*2.31,bar=Math.sin(p+.78*Math.sin(.42*p));
      const pool=.5+.34*bar+.16*Math.cos(.39*p+id);
      const feeder=id===4 || id===7;
      const taper=feeder?Math.min(1,s/(id===4?1570:205)):0;
      // The nearby Bar averages up to 2 m. Keep the upper brooks tight,
      // with local expansions on bars and a broader reach below junctions.
      const nominal=width===3?2.1:width*(1-.46*taper);
      // Preserve the masonry throat and stop logs on the mill pound.
      const mill=id===0 && Z>216?Math.min(1,Math.abs(X+332)/14,Math.abs(X+443)/17):1;
      const mix=id===3?Math.max(0,Math.min(1,(-Z-2240)/100)):0;
      // Below two metres the coarse woodland mesh can bridge a shallow riffle.
      const w=Math.max(2,nominal*(1+mill*(.135*Math.sin(.29*p+1)+.065*Math.sin(1.71*p)-.09*bar)));
      // Preserve the gravel ford just upstream of the park bridge.
      const ford=id===0?Math.max(0,1-Math.abs(Z+143)/15):0;
      const depth=nominal*(.064+.125*pool)*(1-.38*ford*ford);
      points.push([X,Z,y+(h-y)*t]);
      widths.push(w+(7-w)*mix);
      depths.push(depth+(.85-depth)*mix);
      shifts.push(.31*Math.sin(p*.51+id)*(1-mix));
    }
    distance+=len;
  }
  // Bias the deep thread towards the outside bend, leaving a shoal opposite.
  for(let i=1;i<points.length-1;i++) {
    const [a,b]=points[Math.max(0,i-2)],[x,z]=points[i],[u,v]=points[Math.min(points.length-1,i+2)];
    const turn=((x-a)*(v-z)-(z-b)*(u-x))/(Math.hypot(x-a,z-b)*Math.hypot(u-x,v-z));
    shifts[i]=Math.max(-.47,Math.min(.47,shifts[i]-turn*.84));
  }
  // A common section at each join between the park and the survey.
  const end=id<3?points.length-1:0;
  const join=[0,1,2,0,2,-1,-1,1][id];
  if(join>=0) {
    widths[end]=[6.5,4.2,5][join];
    depths[end]=[1.21,.55,.92][join];
    shifts[end]=0;
  }
  return [points,width,widths,depths,shifts];
}

// Bucket the short sections once. Queries outside the valley need no
// segment scans, even with the broad transition to the terraces.
export function channelIndex(lines) {
  const cells=new Map(),key=(i,j)=>i*65536+j;
  for(const [line,,w,d,k] of lines) for(let i=1;i<line.length;i++) {
    const [x,z,y]=line[i-1],[u,v,h]=line[i],dx=u-x,dz=v-z;
    const seg={x,z,y,dx,dz,dy:h-y,inv:1/(dx*dx+dz*dz),r:w[i-1]/2,dr:(w[i]-w[i-1])/2,
      depth:d[i-1],dd:d[i]-d[i-1],shift:k[i-1],dk:k[i]-k[i-1]};
    for(let a=Math.floor((Math.min(x,u)-101)/64);a<=Math.floor((Math.max(x,u)+101)/64);a++)
      for(let b=Math.floor((Math.min(z,v)-101)/64);b<=Math.floor((Math.max(z,v)+101)/64);b++) {
        const id=key(a,b);
        if(!cells.has(id)) cells.set(id,[]);
        cells.get(id).push(seg);
      }
  }
  return (x,z)=>{
    const list=cells.get(key(Math.floor(x/64),Math.floor(z/64)));
    if(!list) return null;
    let edge=95,hit,t,side;
    for(const s of list) {
      const u=x-s.x,v=z-s.z;
      if(Math.abs(u)>edge+15 || Math.abs(v)>edge+15) continue;
      const f=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)*s.inv));
      const e=Math.sqrt((u-f*s.dx)**2+(v-f*s.dz)**2)-(s.r+s.dr*f);
      if(e<edge) { edge=e;hit=s;t=f;side=s.dx*v-s.dz*u<0?-1:1; }
    }
    if(!hit) return null;
    const level=hit.y+hit.dy*t;
    const bias=side*(hit.shift+t*hit.dk);
    const rel=1+edge/(hit.r+t*hit.dr);
    // A rounded asymmetric section meets both banks at exactly zero.
    const bed=edge>=0?Math.min(.6,edge*(.29+bias*.24)):
      -(hit.depth+t*hit.dd)*(1-rel*rel)*(1+bias*rel*1.8);
    return {edge,level,bed};
  };
}
export const valleyChannels=reaches.map(([width,line],i)=>sections(line,width,i+3));
export const watercourse=channelIndex(valleyChannels);
export function streamStrips(inlets) {
  for(const [index,channel] of valleyChannels.entries()) {
    let [line,width,widths,depths]=channel;
    // Continue the two incoming brooks to the lake on the same clock.
    // The impounded mill reach keeps its own reflective water and weirs.
    const inlet=inlets?.[index===1?2:index===4?1:-1];
    if(inlet) {
      const [points,,w,d]=inlet;
      const lip=points.findIndex(([x,z])=>index===1?x>=358:z>=672);
      line=points.slice(lip,-1).concat(line);
      widths=w.slice(lip,-1).concat(widths);
      depths=d.slice(lip,-1).concat(depths);
    }
    const reverse=line[0][2]<line.at(-1)[2],step=reverse?-1:1;
    const flow=ribbon(false,width);
    for(let i=reverse?line.length-1:0;i>=0 && i<line.length;i+=step) {
      const [x,z,y]=line[i],p=line[i-step]||line[i],q=line[i+step]||line[i];
      const a=Math.atan2(q[1]-p[1],q[0]-p[0]),r=widths[i]/2+.85;
      if(z===-2340) {
        // The first regional row is transverse to z, not the river axis.
        const half=widths[i]/2*Math.hypot(1,97/380)+.8;
        flow([x-half,y+.018,z],[x+half,y+.018,z],depths[i],widths[i]);
        continue;
      }
      const h=y+(inlet && i===0?-.01:.015);
      flow([x+r*Math.sin(a),h,z-r*Math.cos(a)],[x-r*Math.sin(a),h,z+r*Math.cos(a)],depths[i],widths[i]);
    }
  }
}
