// Each profile describes the mature half-spread, the first fork and the
// turn of the lower scaffold branches. Heights come from the estate plans.
import {treeWind,tri,quad,ring,tint,randomStream,surface,TAU} from './mesh.js';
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
  hazel:    {bark:0x766048,leaf:0x78883e,spread:.42,fork:.02,bend:.64}
};
const {sin,cos}=Math;
const step=([x,y,z],a,d,v)=>[x+d*cos(a),y+v,z+d*sin(a)];
const mix=(p,q,t)=>p.map((v,i)=>v+t*(q[i]-v));

// Plan and side views both need foliage. Turn the lower sprays almost
// horizontal so one sees a broken ceiling from the saddle.
export function plume(p,a,width,height,col,leaf,kind=0) {
  spray(...p,width,height,col,a,.22,kind,leaf);
  spray(...p,width*.9,height*1.04,tint(col,.92),a+1.67,-.37,kind,leaf);
  spray(p[0],p[1]-.17*height,p[2],width*.95,width*.92,tint(col,.81),a+.47,1.27,kind,leaf);
}

// Twigs on outlying stands are tapered ribbons. At close quarters, turn
// two ribbons through the elbow and continue the fork on either side.
function twig(p,q,a,w,col) {
  const dx=cos(a)*w,dz=sin(a)*w;
  tri([p[0]-dx,p[1],p[2]-dz],[p[0]+dx,p[1],p[2]+dz],q,col);
}
function branch(p,q,a,w,col) {
  const u=cos(a)*w,v=sin(a)*w;
  for(const [dx,dz] of [[u,v],[-v,u]]) {
    quad([p[0]-dx,p[1],p[2]-dz],[p[0]+dx,p[1],p[2]+dz],
      [q[0]+dx*.48,q[1],q[2]+dz*.48],[q[0]-dx*.48,q[1],q[2]-dz*.48],col);
  }
}

// Silver fir and the blue-green park spruces keep a single uninterrupted
// leader. Old lower whorls sag on the spruces, then lift at the tips.
function conifer(x,y,z,h,w,detail,rng,spruce) {
  const hue=tint(spruce?0x42645a:0x355637,.83+.29*rng()),phase=TAU*rng();
  const count=detail?30:9;
  surface(39);
  ring(x,y-.5,z,w,h+.4,.012,0x594637,detail?7:4);
  for(let i=0;i<count;i++) {
    const t=(i+rng()*.64)/count,a=phase+i*2.4;
    const d=h*(spruce?.21:.18)*(1-.83*t)*(.8+.35*rng());
    const p=[x,y+h*((spruce?.12:.22)+(spruce?.83:.73)*t),z];
    const tip=step(p,a,d,d*(spruce?-.24+.46*t:.04+.21*t));
    const col=tint(hue,.73+.45*t+.21*rng());
    if(detail || i<5) twig(p,tip,a+1.57,w*(.24-.16*t),0x4c3c2d);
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
  treeWind(kind,y,h,()=>growTree(x,y,z,h,w,kind,detail,colour));
}

function growTree(x,y,z,h,w,kind,detail,colour) {
  const rng=randomStream(Math.round(x*9973+z*871)),leaf=70+Math.floor(rng()*10);
  if(kind==='fir' || kind==='spruce') return conifer(x,y,z,h,w,detail,rng,kind==='spruce');
  const profile=profiles[kind];
  const phase=TAU*rng(),r=h*profile.spread*(.85+.28*rng());
  const shade=colour===undefined?1:.84+((colour>>8)&255)/680;
  const bark=tint(profile.bark,.87+.23*rng()),hue=tint(profile.leaf,shade*(.86+.26*rng()));
  const stool=kind==='hazel',pollard=kind==='pollard',trail=kind==='willow';
  const fruit=kind==='apple' || kind==='pear';
  const fork=pollard?Math.min(2.45,h*.37):h*(profile.fork+.038*rng());
  const count=detail?10:5,base=[x,stool?y-.13:y+fork,z],top=[x,y+h*.93,z];
  const trunk=pollard?Math.max(.24,w*1.48):w;
  surface(39);
  if(pollard) {
    // Knob left by repeated cutting, with the rods all breaking from it.
    ring(x,y-.45,z,trunk*1.15,fork+.33,trunk*.96,bark,7);
    ring(x,y+fork-.26,z,trunk*.94,.37,trunk*1.59,bark,7);
    ring(x,y+fork+.11,z,trunk*1.59,.18,trunk*.84,tint(bark,1.16),7);
  } else if(!stool) {
    const foot=[x,y-(detail?.37:.75),z];
    if(detail || fruit) {
      ring(...foot,trunk,y+fork-foot[1],trunk*.76,bark,detail?8:5);
      ring(...base,trunk*.76,top[1]-base[1],.013,bark,5);
    } else {
      for(let i=0;i<4;i++) tri(step(foot,phase+i*TAU/4,trunk*1.32,0),
        step(foot,phase+(i+1)*TAU/4,trunk*1.32,0),top,bark);
    }
  }
  const kindId=stool?3:fruit?4:0;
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
    const thick=trunk*(pollard?.23:.52-.28*f);
    if(detail || fruit || pollard) {
      branch(start,bend,a,thick,bark);
      twig(bend,end,a+1.57,thick*.57,bark);
      twig(bend,end,a,thick*.5,bark);
      for(const side of [-1,1]) {
        const tip=step(end,a+side*1.36,r*.28,h*(trail?-.14:.1));
        twig(mix(bend,end,.62),tip,a,thick*.29,bark);
      }
    } else {
      twig(start,end,a+1.57,thick,bark);
      twig(start,end,a,thick,bark);
      if(i<3) twig(mix(start,end,.57),step(end,a+1.38,r*.36,h*.09),a,thick*.46,bark);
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
      const p=step(end,a+(j-1)*1.51,r*.32,-drop*.35);
      spray(...p,r*(.48+rng()*.42),drop*1.32,tint(col,.86+.27*rng()),a+1.24+j*.36,.11,2,leaf);
    }
  }
  surface(0);
}
