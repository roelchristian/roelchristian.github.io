import {cover} from './upholstery.js';
import {drop} from './looms.js';
import {e2Plan,flight} from './e2Plan.js';
import {palaceFloor as Y,galleryStart,galleryLength,galleryEnd,pavilionAxis,pavilionEnd} from './palaceThresholds.js';
import {storey} from './palaceStairs.js';
import {suite,pieces} from './southFittings.js';
import {palette as C} from './palacePalette.js';
import {box,quad,tri,ring,hip,surface,tint} from './mesh.js';
import {register} from './exteriorDetail.js';

const gilt=0xc7a35c,oak=0x7d5132,ebony=0x382721,porcelain=0xf9eedc,blue=0x385b80;
const levels=[false,true], sides=[-1,1];
function slab([e,s,u,v],y,h,c) {
  box((s+v)/2,Y+y,-11-(e+u)/2,v-s,h,u-e,c);
}
// Split the shell at every clear light. Only interior glass is transparent.
// Match the opaque garden view to the indoor glazing survey.
function schedule(upper) {
  const {walls,windows}=e2Plan(upper),exterior=[],partitions=[],arches=[];
  for(const rect of walls) {
    const [l,t,r,b]=rect;
    if(Math.min(r-l,b-t)<.4) {
      if(r-l>.2 && b-t>.2)partitions.push(rect);
      continue;
    }
    const vertical=r-l<b-t;
    const bays=windows.filter(([e,s,side])=>vertical===(side==='W'||side==='E') &&
      e>=l && e<=r && s>=t && s<=b).map(([e,s,face,w])=>[vertical?s:e,w,face]).sort((a,b)=>a[0]-b[0]);
    let start=vertical?t:l;
    const add=(end,h=0,top=upper?5.6:storey)=>{
      if(end>start)exterior.push([vertical?[l,start,r,end]:[start,t,end,b],h,top-h]);
    };
    for(const [at,w,face] of bays) {
      add(at-w/2);start=at-w/2;
      add(at+w/2,0,1.05);add(at+w/2,upper?4.68:4.78);
      if(!upper)arches.push({rect,at,w,face,vertical});
      start=at+w/2;
    }
    add(vertical?b:r);
  }
  return {exterior,partitions,arches};
}
const sections=levels.map(schedule);
// The fanlight is a real opening in the masonry, not coloured glass
// pasted across a solid lintel. Draw the curved soffit and its returns.
function archFill({rect,at,w,face,vertical},inside){
  const [l,t,r,b]=rect,edges=vertical?[l,r]:[t,b],inner=face==='W'||face==='N'?edges[1]:edges[0];
  const outer=inner===edges[1]?edges[0]:edges[1];
  const p=(u,v,h)=>vertical?[at+u,Y+h,-11-v]:[v,Y+h,-11-at-u];
  const cut=(a,v)=>p(w/2*Math.cos(a),v,4.32+.46*Math.sin(a));
  const top=(a,v)=>p(w/2*Math.cos(a),v,4.78);
  const colour=inside?((t+b)/2<0?0xadc1b8:0xe6c7a8):C.ground;
  surface(inside?0:12,inside?3:0);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/8,c=(i+1)*Math.PI/8;
    const v=inside?inner+(inner===edges[1]?.012:-.012):outer;
    if(i===3)tri(cut(a,v),cut(c,v),top(a,v),colour);
    else if(i===4)tri(cut(a,v),cut(c,v),top(c,v),colour);
    else quad(cut(a,v),cut(c,v),top(c,v),top(a,v),colour);
    if(!inside)quad(cut(a,edges[0]),cut(c,edges[0]),cut(c,edges[1]),cut(a,edges[1]),C.stone);
  }
}
function sash([e,s,face,w],upper,mode,panes) {
  const across=face==='N'||face==='S',sign=face==='W'||face==='S'?1:-1;
  const y=Y+(upper?storey:0),top=upper?4.68:4.32,r=w/2;
  const p=(u,h,v)=>across?[s+v*sign,y+h,-11-e+u]:[s+u,y+h,-11-e+v*sign];
  const B=(u,h,v,a,d,t,col)=>box(...p(u,h,v),across?t:a,d,across?a:t,col);
  const panel=(u,h,a,d,v,col)=>quad(p(u-a/2,h,v),p(u+a/2,h,v),p(u+a/2,h+d,v),p(u-a/2,h+d,v),col);
  if(mode==='panes') {
    const high=top+(upper?0:.46);
    const a=p(-r,1.05,-.18),b=p(r,1.05,-.18),c=p(r,high,-.18),d=p(-r,high,-.18);
    if(panes!==true) {
      panes.push({across,sign,l:Math.min(a[0],c[0]),r:Math.max(a[0],c[0]),
        n:Math.min(a[2],c[2]),f:Math.max(a[2],c[2]),b:a[1],t:c[1]});
      return;
    }
    surface(66,3);
    tri(a,b,c,210,0x8000d2,0x80ffd2);tri(a,c,d,210,0x80ffd2,0xffd2);
    return;
  }
  if(mode==='outside') {
    // The outer glass is replaced by transparent panes when the rooms
    // are drawn. Set it between the two layers of glazing bars.
    surface(15,3);
    panel(0,1.05,w,top-1.05,-.18,C.glass);
    surface(16);
    B(0,.87,.075,w+.46,.18,.37,C.stone);
    for(const side of sides){
      // A jamb is bedded in the wall. Only the face and returns show.
      panel(side*(r+.08),1.05,.16,top-1.05,.131,C.ivory);
      for(const u of [side*r,side*(r+.16)])
        quad(p(u,1.05,0),p(u,top,0),p(u,top,.131),p(u,1.05,.131),C.stone);
    }
    if(!upper) {
      // A glazed fan above the operable rectangular light. Keep the
      // arch and its masonry entirely above the clear opening.
      const edge=(a,d,t)=>p((r+d)*Math.cos(a),top+(.46+d)*Math.sin(a),t);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
        surface(15,3);
        tri(p(0,top,-.18),edge(a,0,-.18),edge(b,0,-.18),C.glass);
        surface(16);
        quad(edge(a,0,.15),edge(b,0,.15),edge(b,.16,.15),edge(a,.16,.15),i%2?C.ivory:C.stone);
        if(i%2)tri(p(0,top,.096),edge(a-.029,0,.096),edge(a+.029,0,.096),C.frame);
      }
      B(0,top-.033,.049,w,.066,.19,C.frame);
      B(0,top+.4,.105,.21,.31,.23,C.ivory);
    } else {
      B(0,top,.07,w+.46,.15,.26,C.ivory);
      B(0,top+.15,.115,w+.58,.085,.35,C.stone);
      // A low pediment marks just the centre of each three-light front.
      if(!across && Math.abs(s)===pavilionAxis) {
        const left=p(-r-.29,top+.235,.19),right=p(r+.29,top+.235,.19);
        tri(left,right,p(0,top+.59,.19),C.ground);
        for(const a of sides){
          const u=a*(r+.33);
          quad(p(u,top+.227,.24),p(0,top+.59,.24),p(0,top+.69,.24),p(u,top+.327,.24),C.ivory);
        }
      }
    }
    register(p(0,2.6,0),3,()=>{
      surface(16);
      B(0,.835,.112,w+.55,.057,.39,C.ivory);
      for(const a of sides)B(a*r*.81,.624,.082,.124,.217,.25,C.stone);
      panel(0,.26,w-.15,.34,.015,C.plinth);
      panel(0,.295,w-.22,.27,.025,upper?C.plaster:C.ground);
      for(const a of sides)B(a*(r+.033),1.05,.14,.043,top-1.05,.04,C.plinth);
    });
  } else {
    surface(61,3);
    const inside=e===.29||e===5.29?-.44:-.55;
    const sill=(u,h,t)=>p(u,h,inside+t);
    quad(sill(-r,1.058,-.08),sill(r,1.058,-.08),sill(r,1.058,.31),sill(-r,1.058,.31),oak);
    panel(0,.993,w+.16,.065,inside-.08,oak);
    for(const a of sides)panel(a*(r+.042),1.05,.089,top-1.05,inside-.035,C.frame);
    panel(0,top,w+.175,.094,inside-.035,C.frame);
    surface(18,3);
    panel(0,1.13,.018,top-1.21,-.263,gilt);
    panel(.039,2.02,.128,.033,-.283,gilt);
    if(face==='W' && e===-12) {
      const fabric=s<0?0x446761:0x934f43;
      const point=(u,v,h)=>p(u,h,-.64-v);
      B(0,top+.21,-.655,w+.6,.055,.07,gilt);
      for(const a of sides)drop(point,id=>surface(id,3),a,0,[
        [.09,r-.016,.29,.057],[1.33,r+.065,.18,.039],[top+.2,r-.095,.52,.055]
      ],fabric,'damask',gilt,6);
    }
    surface(113,3);
    if(!upper){
      const edge=(a,d)=>p((r+d)*Math.cos(a),top+(.46+d)*Math.sin(a),-.255);
      for(let i=0;i<10;i++){
        const a=i*Math.PI/10,b=(i+1)*Math.PI/10;
        quad(edge(a,-.032),edge(b,-.032),edge(b,.043),edge(a,.043),C.frame);
        if(i===2||i===5||i===7)tri(p(0,top,-.255),edge(a-.022,0),edge(a+.022,0),C.frame);
      }
      B(0,top-.034,-.255,w,.067,.072,C.frame);
    }
  }
  const depth=mode==='outside'?-.12:-.25;
  for(const a of sides)panel(a*(r-.034),1.05,.068,top-1.05,depth,C.frame);
  for(const a of [-1,0,1]) panel(a*w/4,1.05,a?.036:.075,top-1.05,depth,C.frame);
  for(let i=1;i<4;i++)panel(0,1.05+i*(top-1.05)/4,w,.05,depth,C.frame);
}
export function buildE2Panes(panes) {
  for(const upper of levels)for(const window of e2Plan(upper).windows)sash(window,upper,'panes',panes);
}
// Short returns repeat the house string courses without projecting
// through the gallery passage or the door to the covered kitchen walk.
function facade(x,z,sign) {
  surface(16);
  for(const end of sides) {
    const at=z+end*9;
    const gap=sign>0 && end<0;
    for(const [h,d,t,c] of [[.02,.21,.15,C.plinth],[.23,.085,.17,C.stone],[5.4,.1,.22,C.stone]]){
      if(gap&&h<1)for(const j of sides)box(x+j*3.55,Y+h,at,4.9,d,t*2,c);
      else box(x,Y+h,at,12.19,d,t*2,c);
    }
    for(const [h,d,t,c] of [[.02,.21,.16,C.plinth],[.23,.085,.17,C.stone],[5.4,.1,.22,C.stone]]){
      const outer=end===sign;
      const spans=outer||h>1?[[-17,1]]:[[-17,-16.29],[-11.29,1]];
      for(const [a,b] of spans)box(x+end*6,Y+h,(a+b)/2,t*2,d,b-a,c);
    }
    for(const j of sides){
      const a=x+j*5.87,b=z+end*8.87;
      box(a,Y,b,.39,10.99,.39,C.ivory);
      box(a,Y+10.75,b,.6,.23,.6,C.stone);
      register([a,Y+2.6,b],3,()=>{
        surface(16);
        for(let i=0;i<8;i++)box(a,Y+.32+i*.59,b,i%2?.51:.6,.55,i%2?.6:.51,C.stone);
      });
    }
    // Keep the pavilion hierarchy visible at the far side of the lake.
    const mid=sign*(galleryStart+galleryEnd)/2,edge=-13.79+2.5*end;
    box(mid,Y+.035,edge,galleryLength,.25,.25,C.plinth);
    box(mid,Y+.285,edge,galleryLength,.085,.315,C.ivory);
    for(let j=1;j<4;j++){
      const u=sign*(galleryStart+j*galleryLength/4);
      box(u,Y+.37,edge,.42,4.74,.22,C.ivory);
      box(u,Y+.37,edge,.62,.32,.35,C.stone);
      box(u,Y+4.83,edge,.62,.28,.37,C.stone);
      register([u,Y+2.6,edge],2.4,()=>{
        surface(16);
        box(u,Y+.78,edge,.255,3.96,.235,C.ground);
        for(const h of [.68,4.78])box(u,Y+h,edge,.52,.082,.34,C.ivory);
      });
    }
    // The gallery ceiling is below the parapet. Close the exterior
    // fascia without extending a solid slab into the adjoining rooms.
    box(mid,Y+5.35,edge,galleryLength,.095,.56,C.plinth);
  }
}

export function buildE2Exterior() {
  for(const upper of levels) {
    surface(12);
    for(const [r,y,h] of sections[+upper].exterior)slab(r,(upper?storey:0)+y,h,upper?C.plaster:C.ground);
    for(const arch of sections[+upper].arches)archFill(arch,false);
    for(const window of e2Plan(upper).windows)sash(window,upper,'outside');
  }
  for(const side of sides) {
    const x=pavilionAxis*side,z=-8,centre=side*(galleryStart+galleryEnd)/2;
    if(side===1) {
      // Stone surround and oak head above the paired service leaves.
      surface(16);
      for(const j of sides)box(x+j*.99,Y,-17.04,.18,2.85,.22,C.ivory);
      box(x,Y+2.83,-16.73,2.18,.73,.78,C.stone);
      box(x,Y+2.84,-17.12,1.8,.12,.09,C.frame);
    }
    surface(16);
    for(const [a,b,w,d] of [[x,z,12,18],[centre,-13.79,galleryLength,5]]) {
      // Keep the buried top clear of the interior paving in both renderers.
      surface(13);
      box(a,Y-3,b,w+.13,2.955,d+.13,C.plinth);
      surface(16);
      for(const s of sides) {
        box(a,Y+5.11,b+s*d/2,w,.25,.43,C.ivory);
        box(a+s*w/2,Y+5.11,b,.43,.25,d,C.ivory);
      }
    }
    box(centre,Y+5.36,-13.79,galleryLength,.16,5.24,C.stone);
    for(const end of sides) {
      const edge=-13.79+end*2.45;
      box(centre,Y+6.32,edge,galleryLength,.17,.38,C.ivory);
      // Set the piers between the windows. Both ends of each upright
      // are buried in stone, so only its four exposed faces need drawing.
      for(let j=0;j<=32;j++) {
        const at=side*(galleryStart+Math.max(.16,Math.min(galleryLength-.16,j*galleryLength/32)));
        const r=j%8?.0575:.16;
        const base=[[at-r,edge-.105],[at+r,edge-.105],[at+r,edge+.105],[at-r,edge+.105]];
        const lower=base.map(([u,v])=>[u,Y+5.52,v]),upper=base.map(([u,v])=>[u,Y+6.32,v]);
        for(let i=0;i<4;i++) {
          const next=(i+1)%4;
          quad(lower[i],lower[next],upper[next],upper[i],C.stone);
        }
      }
    }
    facade(x,z,side);
    for(const [y,w,h,c] of [[10.98,12.31,.21,C.stone],[11.19,12.52,.28,C.ivory],[11.47,12.78,.13,C.plinth]])box(x,Y+y,z,w,h,w+6,c);
    surface(11);
    hip(x,Y+11.6,z,12.86,18.86,5.81,3.41,6.11,C.slate);
    hip(x,Y+17.41,z,3.41,6.11,.83,2.4,3.44,C.slate);
    // Blue folded caps and hip rolls match the main house.
    surface(0);
    const roll=tint(C.slate,1.23);
    box(x,Y+17.36,z,3.6,.103,6.3,roll);
    box(x,Y+18.22,z,2.53,.087,3.56,C.slate);
    for(const a of sides)for(const b of sides){
      const edge=(t,u)=>[x+a*(6.43-4.725*t+u),Y+11.63+5.81*t,z+b*(9.43-6.375*t-u)];
      quad(edge(0,-.067),edge(0,.067),edge(1,.067),edge(1,-.067),roll);
    }
    surface(16);
    for(const end of sides) {
      surface(0);
      ring(x+end*1.2,Y+18.24,z,.099,1.31,.009,gilt,6);
      ring(x+end*1.2,Y+18.53,z,.165,.2,.095,gilt,7);
      surface(16);
      box(x+end*3.55,Y+12.4,z-2.9,.78,3.82,1.17,C.stone);
      box(x+end*3.55,Y+16.22,z-2.9,.93,.19,1.32,C.ivory);
    }
    // Lake-facing dormer over the central bay.
    box(x,Y+12,z+7.15,1.88,1.77,3,C.stone);
    surface(15,121);
    box(x,Y+12.14,z+8.66,1.26,1.43,.05,C.glass);
    surface(16);
    for(const a of [-1,0,1])box(x+a*.47,Y+12.14,z+8.69,.048,1.43,.045,C.frame);
    box(x,Y+12.84,z+8.69,1.26,.047,.046,C.frame);
    tri([x-1.26,Y+13.77,z+8.8],[x+1.26,Y+13.77,z+8.8],[x,Y+14.54,z+8.8],C.ivory);
    surface(11);
    for(const a of sides)quad([x,Y+14.54,z+8.8],[x+a*1.26,Y+13.77,z+8.8],[x+a*1.26,Y+13.77,z+5.44],[x,Y+14.54,z+5.44],C.slate);
  }
  surface(0);
}
function display(f,w,d,colour,kind) {
  const {B,R,use,p}=f;
  const panel=(x,z,y,w,h,c)=>quad(p(x-w/2,z,y),p(x+w/2,z,y),p(x+w/2,z,y+h),p(x-w/2,z,y+h),c);
  if(kind==='stove'){
    use(0);
    B(0,0,0,w,d,.2,C.stone);
    B(0,0,.2,w*.93,d*.93,2.49,colour);
    for(const y of [1.16,2.69])B(0,0,y,w,d,.097,C.stone);
    B(0,-.49,2.37,.18,.56,.18,ebony);
    panel(0,d*.47,.34,.49,.53,ebony);panel(.13,d*.48,.54,.07,.16,gilt);
    for(let i=0;i<8;i++)panel(0,d*.467,.2+i*.31,w*.93,.013,0x93a699);
    return;
  }
  if(kind==='console'||kind==='study'||kind==='musicstand'){
    if(kind==='musicstand'){
      use(61);R(0,0,0,.23,.065,.075,oak,7);
      R(0,0,.065,.034,1.01,.029,oak,6);
      B(0,0,.99,w,.28,.041,ebony);
      B(0,-.13,1.01,w,.045,.34,oak);
      B(0,-.103,1.04,w-.13,.025,.26,porcelain);
      for(let i=0;i<5;i++)B(0,-.088,1.07+i*.039,w-.23,.008,.009,ebony);
      return;
    }
    pieces.table(f,w,d,kind==='study'?oak:colour);use(0);
    if(kind==='study'){
      B(-.3,0,.794,.84,.62,.012,0x49685b);
      B(-.18,0,.809,.42,.34,.016,porcelain);
      for(let i=0;i<5;i++)B(-.18,.104-i*.043,.827,.30,.012,.005,0x998e73);
      B(.55,.08,.795,.27,.23,.025,ebony);
      R(.5,.08,.82,.047,.08,.045,blue,7);
      R(.61,.08,.82,.047,.08,.045,blue,7);
      B(-.76,-.13,.794,.3,.22,.075,0x824d3c);
    }else{
      // A restrained bronze or porcelain bowl below the window sill.
      R(0,0,.792,.087,.06,.116,gilt,8);
      R(0,0,.852,.105,.11,.18,colour,10);
      R(0,0,.962,.183,.031,.171,gilt,10);
      for(const a of sides)R(a*.25,0,.79,.055,.043,.075,porcelain,7);
    }
    return;
  }
  if(kind==='tea'||kind==='case') {
    pieces.table(f,w,d,oak);use(0);
    if(kind==='tea'){
      R(0,0,.79,.304,.022,.324,gilt,8);
      R(0,0,.812,.09,.16,.106,porcelain,7);
      R(0,0,.972,.113,.055,.03,blue,7);
      for(const a of sides)R(a*.194,0,.812,.04,.08,.071,porcelain,6);
    } else {
      B(0,0,.79,w,d,.03,ebony);
      B(0,0,.82,w-.1,d-.1,.06,0x4b616a);
      for(let i=-3;i<=3;i++)R(.369*i,0,.88,.094,.19,.13,i%2?porcelain:blue,7);
    }
    return;
  }
  if(kind==='rug'){
    use(164);
    const a=w/2,b=d/2;
    for(const [i,c] of [ebony,gilt,colour,porcelain,colour].entries()){
      const r=[0,.066,.102,.284,.325][i],h=.009+i*.002;
      quad(p(r-a,r-b,h),p(a-r,r-b,h),p(a-r,b-r,h),p(r-a,b-r,h),c);
    }
    // Paired leaf motifs occupy the border, out from under the table.
    for(const m of sides)for(const n of sides)for(let j=-6;j<=6;j++){
      const pt=(u,v)=>p(.54*j+u,m*(b-.19+v),.019);
      tri(pt(0,0),pt(.17*n,.062*n),pt(.072*n,-.031*n),gilt);
    }
    return;
  }
  if(kind==='chair'||kind==='sofa') {
    const a=w/2,b=d/2;
    use(61);
    for(const i of sides)for(const j of sides)B(i*(a-.053),j*(b-.052),0,.061,.06,j<0?.965:.43,oak);
    B(0,0,.36,w,d,.08,oak);
    use(cover(p(0,0,0)[1]>Y+1?'velvet':'damask',p));
    B(0,0,.44,w,d,.11,colour);
    const top=(t,h,z)=>p(t*a,z-b,.92+.134*(1-t*t)+h);
    for(let j=0;j<4;j++){
      const l=j*.5-1,r=l+.5;
      for(const z of [.01,.105])quad(p(l*a,z-b,.52),p(r*a,z-b,.52),top(r,0,z),top(l,0,z),colour);
      quad(top(l,0,.01),top(r,0,.01),top(r,0,.105),top(l,0,.105),oak);
    }
    for(const i of sides){
      quad(p(i*a,.01-b,.52),p(i*a,.105-b,.52),top(i,0,.105),top(i,0,.01),colour);
      if(kind==='sofa')B(i*(a-.09),0,.53,.18,d,.24,colour);
    }
    return;
  }
  if(kind==='china'||kind==='books'){
    pieces.shelf(f,w,d,oak,'shelf');use(0);
    for(let j=0;j<4;j++){
      const y=.2+.44*j;
      if(kind==='books'){
        use(61);
        for(let i=-4;i<=4;i++){
          const at=i*w*.099,height=.25+((i+j+5)%4)*.037;
          panel(at,d*.455,y,w*.097,height,[0x74362d,0x4d5541,0x67482c][(i+j+4)%3]);
          panel(at,d*.461,y+height-.058,w*.093,.012,gilt);
        }
      }else for(const i of [-1,0,1]){
        R(i*w*.289,0,y,.081,.174,.145,porcelain,5);
        R(i*w*.289,0,y+.174,.146,.146,.058,blue,5);

      }
    }
    return;
  }
  if(kind==='piano'){
    for(const i of sides)for(const j of sides)B(i*.87,j*.73,0,.11,.11,.76,ebony);
    B(0,-.08,.7,w,d-.16,.34,ebony);B(0,-.08,1.04,w+.02,d-.13,.041,oak);
    B(0,.77,.77,w-.16,.196,.046,porcelain);
    for(let i=0;i<44;i++)if(i%7!==2&&i%7!==6)B((i-21.5)*.04,.756,.816,.025,.13,.027,ebony);
    B(0,.571,1.075,.68,.047,.279,porcelain);B(0,.6,1.075,.017,.023,.279,oak);
    return;
  }
  if(kind==='bench') {
    B(0,0,.342,w,d,.085,oak);
    for(const i of sides)for(const j of sides)B(i*.47,j*.193,0,.07,.07,.35,oak);
    use(160);B(0,0,.427,w,d,.09,colour);
    use(69);B(0,d/2+.002,.46,w,.009,.013,gilt);
    return;
  }
  use(0);B(0,0,0,.57,.57,.13,C.stone);B(0,0,.13,.44,.44,.96,C.ivory);B(0,0,1.09,.61,.61,.08,C.stone);
  if(kind==='bust') {
    R(0,0,1.17,.17,.24,.342,porcelain,8);R(0,0,1.41,.342,.14,.108,porcelain,8);
    R(0,0,1.55,.098,.254,.172,C.ivory,8);R(0,0,1.804,.17,.137,.094,C.stone,8);
    B(0,.143,1.68,.036,.065,.086,porcelain);
  } else {
    R(0,0,1.17,.142,.33,.245,blue,8);
    R(0,0,1.448,.238,.047,.248,gilt,8);
    R(0,0,1.495,.244,.093,.158,porcelain,8);
    for(let i=0;i<7;i++) {
      const a=i*2.4,x=.164*Math.sin(a),z=.164*Math.cos(a),h=.17+.061*(i%3);
      R(x,z,1.5,.015,h,.041,0x46643b,5);
      for(const side of sides) {
        const tip=p(x*1.86,z*1.86,1.54+h*.59+side*.056);
        tri(p(x,z,1.53),p(x-.065*side,z+.046,1.61+h*.2),tip,0x52704b);
      }
      const dye=i%2?0xc37368:porcelain;
      R(x,z,1.5+h,.058,.065,.105,dye,7);
      R(x,z,1.565+h,.105,.064,.041,tint(dye,1.1),7);
    }
  }
}
function furnish(upper) {
  const room=suite(upper,s=>s);
  for(const [e,s,face,w,d,kind,c] of e2Plan(upper).items) {
    if(kind==='lamp')room.lamp(e,s);
    else if(pieces[kind] && !['books','chair','sofa','stove'].includes(kind))
      room.place(e,s,face,w,d,kind,c);
    else room.detail(e,s,face,f=>display(f,w,d,c??0x74524a,kind));
  }
  room.build();
}
function stairs(sign) {
  const {foot,head,inner,outer,n}=flight,d=(foot-head)/n,h=storey/n;
  const x=sign*(inner+outer)/2,z=-11-foot,w=outer-inner;
  surface(61,3);
  for(let i=0;i<n;i++) {
    box(x,Y+i*h,z+(i+.5)*d,w,h,d+.012,oak);
    box(x,Y+(i+1)*h-.015,z+(i+.5)*d,1.31,.018,d,0x823e36);
    for(const s of [inner,outer])box(sign*s,Y+i*h,z+(i+.5)*d,.048,1.04,.048,ebony);
  }
  for(const s of [inner,outer]) {
    const p=(a,v,u)=>[sign*s+a,Y+v+u*storey,z+u*(foot-head)];
    for(const [v,t] of [[.94,.095],[-.25,.34]]) {
      for(const a of [-.065,.065])quad(p(a,v,0),p(a,v,1),p(a,v+t,1),p(a,v+t,0),oak);
      quad(p(-.065,v+t,0),p(.065,v+t,0),p(.065,v+t,1),p(-.065,v+t,1),ebony);
    }
  }
  box(x,Y+storey+.93,z,w,.085,.107,ebony);
  for(let i=0;i<=10;i++)box(sign*(inner+i*w/10),Y+storey,z,.05,.94,.05,oak);
  box(x,Y,z+foot-head+.064,w,storey,.13,C.stone);
  for(const s of [inner,outer])box(sign*s,Y,z+(foot-head)/2,.104,.76,foot-head,C.stone);
}
// Skirtings, chair rails and cornices follow the inner faces. Each
// segment stops at its door reveal, including the covered service way.
function joinery(upper) {
  const y=Y+(upper?storey:0),h=upper?5.6:4.95;
  for(const sign of sides){
    const colour=sign<0?0x708e83:0xb4866e;
    const block=(x,z,w,d,v,height,c)=>box(sign*x,y+v,z,w,height,d,c);
    function wall(x,z,l,along) {
      for(const [v,k,t,c] of [[0,.16,.12,oak],[.16,.70,.061,colour],[.86,.075,.128,porcelain],
        [h-.23,.12,.17,C.stone],[h-.11,.11,.32,porcelain]]) {
        surface(v===0?61:0,3);
        block(x,z,along?l:t,along?t:l,v,k,c);
      }
    }
    const x=pavilionAxis;
    wall(x,.445,10.9,true);
    if(upper || sign<0)wall(x,-16.445,10.9,true);
    else for(const a of sides)wall(x+a*3.175,-16.445,4.55,true);
    wall(pavilionEnd-.555,-8,16.88,false);
    if(upper)wall(galleryEnd+.555,-8,16.88,false);
    else {
      wall(galleryEnd+.555,-5.62,12.13,false);
      wall(galleryEnd+.555,-15.67,1.54,false);
      const mid=(galleryEnd+galleryStart)/2;
      for(const z of [-11.735,-15.845])wall(mid,z,galleryLength,true);
      // Verde antico in the sculpture gallery, red marble in the flower gallery.
      surface(0,3);
      const dye=sign<0?0x39594f:0x92493e;
      for(const a of sides)block(mid,-13.79+a*1.27,galleryLength,.076,.006,.003,dye);
      for(let j=0;j<4;j++){
        const u=galleryStart+(j+.5)*galleryLength/4;
        const p=(a,b)=>[sign*(u+a),y+.01,-13.79+b];
        for(const [r,c] of [[.62,dye],[.46,porcelain],[.213,dye]]){
          const v=(.62-r)*.012;
          const at=(a,b)=>{const q=p(a,b);q[1]+=v;return q;};
          quad(at(-r,0),at(0,r),at(r,0),at(0,-r),c);
        }
        block(u,-13.79,3.76,3.79,h-.065,.066,C.stone);
        block(u,-13.79,3.57,3.58,h-.092,.03,porcelain);
      }
      // Set the gallery architrave on the room side of the masonry.
      for(const a of sides)block(galleryEnd-.04,-13.79+a*1.18,.15,.16,0,3.55,porcelain);
      block(galleryEnd-.04,-13.79,.19,2.68,3.55,.19,porcelain);
    }
    // Shallow mouldings around the two pendant roses.
    surface(0,3);
    for(const [u,z] of [[x-.4,-5.1],[x-1.9,-13.76]]) {
      ring(sign*u,y+h-.06,z,.36,.06,.49,C.stone,12,1,false);
      block(u,z,.44,.44,h-.067,.07,gilt);
    }
    for(const a of sides)block(x-1.5+a*1.34,-11,.18,.47,0,3.55,C.ivory);
    block(x-1.5,-11,3.02,.52,3.55,.15,C.ivory);
  }
}

export function buildE2Interior() {
  for(const upper of levels) {
    const plan=e2Plan(upper),floor=upper?storey:0,h=upper?5.6:4.95;
    surface(0,3);
    for(const [r,y,height] of sections[+upper].exterior) {
      const [e,s,u,v]=r,colour=s<0?0xadc1b8:0xe6c7a8;
      // Thin lining stands on the room side of the masonry.
      let a=e+.008,b=s+.008,c=u-.008,d=v-.008;
      if(e===-12||e===.29)c+=.022;
      if(u===6||u===5.29)a-=.022;
      if(s===-pavilionEnd||s===galleryEnd)d+=.022;
      if(v===pavilionEnd||v===-galleryEnd)b-=.022;
      slab([a,b,c,d],floor+y-.003,height+.006,colour);
    }
    for(const arch of sections[+upper].arches)archFill(arch,true);
    for(const r of sections[+upper].partitions)slab(r,floor,h,C.stone);
    for(const r of plan.lintels)slab(r,floor+3.55,h-3.55,C.stone);
    for(const [a,b,c,d] of plan.floors) {
      if(upper)slab([a,b,c,d],floor+h-.012,.14,porcelain);
      else {
        const gallery=d-b===galleryLength;
        surface(gallery?64:65,3);slab([a,b,c,d],-.16,.16,gallery?C.stone:0xa77750);
        surface(0,3);
        if(gallery)slab([a,b,c,d],h,.34,porcelain);
      }
    }
    for(const window of plan.windows)sash(window,upper,'inside');
    joinery(upper);
    furnish(upper);
  }
  for(const sign of sides) {
    const {foot,head,inner,outer}=flight;
    for(const [e,s,u,v] of [[-12,galleryEnd,6,inner],[head,outer,foot,pavilionEnd],[-12,inner,head,pavilionEnd],[foot,inner,6,pavilionEnd]]) {
      const rect=[e,sign<0?-v:s,u,sign<0?-s:v];
      surface(0,3);slab(rect,4.95,.37,porcelain);
      surface(65,3);slab(rect,5.32,storey-5.32,0x9c704d);
    }
    stairs(sign);
  }
  surface(0);
}
