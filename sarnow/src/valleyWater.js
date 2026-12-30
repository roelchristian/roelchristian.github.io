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
export const valleyChannels=reaches.map(([width,line])=>[line.map(([x,z])=>[x,z]),width]);
const segments=[];
for(const [width,line] of reaches) for(let i=1;i<line.length;i++) {
  const [x,z,y]=line[i-1],[a,b,h]=line[i];
  segments.push({x,z,y,dx:a-x,dz:b-z,dy:h-y,r:width/2,len2:(a-x)**2+(b-z)**2,
    l:Math.min(a,x)-110,rgt:Math.max(a,x)+110,lo:Math.min(z,b)-110,hi:Math.max(z,b)+110});
}
export function watercourse(x,z) {
  let best=Infinity,level;
  for(const s of segments) {
    if(x<s.l || x>s.rgt || z<s.lo || z>s.hi) continue;
    const u=x-s.x,v=z-s.z,t=Math.max(0,Math.min(1,(u*s.dx+v*s.dz)/s.len2));
    const d=Math.sqrt((u-t*s.dx)**2+(v-t*s.dz)**2)-s.r;
    if(d<best) { best=d; level=s.y+t*s.dy; }
  }
  return best<95?{edge:best,level}:null;
}
export function streamStrips() {
  for(const [width,stations] of reaches) {
    const line=stations[0][2]<stations.at(-1)[2]?[...stations].reverse():stations;
    const flow=ribbon();
    for(let i=0;i<line.length;i++) {
      const [x,z,y]=line[i],p=line[Math.max(0,i-1)],q=line[Math.min(line.length-1,i+1)];
      const a=Math.atan2(q[1]-p[1],q[0]-p[0]);
      const row=[-1,1].map(s=>[x-s*Math.sin(a)*(width/2+.85),y+.015,z+s*Math.cos(a)*(width/2+.85)]);
      flow(...row);
    }
  }
}
