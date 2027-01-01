// Metres south and west of the palace. The outer forest worker uses the
// same short chords as the guide, without importing the estate or its mesh.
import {timberRoad} from './valleyPlan.js';
import {brookWalks} from './erlenBrookPlan.js';
import {sill} from './westBridge.js';
const nearest=(line,x,z)=>line.reduce((a,b)=>Math.hypot(a[0]-x,a[1]-z)<Math.hypot(b[0]-x,b[1]-z)?a:b);
function curve(...stations){
  const points=[stations[0]];
  const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  for(let i=1;i<stations.length;i++){
    const b=stations[i-1],c=stations[i],a=stations[i-2]||b,e=stations[i+1]||c;
    const n=Math.ceil(d(b,c)/5),v=d(b,c)/d(a,c),w=d(b,c)/d(b,e);
    for(let j=1;j<n;j++){
      const t=j/n,s=1-t;
      points.push(b.map((u,k)=>u+(c[k]-u)*t*t*(1+2*s)+t*s*(s*v*(c[k]-a[k])-t*w*(e[k]-b[k]))));
    }
    points.push(c);
  }
  return points;
}
// Shared survey stations on the meadow and wood branches of lakeCoach.
// Leave room for the chalet steps on the downhill side and the rear yard.
export const chaletHalt=[190,1577],laneFork=[-204,1316];
export const westCoach=curve([181.19008875739644,718.5370960400545],
  [259,745],[302,820],[290,916],[371,1030],[416,1170],[327,1290],
  [353,1402],[259,1515],chaletHalt,[111,1557],[42,1463],[-92,1402],
  laneFork,[-264,1241],[-250,1118],[-267,1046],[-240,961],[-188,863],[-227,768],
  [-225.13856,645.832768]);
export const westLane=curve(laneFork,[-200,1362],[-214,1413],[-244,1438],[-261,1418],[-274,1415],[-351,1396],nearest(timberRoad,-416,1384));
export const westRide=curve([-211.625,1020.275],[-135,1241],[-92,1402],[-167,1630],
  [-100,1810],[82,1920],[284,1850],[386,1609],[418,1378],[475,1100],[410,925],[366.75,771.125]);
const gate=[178,1545],fork=[48,1380],north=sill(-10),south=sill(10);
export const ravineApproach=curve([65,997],[35,1015],[-6,1001],[-29,956],[-72,925],[-89,905],sill(15),south);
export const westWalks=[
  [...ravineApproach,sill(5),sill(0),sill(-5),north],
  curve(north,sill(-13),[-130,900],[-139,894],[-153,860],nearest(brookWalks[0],-153,850)),
  curve(north,[-125,930],[-126,985],[-94,1033],[-29,1090],[36,1151],[72,1191],[109,1239]),
  curve([8,1240],[-15,1306],fork,[96,1448],[114,1499],gate,[266,1469],[242,1358],[226,1250]),
  curve(chaletHalt,[163,1659],[101,1715],[-52,1647],[-5,1544],[42,1463],fork),
  curve([80,671],[67,676],[61,681],[65,685],[80,685],[97,687],[110,695],[107,705],[80,708],[62,717],[68,725],[90.14010788744713,727.5630558390435]),
  curve([80,685],[80,690]),
  curve(gate,[178,1550]),
  curve([-274,1415],[-274,1424]),
  curve(gate,[190,1546],[194,1559],[194,1571],chaletHalt)
];
export const westRoads=[[westCoach,4.4],[westLane,3.8],[westRide,2.9],...westWalks.map((p,i)=>[p,[1.65,1.6,1.55,2.1,1.7,2.35,1.65,2,1.85,1.9][i]])];
const cells=new Map();
for(const [line,width] of westRoads)for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[a,b]=line[i],u=a-x,v=b-z,k=1/(u*u+v*v),r=width/2+1;
  const id=Math.floor(x/32)*256+Math.floor(z/32);
  if(!cells.has(id))cells.set(id,[]);
  cells.get(id).push({x,z,u,v,k,r});
}
export function westClear(x,z,radius=0){
  if(z<610||z>1990||x< -475||x>535)return false;
  const id=Math.floor(x/32)*256+Math.floor(z/32);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const list=cells.get(id+i*256+j);
    if(!list)continue;
    for(const p of list){
      const u=x-p.x,v=z-p.z,t=Math.max(0,Math.min(1,(u*p.u+v*p.v)*p.k));
      if((u-t*p.u)**2+(v-t*p.v)**2<(p.r+radius)**2)return true;
    }
  }
  return false;
}
