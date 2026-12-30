// Plate IV marks ten positions on the north slope. The intervening family
// rows are an interpretation. +X is south, the feet lie towards the east.
import {village,churchSite,funeralLot,funeralPath} from './villagePlan.js';
import {randomStream} from './mesh.js';

export const gate=[-814,-76.65],calvary=[-839.9,-74];
const line=[[-814,-78.3],[-814.8,-105],[-818,-115],[-839,-117.5],
  [-843,-95],[-842,-55],[-839,-43],[-817,-44],[-814,-75]];
export const rails=line.slice(1).map((p,i)=>[...line[i],...p]);
export const crossing=[[-827.35,-46],[-827,-74.8],[-827.47,-112]];
export const boundaryTrees=[[-814.7,-82.7,11],[-815,-60,13],[-820,-44.9,10],
  [-838,-44.8,15],[-841,-68.4,12],[-841.5,-86,14],[-838.7,-115.3,11],
  [-817.8,-110,10],[-826.7,-115.2,13],[-839.2,-80.8,9]];
export const graves=[];
const rand=randomStream(189504);
function plot(x,z,kind,source,small=false) {
  const length=small?1.05+rand()*.37:1.82+rand()*.32;
  const width=small?.55+rand()*.12:.74+rand()*.22;
  graves.push({x,z,kind,source,length,width,seed:Math.floor(rand()*1e8)});
}
for(const [u,v,kind] of [[436,248,'stone'],[459,235,'timber'],[505,253,'iron'],[431,284,'stone'],
  [451,268,'stone'],[478,281,'iron'],[516,282,'stone'],[528,281,'iron'],[557,264,'timber'],[585,237,'stone']])
  plot(...village(u*.8,v*.8),kind,'atlas');

// Leave a passage down the middle, a transverse walk, gaps between
// households and some undisturbed turf along the irregular boundary.
for(const [start,n] of [[-47,8],[-79.6,11]]) for(let j=0;j<n;j++) {
  const z0=start-3.12*j+rand()*.54, offset=rand()*.7;
  for(let i=0;i<14;i++) {
    const x=-816.65-i*1.45-(i>=7?2.05:0)-offset+rand()*.29;
    const z=z0+(rand()-.5)*.48-.028*(x+827);
    if(rand()<.12 || (z< -105 && x> -819) || (z< -99 && x< -836) ||
       (z> -53 && x> -819) || (x< -836 && z> -51)) continue;
    if(graves.some(g=>Math.abs(g.x-x)<1.27 && Math.abs(g.z-z)<2.62)) continue;
    const k=rand(),small=rand()<.125;
    plot(x,z,k<.12?'turf':k<.68?'timber':k<.8?'stone':k<.91?'iron':'tablet','row',small);
  }
}

// Shorter rows follow the bend of the main walk. Keep the two sides
// staggered and the view from the gate to the cross open.
for(const [x,z,kind,small] of [
  [-817.2,-71.9,'stone'],[-820.35,-71.93,'tablet'],[-822.02,-71.83,'iron'],
  [-824.14,-71.88,'timber',true],[-825.67,-71.62,'timber',true],
  [-829.43,-71.54,'iron',true],[-831.12,-71.29,'timber',true],[-833.8,-71.17,'stone',true],
  [-819.99,-78.03,'iron'],[-829.3,-77.13,'timber'],[-830.76,-77.06,'stone'],
  [-833.57,-76.89,'timber'],[-837.34,-76.4,'tablet']
]) plot(x,z,kind,'walk',small);

// Plate V leaves both church approaches open. A few worn monuments
// survive against the edges of the old enclosures.
for(const [u,v,kind] of [[404,384,'old'],[417,385,'slab'],[430,384,'old'],[552,553,'slab'],
  [565,553,'old'],[578,553,'old'],[637,469,'slab'],[637,480,'old'],
  [664,635,'old'],[677,635,'slab'],[690,635,'old'],[829,678,'old'],[828,688,'slab']])
  plot(...churchSite([u,v]),kind,'churchyard');

// Finish the short rows beside the north rail and in the eastern corner.
// Keep the original random sequence, ten surveyed markers and plot count.
// The mounds extend east (towards -z) from their headstones.
const [cx,cz,w,d]=funeralLot;
const outerRows=[
  [-839.52,-51.8,6],[-837.92,-47.8,1],[-840.34,-78.1,2],
  [-839.98,-87.8,6],[-838.43,-101.2,4],[-836.82,-101.4,3],
  [-834.5,-113.3,1],[-832.9,-113.3,1],[-831.3,-113.4,1],
  [-829.73,-113.15,1]
];
const ends=outerRows.flatMap(([x,z,n])=>Array.from({length:n},(_,i)=>[x+.11*Math.sin(i+z),z-3.04*i]));
for(const g of graves) {
  if(g.source!=='row' && g.source!=='walk') continue;
  const across=Math.abs(g.x-cx)-g.width/2,foot=g.z-g.length+.18;
  const inPlot=across<w/2+.76 && g.z>cz-d/2-.85 && foot<cz+d/2+.8;
  const inWalk=across<1.16 && g.z>cz && foot<funeralPath[0][1];
  if((inPlot || inWalk) && ends.length) [g.x,g.z]=ends.shift();
}
