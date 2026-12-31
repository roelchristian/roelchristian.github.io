import {crownHeight} from './belwederProspects.js';
import {roots,shoot,bush} from './botany.js';
// Each profile describes the mature half-spread, the first fork and the
// turn of the lower scaffold branches. Heights come from the estate plans.
import {sideLimb,twigSpray,crownForks,treeWind,tri,quad,ring,tint,randomStream,surface,TAU,unit,cross} from './mesh.js';
import {spray} from './canopy.js';

const profiles={
  beech:    {bark:0x79736a,leaf:0x537334,spread:.32,fork:.30,bend:.30},
  oak:      {bark:0x564333,leaf:0x56692f,spread:.42,fork:.22,bend:.18},
  hornbeam: {bark:0x686555,leaf:0x71843d,spread:.24,fork:.24,bend:.48},
  lime:     {bark:0x655641,leaf:0x6e833a,spread:.32,fork:.27,bend:.33},
  chestnut: {bark:0x594637,leaf:0x3e612d,spread:.39,fork:.25,bend:.16},
  alder:    {bark:0x463f32,leaf:0x416438,spread:.25,fork:.17,bend:.54},
  willow:   {bark:0x665441,leaf:0x829153,spread:.42,fork:.17,bend:.72},
  pollard:  {bark:0x5c4937,leaf:0x859857,spread:.27,fork:.31,bend:.55},
  walnut:   {bark:0x686056,leaf:0x4e6534,spread:.45,fork:.24,bend:.25},
  apple:    {bark:0x564330,leaf:0x657e3a,spread:.43,fork:.23,bend:.19},
  pear:     {bark:0x4f402f,leaf:0x476334,spread:.29,fork:.25,bend:.46},
  maple:    {bark:0x706253,leaf:0x778b39,spread:.37,fork:.24,bend:.31},
  cherry:   {bark:0x634a3f,leaf:0x5b7733,spread:.32,fork:.27,bend:.52},
  hawthorn: {bark:0x544639,leaf:0x52652f,spread:.53,fork:.09,bend:.27,stool:true},
  dogwood:  {bark:0x7d4231,leaf:0x55743a,spread:.48,fork:.03,bend:.6,stool:true},
  spindle:  {bark:0x605e41,leaf:0x71873e,spread:.32,fork:.06,bend:.48,stool:true},
  elder:    {bark:0x766b56,leaf:0x70853d,spread:.51,fork:.08,bend:.33,stool:true},
  hazel:    {bark:0x766048,leaf:0x78883e,spread:.42,fork:.02,bend:.64}
};
const {sin,cos}=Math;
const step=([x,y,z],a,d,v)=>[x+d*cos(a),y+v,z+d*sin(a)];
const mix=(p,q,t)=>p.map((v,i)=>v+t*(q[i]-v));

// Plan and side views both need foliage. Turn the lower sprays almost
// horizontal so one sees a broken ceiling from the saddle.
export function plume(p,a,width,height,col,leaf,kind=0) {
  const turn=sin(p[0]*.83+p[2]*.57+a),dip=cos(p[1]+a*1.44);
  spray(...p,width,height,col,a,.22+.27*turn,kind,leaf);
  const side=step(p,a+.69,width*.089*turn,.086*height*dip);
  spray(...side,width*(.86+.1*dip),height*(1+.069*turn),tint(col,.92),a+1.63+.38*turn,-.39+.22*dip,kind,leaf);
  // Break up the broad horizontal underside seen from horseback.
  // Offset the lower spray towards the branch rather than stacking
  // three sheets through the same centre.
  const under=step(p,a+.47,width*.16*turn,-height*(.105+.044*dip));
  spray(...under,width*(.67+.08*dip),width*.58,tint(col,.86),a+.47+.37*turn,
    .91+.23*dip,kind,leaf);
}

// Outlying stands use thin ribbons. A nearby scaffold has a section
// normal to its own axis, so a low bough stays round when seen from below.
function twig(p,q,a,w,col) {
  const dx=cos(a)*w,dz=sin(a)*w;
  tri([p[0]-dx,p[1],p[2]-dz],[p[0]+dx,p[1],p[2]+dz],q,col);
}
function limb(p,q,w,end,col,n=4) {
  const axis=unit(q.map((v,i)=>v-p[i]));
  const u=unit(cross(axis,Math.abs(axis[1])>.94?[1,0,0]:[0,1,0])),v=cross(axis,u);
  const edge=(b,r,t)=>b.map((a,i)=>a+r*(u[i]*cos(t)+v[i]*sin(t)));
  let a=edge(p,w,0),b=edge(q,end,0);
  for(let j=1;j<=n;j++) {
    const t=j*TAU/n,c=edge(p,w,t),d=edge(q,end,t);
    quad(a,c,d,b,col);a=c;b=d;
  }
}

function stem(foot,base,top,w,phase,bark,n,washed) {
  const neck=step(foot,phase,.26*w,Math.min(.82,(base[1]-foot[1])*.48));
  for(let j=0;j<n;j++) {
    const a=phase+j*TAU/n,b=a+TAU/n;
    const flare=t=>step(foot,t,w*(1.32+.16*sin(3*t)),0);
    const joint=t=>step(neck,t,w*(1+.078*sin(3*t)),0);
    const crotch=t=>step(base,t,w*.73,0);
    const coat=washed?0xd5cfb7:bark;
    quad(flare(a),flare(b),joint(b),joint(a),tint(coat,.78+.083*cos(3*a)));
    const edge=t=>washed?mix(joint(t),crotch(t),.63+.098*sin(t*3)):joint(t);
    if(washed) quad(joint(a),joint(b),edge(b),edge(a),tint(coat,.92+.051*cos(3*a)));
    quad(edge(a),edge(b),crotch(b),crotch(a),tint(bark,.98+.061*cos(3*a)));
    tri(crotch(a),crotch(b),top,bark);
  }
}

// Silver fir and the blue-green park spruces keep a single uninterrupted
// leader. Old lower whorls sag on the spruces, then lift at the tips.
function conifer(x,y,z,h,w,detail,rng,spruce) {
  const hue=tint(spruce?0x42645a:0x355637,.83+.29*rng()),phase=TAU*rng();
  const count=detail?30:9;
  roots(x,y,z,w);
  surface(39);
  ring(x,y-.5,z,w,h+.4,.012,0x594637,detail?7:4);
  for(let i=0;i<count;i++) {
    const t=(i+rng()*.64)/count,a=phase+i*2.4;
    const d=h*(spruce?.21:.18)*(1-.83*t)*(.8+.35*rng());
    const p=[x,y+h*((spruce?.12:.22)+(spruce?.83:.73)*t),z];
    const tip=step(p,a,d,d*(spruce?-.24+.46*t:.04+.21*t));
    const col=tint(hue,.73+.45*t+.21*rng());
    if(i<12 && (detail || i<5)) shoot(spruce?'spruce':'fir',tip,h,a,y);
    if(detail && i<13) {
      const joint=step(p,a,d*.64,d*(spruce?-.26:-.065));
      limb(p,joint,w*(.28-.15*t),w*.085,0x4c3c2d,3);
      twig(joint,tip,a+1.57,w*.09,0x59442e);
      for(const k of [-1,1]) {
        const side=step(joint,a+k*.92,d*.42,d*(spruce?-.19:.044));
        twig(joint,side,a,w*.058,0x59442e);
        spray(...side,d*.64,d*.53,tint(col,.86+.13*k),a+1.26*k,spruce?.37:1.13,1);
      }
    } else if(detail || i<5) twig(p,tip,a+1.57,w*(.24-.16*t),0x4c3c2d);
    const middle=mix(p,tip,.58);
    spray(...middle,d*2.06,d*1.48,col,a+1.57,1.17,1);
    if(detail) spray(...middle,d*1.56,d*.92,tint(col,.88),a,.05,1);
  }
  // Short upper shoots close the gaps at the crown without a solid cone.
  for(let i=0;i<3;i++) spray(x,y+.76*h,z,h*.24,h*.49,hue,phase+2.1*i,.02,1);
  surface(0);
}

// Static woodland, orchard rows and individual trees. A separate stream
// keeps changes to a branch from moving the next tree or any nearby path.
export function estateTree(x,y,z,h,w,kind,detail=false,colour) {
  const trimmed=crownHeight(x,y,z,h);
  if(trimmed<h) { w*=trimmed/h; h=trimmed; }
  treeWind(kind,y,h,()=>growTree(x,y,z,h,w,kind,detail,colour));
}

function growTree(x,y,z,h,w,kind,detail,colour) {
  const rng=randomStream(Math.round(x*9973+z*871)),leaf=70+Math.floor(rng()*10);
  if(kind==='fir' || kind==='spruce') return conifer(x,y,z,h,w,detail,rng,kind==='spruce');
  const profile=profiles[kind];
  const phase=TAU*rng(),r=h*profile.spread*(.85+.28*rng());
  const shade=colour===undefined?1:.84+((colour>>8)&255)/680;
  const bark=tint(profile.bark,.87+.23*rng()),hue=tint(profile.leaf,shade*(.86+.26*rng()));
  const stool=kind==='hazel'||profile.stool,pollard=kind==='pollard',trail=kind==='willow';
  const fruit=kind==='apple' || kind==='pear';
  const stand=!detail && !fruit && !pollard && !stool && !trail;
  if(stool) bush(x,y,z,h*.75);
  const fork=pollard?Math.min(2.45,h*.37):h*(profile.fork+.038*rng());
  const count=detail?10:5,base=[x,stool?y-.13:y+fork,z],top=[x,y+h*.93,z];
  const trunk=pollard?Math.max(.24,w*1.48):w;
  if(!stool && !fruit) roots(x,y,z,trunk);
  if((detail || fruit) && !stool && !pollard) {
    const lean=h*(fruit?.046:.029)*sin(phase*3);
    base[0]+=lean*cos(phase);base[2]+=lean*sin(phase);
    top[0]+=lean*cos(phase+.56)*1.64;top[2]+=lean*sin(phase+.56)*1.64;
  }
  surface(39);
  if(pollard) {
    // Knob left by repeated cutting, with the rods all breaking from it.
    ring(x,y-.45,z,trunk*1.15,fork+.33,trunk*.96,bark,7);
    ring(x,y+fork-.26,z,trunk*.94,.37,trunk*1.59,bark,7);
    ring(x,y+fork+.11,z,trunk*1.59,.18,trunk*.84,tint(bark,1.16),7);
  } else if(!stool) {
    const foot=[x,y-(detail?.37:.75),z];
    if(detail || fruit) {
      stem(foot,base,top,trunk,phase,bark,detail?9:6,fruit && x>108 && x<162 && z< -170 && z> -224);
    } else {
      for(let i=0;i<4;i++) tri(step(foot,phase+i*TAU/4,trunk*1.32,0),
        step(foot,phase+(i+1)*TAU/4,trunk*1.32,0),top,bark);
    }
  }
  if(!stool && !pollard) crownForks(kind,base,top,phase,h,w,bark,detail||fruit);
  const kindId=stool?3:fruit||kind==='cherry'?4:0;
  const crownHeight=trail?.68:kind==='oak'||kind==='apple'?.73:.76;
  plume([x,y+crownHeight*h,z],phase,r*1.64,h*(1-crownHeight)*2.1,tint(hue,1.04),leaf,kindId);
  for(let i=0;i<count;i++) {
    const f=(i+.7*rng())/count,a=phase+i*2.4+.33*rng();
    const start=pollard || stool?base:mix(base,top,f*.64);
    const reach=r*(.58+.32*rng())*(1-(kind==='hornbeam'||kind==='pear'?.57:.37)*f*f);
    const lift=(h-fork)*(.34+.4*f+.085*rng()+(pollard?.1:0));
    const end=step(base,a,reach,lift);
    const bend=step(start,a+(rng()-.5)*.87,reach*(pollard?.23:.51),
      (end[1]-start[1])*profile.bend);
    if(!stool) shoot(kind,end,h,a,y,leaf);
    const thick=trunk*(pollard?.23:.52-.28*f);
    if(!stool && !stand) {
      const span=h*(.081+.039*sin(a*3.7)+.035*(1-f));
      twigSpray(kind,end,a,span,thick*.31,bark,detail);
    }
    if(detail || fruit || pollard) {
      limb(start,bend,thick,thick*.59,bark,detail?4:3);
      if(detail) limb(bend,end,thick*.59,thick*.17,bark,3);
      else twig(bend,end,a+1.57,thick*.61,bark);
      for(const side of [-1,1]) {
        const tip=step(end,a+side*1.36,r*.28,h*(trail?-.14:.1));
        const joint=mix(bend,end,.52+side*.13);
        const rounded=detail && !stool && (i<5 || side*sin(a)>0);
        const split=rounded
          ?sideLimb(kind,joint,tip,thick*.32,bark,a+side*1.36)
          :mix(joint,tip,.52);
        if(!rounded)twig(joint,tip,a,thick*.29,bark);
        if(detail && !stool) twigSpray(kind,tip,a+side*1.36,h*.074,thick*.19,bark);
        if(detail || fruit) {
          const shoot=step(split,a+side*.66,r*.22,h*(trail?-.089:.063));
          twig(split,shoot,a+1.41,thick*.16,bark);
          if(detail && !stool)twigSpray(kind,shoot,a+side*.66,h*.053,thick*.11,bark);
          if(fruit && f<.71) {
            // Thin pendulous fruiting wood below the lateral, with
            // smaller sprays that break up the underside of the crown.
            const whip=step(joint,a+.59*side,.46*r,-.084*h);
            const spur=step(whip,a+side*1.33,.16*r,-.036*h);
            twig(joint,whip,a+1.49,thick*.29,bark);
            twig(whip,spur,a,thick*.14,bark);
            // Short fruiting spurs along the older, bowed wood.
            for(let k=0;k<3;k++){
              const foot=mix(joint,whip,.32+.24*k);
              const t=a+side*(k%2?1.74:-.73);
              const knuckle=step(foot,t,.038*r,h*(.026+.009*sin(a+2*k)));
              twig(foot,knuckle,t+1.57,thick*.17,bark);
              twig(knuckle,step(knuckle,t+.67,.027*r,.019*h),t,thick*.09,bark);
            }
            spray(...spur,.52*r,.13*h,tint(hue,.88+.09*side),a+side*1.07,.31*side,kindId,leaf);
          }
          if(!trail) {
            const col=tint(hue,.83+.33*f+.102*side);
            spray(...tip,r*(.51+.08*side),h*(.148+.031*cos(a)),col,a+side*.66,
              side*(.38+.47*sin(i)),kindId,leaf);
          }
        }
      }
    } else if(stand) {
      // Two crossed ribbons per bough, with the three leader forks above.
      twig(start,end,a,thick,bark);
      twig(start,end,a+1.57,thick,bark);
    } else {
      const knee=stool?mix(start,end,.57):bend;
      if(!stool) limb(start,knee,thick,thick*.57,bark,3);
      else {twig(start,knee,a+1.57,thick,bark);twig(start,knee,a,thick,bark);}
      if(!stool) twig(knee,end,a,thick*.56,bark);
      twig(knee,end,a+1.57,thick*.62,bark);
      if(i<3 || !stool){
        const side=step(end,a+1.38,r*.36,h*.09);
        twig(knee,side,a,thick*.46,bark);
        if(!stool){
          twigSpray(kind,side,a+1.38,h*.093,thick*.21,bark);
          const fork=step(mix(knee,end,.64),a-1.16,r*.42,h*(trail?-.09:.08));
          twig(knee,fork,a+1.42,thick*.42,bark);
          twigSpray(kind,fork,a-1.16,h*.105,thick*.2,bark);
        }
      }
    }
    const col=tint(hue,.74+.32*f+.21*rng());
    const width=r*(detail?1.32:1.79)*(.88+.28*rng());
    const height=h*(trail?.32:kind==='oak'||kind==='apple'?.33:.42)*(.84+.21*rng());
    if(detail || fruit || pollard || i===0) plume(end,a+1.57,width,height,col,leaf,kindId);
    else {
      spray(...end,width,height,col,a+1.57,.25,kindId,leaf);
      spray(...end,width*.91,height*1.06,tint(col,.93),a,-.27,kindId,leaf);
    }
    if(trail) for(let j=0;j<3;j++) {
      const drop=Math.min(end[1]-y-.48,h*(.21+.26*rng()));
      const arm=a+(j-1)*1.51;
      const joint=step(end,arm,r*.32,drop*.074);
      twig(end,joint,arm+1.57,thick*.31,bark);
      twig(joint,step(joint,arm,r*.063,-drop*.91),arm,thick*.113,bark);
      const p=step(joint,arm,r*.032,-drop*.48);
      spray(...p,r*(.48+rng()*.42),drop*1.32,tint(col,.86+.27*rng()),a+1.24+j*.36,.11,2,leaf);
    }
  }
  surface(0);
}
