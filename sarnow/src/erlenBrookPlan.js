// Broaden the existing surveyed sections. Terrain, water, wading, reeds
// and the map must all see one watercourse through the ornamental pool.
export function widenBrook([line,,widths,depths,shifts]) {
  for(let i=0;i<line.length;i++) {
    const [x,z]=line[i];
    if(z<=681 || z>=723) continue;
    const t=(z-681)/42,lobe=Math.sin(t*Math.PI)**2;
    const cove=lobe*(.81+.19*Math.sin(t*12+1));
    line[i][0]=x-2.4*lobe;
    widths[i]+=14.6*cove;
    depths[i]+=.87*lobe;
    shifts[i]*=1-lobe;
  }
}

export const footBridge=[-125.66666666666667,766,1,0,1.92,0,5];
export const footGrade=s=>.85-.25*(s/5)**2;
export function footDeck(along,across) {
  if(along<4.78 && across>=.70 && across<1.15)return false;
  return along<=5 && across<.96?footGrade(along):null;
}

// Ease the woodland turns, preserving the surveyed ends and the straight
// run from sill to sill. The shorter path returns along the pool.
function curve(points) {
  let p=points;
  for(let k=0;k<2;k++) {
    const q=[p[0]];
    for(let i=1;i<p.length;i++) {
      const [a,b]=p[i-1],[x,z]=p[i];
      for(const f of [.25,.75])q.push([a+f*(x-a),b+f*(z-b)]);
    }
    q.push(p.at(-1));p=q;
  }
  return p;
}
const north=[-126.6992727272727,726.3907272727272];
const south=[-98.75527272727274,728.1547272727272];
// Keep to the lower shoulder, then circle the rise above the source.
const outer=curve([north,[-132,737],[-143,747],[-151,765],[-152,781],[-160,796],
  [-159,813],[-164,825],[-163,842],[-153,850],[-144,846],[-143,830],
  [-145,810],[-139,794],[-138,777],[-138,766],[-130.66666666666667,766]]);
const home=curve([[-120.66666666666667,766],[-115,766],[-112,771],
  [-116,778],[-118,787],[-110,796],[-102,789],[-96,769],[-100,752],[-108,744],south]);
const pool=curve([north,[-126,720],[-121,714],[-123,703],[-118,695],[-110,685],
  [-108,677],[-112,670],[-125,666],[-136,671],[-138,685],[-131,700],[-133,712],north]);
export const brookWalks=[[...outer,footBridge.slice(0,2),...home],pool];
