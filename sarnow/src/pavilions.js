// The Rozwadów station flat and the Tarnobrzeg railway housing drawings
// (G. Stojak, figs 2 and 8) suggest service dwellings. Ownership, stair
// access, subdivision and furniture here are reconstructions for 1895.
import {box,ring,surface} from './mesh.js';
import {X,Y,Z} from './stationPlan.js';

const oak=0x593d29,pine=0x966941,linen=0xece0c7,iron=0x323534,brass=0xb68e4c;
const sides=[-1,1];
function flat(s){
  const senior=s<0;
  const floor={key:senior?'west':'east',level:1,y:5.5,bounds:[s*19.1,0,10.18,12.32],
    blocks:[],view:[s*18.63,-.65,s*1.51],
    slug:senior?'stationmaster':'deputy-quarters',
    label:senior?'Stationmaster’s flat':'Deputy stationmaster’s flat',
    pl:senior?'Mieszkanie zawiadowcy':'Mieszkanie zastępcy zawiadowcy',
    de:senior?'Wohnung des Stationsvorstands':'Wohnung des Stellvertreters'};
  arrange(floor,s,false,false);
  return floor;
}
export const floors=sides.map(flat);
export function render(detail=false){
  floors.forEach((f,i)=>arrange(f,sides[i],true,detail));
}
function arrange(f,s,draw,detail){
  let trim=false;
  const senior=s<0, timber=senior?oak:pine,cloth=senior?0x3b5949:0x7d4434;
  const block=(x,z,w,d)=>{if(!draw)f.blocks.push([s*x,z,w,d])};
  const b=(x,y,z,w,h,d,c,m=25)=>{
    if(draw&&detail===trim){surface(m);box(X+s*x,Y+f.y+y,Z+z,w,h,d,c)}
  };
  const r=(x,y,z,a,h,t,c,m=16)=>{
    if(draw&&detail===trim){surface(m);ring(X+s*x,Y+f.y+y,Z+z,a,h,t,c,8)}
  };
  for(const t of sides)block(19.1,t*5.98,10.18,.36);
  block(14.34,0,.66,12.32);
  block(24,1.165,.38,9.27);
  block(24,-5.445,.38,.71);
  b(19.1,-.03,0,10.18,.03,12.32,senior?0x966d48:0xa88157);
  // Each door retains its timber casing and a plastered head.
  function partition(vertical,axis,lo,hi,doors=[]){
    function span(start,end,y,h,thick,c,m){
      const u=(start+end)/2,w=end-start;
      const [x,z,a,d]=vertical?[axis,u,thick,w]:[u,axis,w,thick];
      if(y===0&&m===30)block(x,z,a,d);
      b(x,y,z,a,h,d,c,m);
    }
    for(const [start,end] of [...doors,[hi,hi]]){
      if(start>lo){
        span(lo,start,0,4.01,.16,0xe1cda9,30);
        span(lo,start,0,.17,.195,timber,25);
        if(detail){trim=true;span(lo,start,2.93,.052,.196,linen,16);trim=false;}
      }
      if(end>start){
        span(start,end,2.36,1.65,.16,0xe1cda9,30);
        span(start-.07,end+.07,2.29,.12,.24,timber,25);
        for(const v of [start,end])span(v-.05,v+.05,0,2.30,.24,timber,25);
      }
      lo=end;
    }
  }
  partition(true,17.68,-5.8,5.8,[[-5.56,-4.52],[-3.49,-2.28],[-.72,.61]]);
  partition(true,19.58,-3.14,1.32,[[-1.30,.06]]);
  partition(false,-3.14,19.58,23.81);
  partition(false,-4.24,14.67,17.68);
  partition(false,-1.37,14.67,17.68);
  partition(false,1.32,14.67,23.81,[[15.95,17.17],[18.02,19.28]]);
  // Enclosed closet, entrance pegs, boot bench and runner.
  block(15.11,-5.02,.77,1.36);
  b(15.11,0,-5.02,.77,.5,1.36,pine);
  r(15.18,.5,-5.02,.186,.015,.18,iron);
  b(21.51,1.64,-3.25,2.12,.17,.09,timber);
  for(let i=0;i<5;i++)b(20.68+i*.41,1.71,-3.38,.054,.06,.205,brass,18);
  b(18.63,.002,-1.38,1.33,.014,5.22,cloth,5);
  function table(x,z,w,d,h=.765){
    block(x,z,w,d);
    b(x,h-.075,z,w,.075,d,timber);
    for(const a of sides)for(const t of sides)b(x+a*(w/2-.078),0,z+t*(d/2-.078),.079,h-.075,.079,timber);
  }
  function chair(x,z,t){
    table(x,z,.485,.47,.45);
    b(x,.45,z+t*.213,.463,.438,.066,timber);
    b(x,.45,z,.455,.05,.42,cloth,5);
  }
  table(21.54,-3.52,1.92,.46,.44);
  // Cooking range, brass kettle and a pine worktop with plate rack.
  block(15.18,-3.44,.92,1.28);
  b(15.18,0,-3.44,.92,.84,1.28,linen,16);
  b(15.18,.84,-3.44,.99,.071,1.34,iron,18);
  b(15.654,.32,-3.44,.063,.33,.61,iron,18);
  r(14.956,.91,-3.84,.106,3.1,.106,iron,18);
  r(15.24,.91,-3.33,.181,.22,.156,brass,18);
  r(15.24,1.13,-3.33,.158,.073,.062,brass,18);
  table(15.89,-1.796,2.24,.65,.89);
  b(15.89,1.59,-1.62,2.24,.081,.31,pine);
  for(let i=0;i<5;i++)r(15.18+i*.348,1.671,-1.64,.093,.153,.125,i===0?0x815440:linen);
  // Small writing room adjoining the children's chamber.
  table(15.36,-.23,1.01,1.86);
  chair(16.35,-.83,-1);
  b(15.43,.766,-.14,.41,.046,.5,linen,0);
  r(15.12,.766,.33,.064,.12,.055,iron,18);

  // Warm sitting room, with a tiled stove and long upholstered bench.
  const stoveX=20.24;
  block(stoveX,-2.44,.97,1.01);
  b(stoveX,0,-2.44,.97,.17,1.01,iron,18);
  b(stoveX,.17,-2.44,.85,2.04,.87,senior?0x54715e:0xc9bd8e,16);
  b(stoveX,2.21,-2.44,.99,.14,1.01,linen,16);
  b(stoveX,.36,-1.99,.43,.48,.058,iron,18);
  r(stoveX,2.35,-2.44,.119,1.66,.119,iron,18);

  block(21.84,.749,2.70,.78);
  b(21.84,0,.749,2.7,.34,.78,timber);
  b(21.84,.34,.749,2.64,.154,.74,cloth,5);
  b(21.84,.49,1.002,2.65,.556,.186,cloth,5);
  for(const t of sides)b(21.84+t*1.277,.49,.73,.114,.23,.717,timber);
  table(21.86,-.623,1.49,.73);
  chair(21.35,-1.62,-1);
  if(senior)chair(22.42,-1.62,-1);
  r(21.86,.765,-.623,.12,.14,.106,brass,18);
  r(21.86,.905,-.623,.07,.226,.037,linen,16);
  r(21.86,1.13,-.623,.181,.19,.102,0xdcb876,16);

  function bed(x,z,w,c){
    block(x,z,w,2.08);
    b(x,.18,z,w,.27,2.08,timber);
    b(x,.45,z,w-.06,.19,1.96,linen,5);
    b(x,.64,z-.24,w-.025,.12,1.47,c,5);
    b(x,.64,z+.713,w-.24,.178,.412,linen,5);
    for(const t of sides)b(x,.32,z+t*1.012,w,t>0?.74:.48,.073,timber);
    if(detail){
      trim=true;
      for(const t of sides)b(x,.76,z+.337+t*.048,w-.04,.01,.036,linen,5);
      trim=false;
    }
  }
  bed(15.37,4.54,.97,senior?0x586477:0x987250);
  if(senior)bed(16.95,4.54,.96,0x81574a);
  else table(16.99,4.71,.79,1.45,.54);
  bed(19.93,4.54,1.17,cloth);
  bed(21.23,4.54,1.17,cloth);
  // Washstand with ewer, basin and framed glass, double-door press.
  table(18.37,4.28,.75,1.41,.87);
  r(18.37,.87,4.24,.144,.183,.268,linen);
  r(18.37,.87,4.772,.119,.204,.089,linen);
  r(18.37,1.074,4.772,.085,.116,.096,linen);
  b(17.829,1.13,4.24,.103,.957,.735,timber);
  b(17.89,1.206,4.24,.025,.805,.604,0x89918c,56);
  block(22.367,1.884,2.029,.746);
  b(22.367,0,1.884,2.029,2.125,.746,timber);
  b(22.367,2.125,1.884,2.12,.116,.827,timber);
  for(const t of sides){
    b(22.367+t*.494,.18,2.272,.925,1.82,.063,senior?0x714d33:0xb2824f);
    b(22.367+t*.108,.97,2.331,.051,.135,.06,brass,18);
  }
  if(!detail)return;
  trim=true;
  for(let i=0;i<6;i++)b(15.35+i*.042,.813,-.14,.012,.003,.392,iron,0);
  for(let k=1;k<8;k++)b(stoveX,.17+k*.255,-2.44,.872,.018,.887,0x9c916c,16);
  for(let i=0;i<6;i++)b(20.8+i*.42,.748,.898,.044,.044,.027,brass,18);
  // Stationery drawer, leather volumes and two framed landscapes.
  b(15.32,.51,-.23,.918,.18,1.71,timber);
  for(const t of sides){
    b(15.831,.563,-.23+t*.42,.097,.039,.132,brass,18);
    const x=21.86+t*.658;
    b(x,1.41,1.184,.895,.702,.066,timber);
    b(x,1.493,1.139,.74,.538,.039,0xb0bcbb,0);
    b(x,1.493,1.115,.74,.194,.031,0x697451,0);
    b(x+t*.124,1.684,1.108,.28,.106,.03,0x62664b,0);
  }
  for(let i=0;i<4;i++){
    const z=-.953+i*.104;
    b(15.04,.765,z,.234,.34+i*.027,.098,i%2?cloth:oak);
    b(15.164,.991,z,.02,.038,.09,brass,18);
  }
}
