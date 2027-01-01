// Drawdown below each spill level, in metres. The columns are typical
// late-summer drawdown, runoff response and retention time (estate hours).
// The managed fishpond sheds surplus water much faster than the oxbow.
const basins=[
  [.72,.78,64], [.36,.52,28], [1.18,1.15,90], [.64,.83,48],
  [.48,.58,78], [.94,1.32,40], [.79,.98,30], [.96,.88,96]
];
const limits=[1.12,.54,1.72,1.04,.82,.90,.70,1.48];
// Seasonal groundwater and inflow, with a spring freshet and an August low.
// Interpolate between dates even when a season lasts one simulated day.
const normals=[[0,.51],[42,.58],[92,.045],[125,.16],[165,.46],
  [208,.94],[232,1],[274,.79],[310,.52],[345,.43],[365,.51]];
function normal(day) {
  const d=(day-1)%365;
  for(let j=1;j<normals.length;j++) {
    const [b,y]=normals[j];
    if(d<=b) {
      const [a,x]=normals[j-1];
      return x+(y-x)*(d-a)/(b-a);
    }
  }
}

const levels=new Float64Array(basins.length),balance=new Float64Array(basins.length);
let last,edits,loss=0,revision=0;
export const pondDrop=i=>levels[i];
export const pondRevision=()=>revision;
export const pondSnapshot=()=>({at:last,balance:Array.from(balance)});

export function updatePonds(clock,saved) {
  const w=clock.weather,minute=Math.floor(clock.minutes);
  const now=w.lunarDay*1440+minute;
  if(now===last && edits===clock.dateEdits && !saved) return;
  const reset=last===undefined || edits!==clock.dateEdits || !!saved;
  const resume=saved?.at===now && Array.isArray(saved.balance) && [7,basins.length].includes(saved.balance.length) &&
    saved.balance.every(v=>Number.isFinite(v) && v>=-.4 && v<=1.4);
  const hours=reset?0:Math.max(0,(now-last)/60);
  const season=normal(clock.day+(w.skippedDays??0)*minute/1440);
  const [cloud,rain]=w.sky;
  // Use the estate's cumulative loss of settled snow. A new snowfall
  // adds no liquid water, and paused or rewound time adds no runoff.
  const melted=hours && w.temp>0?Math.max(0,w.snowLoss-loss):0;
  const drying=Math.max(0,w.temp-4)*(.00008+.00012*(1-cloud))*(1-w.ice);
  let changed=false;
  for(let i=0;i<basins.length;i++) {
    const [range,response,h]=basins[i];
    if(reset) balance[i]=resume && i<saved.balance.length?saved.balance[i]:.055*w.wet*response;
    else if(hours) {
      const decay=Math.exp(-hours/h);
      const flow=response*(rain*.028+.24*melted/hours)-drying;
      balance[i]=Math.max(-.4,Math.min(1.4,balance[i]*decay+h*flow*(1-decay)));
    }
    // Two-centimetre steps bound redraws, including at fast time rates.
    const drop=Math.min(limits[i],Math.max(0,Math.round((range*season-balance[i])*50)/50));
    if(levels[i]!==drop) {levels[i]=drop;changed=true;}
  }
  if(changed) revision++;
  last=now;
  edits=clock.dateEdits;
  loss=w.snowLoss;
}

// Navigation workers have no clock. Mirror the exact stepped levels used
// for collision checks without advancing the seasonal water balance.
export function setRoutePonds(drops) {
  if(drops.length!==levels.length || !drops.every((d,i)=>Number.isFinite(d) && d>=0 && d<=limits[i]))
    throw new Error('Invalid route pond levels');
  levels.set(drops);
}
