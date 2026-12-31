// Interpret the gazetteer's stream-side settlement between the fixed
// Sambor road stations. Axes are south and west. The four coach halts
// are through points, never offsets from the road or cottage doorways.
export const medRoads=[];
function lane(width,...points){
  const line=[];
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],c=points[i-2]||a,d=points[i+1]||b;
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/14);
    for(let j=0;j<n;j++){
      const t=j/n,s=t*t*(3-2*t);
      line.push(a.map((v,k)=>v+(b[k]-v)*s+t*(1-t)*((1-t)*(b[k]-c[k])-t*(d[k]-v))*.5));
    }
  }
  line.push(points.at(-1));
  medRoads.push([line,width]);
}
const upper=[-1770,-476],lower=[-1576,-1740],common=[-1486,-286],reeve=[-1535,-542];
const west=[-1750,-780],fork=[-1735,-316],bend=[-1756,-573];
// Intersect the forest extension exactly, without changing its bearing.
export const forestJoin=[-1620,-1258];
lane(4.6,west,[-1764,-673],bend,upper,[-1754,-395],fork,[-1686,-233],[-1663,-148]);
lane(4.7,forestJoin,[-1629,-1360],[-1605,-1500],[-1593,-1618],lower,[-1585,-1870],[-1612,-2000],[-1619,-2120]);
lane(3.8,fork,[-1650,-326],[-1572,-308],common,[-1407,-252]);
lane(3.9,bend,[-1681,-592],[-1606,-579],reeve,[-1454,-546],[-1388,-579]);
export const medStops=[upper,lower,common,reeve];
export const medNames=['Górny Koniec','Dolny Koniec','Łan Gromadzki','Łan Sołtyski'];
export const medPins=medStops.map(([x,z],i)=>({x,z,label:medNames[i],slug:['gorny-koniec','dolny-koniec','lan-gromadzki','lan-soltyski'][i],aliases:'Niedźwiedza Medweża '+['Горішній кінець','Долішній кінець','Лан Громадський','Лан Солтинський Sołtysów'][i],yaw:i===0?Math.PI:0,pitch:.04}));
