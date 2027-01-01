import {e2Plan,flight} from './e2Plan.js';
import {palaceFloor as Y,galleryStart,galleryLength,galleryEnd,pavilionAxis,pavilionEnd} from './palaceThresholds.js';
import {storey} from './palaceStairs.js';
import {suite,pieces} from './southFittings.js';
import {palette as C} from './palacePalette.js';
import {box,quad,tri,ring,hip,surface} from './mesh.js';
import {register} from './exteriorDetail.js';

const gilt=0xc7a35c,oak=0x7d5132,ebony=0x382721,porcelain=0xf9eedc,blue=0x385b80;
const levels=[false,true], sides=[-1,1];
function slab([e,s,u,v],y,h,c) {
  box((s+v)/2,Y+y,-11-(e+u)/2,v-s,h,u-e,c);
}
// Split the shell at every clear light. Only interior glass is transparent.
// The view through the sash never depends on a special-case shader discard.
function schedule(upper) {
  const {walls,windows}=e2Plan(upper),exterior=[],partitions=[];
  for(const rect of walls) {
    const [l,t,r,b]=rect;
    if(Math.min(r-l,b-t)<.4) {
      if(r-l>.2 && b-t>.2)partitions.push(rect);
      continue;
    }
    const vertical=r-l<b-t;
    const bays=windows.filter(([e,s,side])=>vertical===(side==='W'||side==='E') &&
      e>=l && e<=r && s>=t && s<=b).map(([e,s,,w])=>[vertical?s:e,w]).sort((a,b)=>a[0]-b[0]);
    let start=vertical?t:l;
    const add=(end,h=0,top=upper?5.6:storey)=>{
      if(end>start)exterior.push([vertical?[l,start,r,end]:[start,t,end,b],h,top-h]);
    };
    for(const [at,w] of bays) {
      add(at-w/2);start=at-w/2;
      add(at+w/2,0,1.05);add(at+w/2,upper?4.68:4.32);
      start=at+w/2;
    }
    add(vertical?b:r);
  }
  return {exterior,partitions};
}
const sections=levels.map(schedule);
function sash([e,s,face,w],upper,mode,panes) {
  const across=face==='N'||face==='S',sign=face==='W'||face==='S'?1:-1;
  const y=Y+(upper?storey:0),top=upper?4.68:4.32,r=w/2;
  const p=(u,h,v)=>across?[s+v*sign,y+h,-11-e+u]:[s+u,y+h,-11-e+v*sign];
  const B=(u,h,v,a,d,t,col)=>box(...p(u,h,v),across?t:a,d,across?a:t,col);
  const panel=(u,h,a,d,v,col)=>quad(p(u-a/2,h,v),p(u+a/2,h,v),p(u+a/2,h+d,v),p(u-a/2,h+d,v),col);
  if(mode==='panes') {
    const a=p(-r,1.05,-.18),b=p(r,1.05,-.18),c=p(r,top,-.18),d=p(-r,top,-.18);
    if(panes!==true) {
      panes.push({across,sign,l:a[0],r:c[0],n:a[2],f:c[2],b:a[1],t:c[1]});
      return;
    }
    surface(66,3);
    tri(a,b,c,210,0x8000d2,0x80ffd2);tri(a,c,d,210,0x80ffd2,0xffd2);
    return;
  }
  if(mode==='outside') {
    surface(16);
    B(0,.87,.075,w+.46,.18,.37,C.stone);
    for(const side of sides)B(side*(r+.08),1.05,.061,.16,top-1.05,.14,C.ivory);
    B(0,top,.07,w+.46,.15,.26,C.ivory);
    if(!upper) {
      const edge=a=>p(r*Math.cos(a),top+.46*Math.sin(a),.10);
      for(let i=0;i<8;i++)tri(p(0,top,.10),edge(Math.PI*i/8),edge(Math.PI*(i+1)/8),C.glass);
      B(0,top+.38,.1,.18,.24,.21,C.ivory);
    }
    register(p(0,2.6,0),3,()=>{
      surface(16);
      B(0,top+.13,.099,w+.6,.074,.34,C.stone);
      for(const a of sides)B(a*(r+.033),1.05,.14,.043,top-1.05,.04,C.plinth);
    });
  } else surface(113,3);
  const depth=mode==='outside'?-.12:-.25;
  for(const a of [-1,0,1]) panel(a*w/4,1.05,a?.036:.075,top-1.05,depth,C.frame);
  for(let i=1;i<4;i++)panel(0,1.05+i*(top-1.05)/4,w,.05,depth,C.frame);
}
export function buildE2Panes(panes) {
  for(const upper of levels)for(const window of e2Plan(upper).windows)sash(window,upper,'panes',panes);
}
export function buildE2Exterior() {
  for(const upper of levels) {
    surface(12);
    for(const [r,y,h] of sections[+upper].exterior)slab(r,(upper?storey:0)+y,h,upper?C.plaster:C.ground);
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
      box(a,Y-3,b,w+.13,3,d+.13,C.plinth);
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
    for(const a of sides)for(const b of sides) {
      box(x+a*5.87,Y,z+b*8.87,.39,10.99,.39,C.ivory);
    }
    for(const [y,w,h,c] of [[10.98,12.31,.21,C.stone],[11.19,12.52,.28,C.ivory],[11.47,12.78,.13,C.plinth]])box(x,Y+y,z,w,h,w+6,c);
    surface(11);
    hip(x,Y+11.6,z,12.86,18.86,5.81,3.41,6.11,C.slate);
    hip(x,Y+17.41,z,3.41,6.11,.83,2.4,3.44,0x414f5b);
    surface(16);
    for(const end of sides) {
      ring(x+end*1.2,Y+18.24,z,.099,1.31,.009,gilt,6);
      ring(x+end*1.2,Y+18.53,z,.165,.2,.095,gilt,7);
      box(x+end*3.55,Y+12.4,z-2.9,.78,3.82,1.17,C.stone);
      box(x+end*3.55,Y+16.22,z-2.9,.93,.19,1.32,C.ivory);
    }
    // A blind pedimented dormer lights the uninhabited roof space.
    box(x,Y+12,z+7.15,1.88,1.77,3,C.stone);
    box(x,Y+12.14,z+8.66,1.26,1.43,.05,C.glass);
    for(const a of [-1,0,1])box(x+a*.47,Y+12.14,z+8.69,.048,1.43,.045,C.frame);
    box(x,Y+12.84,z+8.69,1.26,.047,.046,C.frame);
    tri([x-1.26,Y+13.77,z+8.8],[x+1.26,Y+13.77,z+8.8],[x,Y+14.54,z+8.8],C.ivory);
    for(const a of sides)quad([x,Y+14.54,z+8.8],[x+a*1.26,Y+13.77,z+8.8],[x+a*1.26,Y+13.77,z+5.44],[x,Y+14.54,z+5.44],C.slate);
  }
  surface(0);
}
function display(f,w,d,colour,kind) {
  const {B,R,use,p}=f;
  const panel=(x,z,y,w,h,c)=>quad(p(x-w/2,z,y),p(x+w/2,z,y),p(x+w/2,z,y+h),p(x-w/2,z,y+h),c);
  if(kind==='rug') {
    use(163);
    for(const [t,c] of [[0,ebony],[.06,gilt],[.1,colour],[.3,porcelain],[.335,colour]]) {
      const a=w/2-t,b=d/2-t,y=.011+t*.019;
      quad(p(-a,-b,y),p(a,-b,y),p(a,b,y),p(-a,b,y),c);
    }
    return;
  }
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
  if(kind==='chair'||kind==='sofa') {
    for(const a of sides)for(const b of sides)B(a*(w*.5-.055),b*(d*.5-.055),0,.062,.062,.41,oak);
    B(0,0,.39,w,d,.065,oak);
    use(160);
    B(0,0,.45,w,d,.11,colour??0x74524a);
    B(0,.055-d*.5,.54,w,.11,.49,colour??0x74524a);
    if(kind==='sofa')for(const a of sides)B(a*(w*.5-.09),0,.53,.18,d,.29,colour);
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
  if(kind==='china'||kind==='books'){
    pieces.shelf(f,w,d,oak,'shelf');use(0);
    for(let j=0;j<4;j++){
      const y=.2+.44*j;
      if(kind==='books') {
        for(let i=-3;i<=3;i++){
          panel(i*w*.122,d*.443,y,w*.117,.274+((i+j+4)%3)*.038,[0x763d35,0x47534b,0x8f613b][(i+j+4)%3]);
          panel(i*w*.122,d*.448,y+.216,w*.11,.018,gilt);
        }
      } else for(const i of [-1,0,1]){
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
    B(0,0,.4,w,d,.11,colour);for(const i of sides)B(i*.45,0,0,.14,d,.4,oak);
    return;
  }
  use(0);B(0,0,0,.57,.57,.13,C.stone);B(0,0,.13,.44,.44,.96,C.ivory);B(0,0,1.09,.61,.61,.08,C.stone);
  if(kind==='bust') {
    R(0,0,1.17,.17,.24,.342,porcelain,8);R(0,0,1.41,.342,.14,.108,porcelain,8);
    R(0,0,1.55,.098,.254,.172,C.ivory,8);R(0,0,1.804,.17,.137,.094,C.stone,8);
    B(0,.143,1.68,.036,.065,.086,porcelain);
  } else {
    R(0,0,1.17,.142,.33,.245,blue,8);
    for(let i=0;i<7;i++) {
      const a=i*2.4,x=.164*Math.sin(a),z=.164*Math.cos(a),h=.17+.061*(i%3);
      R(x,z,1.5,.02,h,.112,0x46643b,5);R(x,z,1.5+h,.109,.094,.055,i%2?0xc37368:porcelain,6);
    }
  }
}
function furnish(upper) {
  const room=suite(upper,s=>s);
  for(const [e,s,face,w,d,kind,c] of e2Plan(upper).items) {
    if(kind==='lamp')room.lamp(e,s);
    else if(['rug','chair','sofa','stove'].includes(kind))room.detail(e,s,face,f=>display(f,w,d,c,kind));
    else if(pieces[kind])room.place(e,s,face,w,d,kind,c);
    else room.detail(e,s,face,f=>display(f,w,d,c,kind));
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
    for(const r of sections[+upper].partitions)slab(r,floor,h,C.stone);
    for(const r of plan.lintels)slab(r,floor+3.55,h-3.55,C.stone);
    for(const [a,b,c,d] of plan.floors) {
      if(upper)slab([a,b,c,d],floor+h,.14,porcelain);
      else {
        const gallery=d-b===galleryLength;
        surface(gallery?64:65,3);slab([a,b,c,d],-.16,.16,gallery?C.stone:0xa77750);
        surface(0,3);
        if(gallery)slab([a,b,c,d],h,.34,porcelain);
      }
    }
    for(const window of plan.windows)sash(window,upper,'inside');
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
