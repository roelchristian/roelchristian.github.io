import {buildSeePlan} from './seePlan.js';
import {buildSeeFurniture} from './seeFurniture.js';
// Seehaus, XXXVII–XXXIX. u runs south, v west. Heights in metres
// above the principal floor, with the terrace a step below the sill.
import {lantern,roomAt} from './illumination.js';
import {box,ring,quad,tri,tint,surface,randomStream} from './mesh.js';
import {house,toHill} from './grounds.js';
import {carveBasRelief} from './sarnRelief.js';

const ivory=0xf6eacc,cream=0xead6b1,stone=0xd8c7a8,base=0xb5a289;
const lead=0x54514d,bronze=0x42534b,green=0x425b4c,oak=0x835637,brass=0xb38b4c;
const signs=[-1,1],piers=[-4.98,-1.66,1.66,4.98];
function pt(u,y,v) {
  const [x,z]=toHill(u,v);
  return [x,house.floor+y,z];
}
const block=(u,y,v,w,h,d,c)=>box(...pt(u,y,v),w,h,d,c,house.angle);
const cylinder=(u,y,v,r,h,rt,c,n=10)=>ring(...pt(u,y,v),r,h,rt,c,n);

// Local façade coordinates. Positive depth projects from the wall.
function face(v,sign,flank=false) {
  const p=(a,y,d)=>flank?pt(v+sign*d,y,a):pt(a,y,v+sign*d);
  const trim=(a,y,d,w,h,t,c)=>box(...p(a,y,d),flank?t:w,h,flank?w:t,c,house.angle);
  const panel=(a,y,d,w,h,c)=>quad(p(a-w/2,y,d),p(a+w/2,y,d),p(a+w/2,y+h,d),p(a-w/2,y+h,d),c);
  return {p,trim,panel};
}

// Build masonry between openings. The rustication ends at each reveal
// so that it never appears as a line across a view from the bedrooms.
function wall({trim,panel},centre,width,height,bays,joints=true) {
  const pier=(l,r,b,t)=>{
    if(r<=l || t<=b) return;
    const x=(l+r)/2,w=r-l;
    surface(26);
    trim(x,b,-.2,w,t-b,.4,cream);
    surface(16);
    if(joints) for(let i=0;i<12;i++) {
      const y=.2+i*.34;
      if(y<b || y+.03>t) continue;
      panel(x,y,.009,w,.018,0xbfaa8c);
      panel(x,y+.018,.009,w,.012,ivory);
    }
    if(b<=0) {
      trim(x,-.2,.06,w,.192,.12,base);
      if(t>.2) trim(x,.1,.048,w,.1,.096,ivory);
    }
  };
  let edge=centre-width/2;
  for(const [x,y,w,h] of bays) {
    const l=x-w/2,r=x+w/2;
    pier(edge,l,-.18,height);
    pier(l,r,-.18,y);
    pier(l,r,y+h,height);
    edge=r;
  }
  pier(edge,centre+width/2,-.18,height);
}

function lining({trim,panel},x,y,w,h,window,port) {
  const frame=port?oak:ivory, r=w/2;
  surface(17);
  for(const s of signs) {
    trim(x+s*(r+.052),y,-.427,.11,h,.06,frame);
    trim(x+s*(r+.008),y,-.454,.024,h,.03,stone);
    trim(x+s*(r-.015),y,-.175,.032,h,.45,frame);
  }
  trim(x,y+h,-.424,w+.27,.114,.077,frame);
  trim(x,y+h+.092,-.447,w+.33,.035,.112,stone);
  if(window) trim(x,y-.064,-.224,w+.29,.066,.544,ivory);
  else trim(x,-.061,-.216,w,.066,.49,stone);
}

// Park each leaf at a right angle on the outer hinge. The fixed lights
// over the oak doors stay in the wall. The French lights turn with the wood.
function openLeaves({trim},x,w,h,port) {
  const r=w/2, top=port?2.4:h, foot=port?top:.58;
  surface(17);
  if(port) {
    for(const s of signs) trim(x+s*(r-.034),top,.085,.068,h-top,.065,oak);
    trim(x,top,.085,.068,h-top,.065,oak);
    for(const y of [top,h-.06]) trim(x,y,.085,w,.06,.065,oak);
  }
  for(const s of signs) {
    const u=x+s*(r-.018), mid=.08+r/2;
    trim(u,.014,mid,.066,foot-.014,r,oak);
    if(!port) {
      for(const d of [.12,r+.04]) trim(u,foot,d,.064,h-foot,.08,ivory);
      for(const y of [foot,.28*h,.54*h,.78*h,h-.06])
        trim(u,y,mid,.055,.053,r-.08,ivory);
    }
    for(const k of signs) {
      for(const [b,t] of (port?[[.09,.53],[.64,2.3]]:[[.09,.5]])) {
        trim(u+k*.039,b,mid,.014,t-b,r-.13,0x593e2d);
        trim(u+k*.05,b+.029,mid,.012,t-b-.058,r-.19,0xb58a61);
        trim(u+k*.061,b+.062,mid,.012,t-b-.124,r-.25,0x835736);
      }
      surface(18);
      trim(u+k*.038,.026,mid,.014,.056,r-.055,0x917246);
      trim(u+k*.045,1.01,r+.027,.031,.246,.063,brass);
      trim(u+k*.078,1.178,r-.019,.052,.038,.15,brass);
      surface(17);
    }
    for(const y of [.19,top/2,top-.24]) trim(u,y,.066,.087,.145,.052,bronze);
  }
}

function opening(f,x,y,w,h,rnd,kind='sash') {
  const {p,trim,panel}=f, clear=y<4;

  const window=kind==='sash',port=kind==='oak', door=!window, r=w/2;
  if(clear) lining(f,x,y,w,h,window,port);
  // Shadow in the reveal, followed by the casements and outer stonework.
  surface(16);
  if(!clear) panel(x,y,.025,w+.17,h+.05,0x483d31);
  for(const s of signs) {
    const edge=x+s*(r+.083);
    trim(edge,y,.082,.134,h+.068,.163,stone);
    panel(edge,y,.169,.095,h+.068,ivory);
  }
  trim(x,y+h+.022,.09,w+.32,.13,.19,ivory);
  trim(x,y+h+.15,.134,w+.445,.095,.283,stone);
  panel(x,y+h+.166,.281,w+.45,.055,ivory);
  trim(x,y-(door?.119:.155),.153,w+.45,door?.119:.12, .315,stone);
  if(window) {
    panel(x,y-.071,.316,w+.475,.043,ivory);
    panel(x,y-.147,.317,w+.39,.025,0xa7967d);
    // The narrow return under the drip and two stone brackets.
    for(const k of signs) {
      const a=x+k*(r-.048);
      trim(a,y-.268,.103,.134,.119,.192,stone);
      panel(a,y-.266,.201,.098,.11,ivory);
    }
  }

  const foot=port?2.40:door?.58:y;
  const room=port?52:roomAt(p(x,y,0),.45);
  surface(15,room);
  const glass=tint(0x34494a,.75+.42*rnd());
  if(!clear) panel(x,foot,.054,w,h+y-foot,glass);
  // Match the existing four tiers, behind the outer light but ahead of
  // the linen blind. No extra tinted sheet across the lake prospect.
  if(clear && window) {
    surface(245,room);
    for(const side of signs) {
      panel(x+side*(r-.058),y,-.152,.061,h,ivory);
      panel(x+side*(r-.072),y+h*.54,-.167,.069,.063,brass);
    }
    trim(x,y,-.129,.062,h,.046,ivory);
    for(const t of [0,.28,.54,.78,1]) {
      const height=t===0||t===1?.061:t>.7?.054:.026;
      panel(x,y+Math.min(h-height,h*t),-.154,w-.065,height,ivory);
    }
    panel(x+.016,y+h*.46,-.169,.031,.108,brass);
  }
  // Recessed linen shades are drawn to different drops. Leave the
  // lower panes clear for looking out from the principal rooms.
  if(window && clear && Math.sin(13*x+w*31)>.04) {
    const drop=.13+.18*(1+Math.sin(x*17.83));
    surface(0);
    panel(x,y+h-drop,-.24,w-.06,drop,0xd2c4a7);
    panel(x,y+h-drop+.039,-.234,w-.06,.018,0xbbaa91);
    panel(x,y+h-drop-.017,-.23,w-.06,.023,oak);
  }
  if(window && rnd()>.34) {
    surface(clear?0:15,room?room+60:0);
    const spread=w*(.15+.18*rnd());
    for(const s of signs) {
      const fold=(f,t)=>p(x+s*(r-spread*f),y+h*t,clear?-.32:.067);
      for(let i=0;i<4;i++) {
        const a=i/4,b=a+.25,c=i%2?0x777568:0x969283;
        quad(fold(a*.69,0),fold(b*.69,0),fold(b*.45,.35),fold(a*.45,.35),c);
        quad(fold(a*.45,.35),fold(b*.45,.35),fold(b,1),fold(a,1),c);
      }
    }
  }
  surface(17);
  if(door) openLeaves(f,x,w,h,port);
  else {
    const frame=0xeee3c7;
    for(const s of signs) panel(x+s*(r-.032),foot,.098,.066,y+h-foot,frame);
    for(const t of [foot,y+h-.06]) panel(x,t,.103,w,.06,frame);
    for(const t of [.28,.54,.78]) panel(x,y+h*t,.112,w,t>.7?.076:.031,frame);
    trim(x,foot,.113,.078,y+h-foot,.05,frame);
    panel(x,foot,.142,.019,y+h-foot,0xb7a787);
    // Hinged, folded shutters. One angled face per louvre catches the sun.
    for(const s of signs) {
      const a=x+s*(r+.31);
      const paint=tint(green,.99+.078*Math.sin(x*6+s));
      trim(a,y,.088,.272,h,.098,paint);
      for(const k of signs) panel(a+k*.121,y,.177,.027,h,tint(paint,1.24));
      const n=Math.round((h-.14)/.135);
      for(let j=0;j<n;j++) {
        const t=y+.062+j*(h-.14)/n;
        quad(p(a-.101,t,.173),p(a+.101,t,.173),p(a+.101,t+.1,.142),
             p(a-.101,t+.1,.142),tint(paint,1.41+.09*Math.cos(5*j+x)));
      }
      panel(a,y+h*.48,.178,.267,.059,paint);
      for(const t of [.11,h-.16]) {
        panel(a,y+t,.18,.26,.035,bronze);
        panel(a-s*.131,y+t-.032,.185,.024,.102,lead);
        panel(a+s*.078,y+t+.008,.186,.014,.016,base);
      }
    }
  }
  surface(16);
}

function cornice(f,centre,w,y) {
  for(const [offset,d,h,c] of [[-.51,.085,.10,ivory],[-.41,.063,.21,base],
      [-.21,.19,.10,stone],[-.11,.38,.16,ivory],[.05,.49,.075,lead]])
    f.trim(centre,y+offset,d/2-.008,w+d*2,h,d+.02,c);
  const n=Math.round(w/.42);
  for(let j=0;j<n;j++)
    f.trim(centre+w*((j+.5)/n-.5),y-.41,.11,.127,.205,.11,stone);
}

function wingBays(centre,flank,west) {
  const positions=flank?[2.76,7.95,12.73,17.8].map(i=>[10.4-i,1.38]):
    west?[7.47,10.18,13.87,16.75,20.45,23.19].map(i=>[i,1.4]):
    [[7.42,1.13],[12.08,1.22],[15.91,.90],[18.59,1.16],[22.76,1.32]];
  return positions.map(([a,width])=>{
    const x=centre<0?-a:a, pantry=x===-7.42, high=a===15.91;
    return [x,pantry?0:high?1.46:.82,width,pantry?3.3:high?1.84:2.48,pantry?'oak':'sash'];
  });
}

function facade(f,centre,w,rnd,flank,west=false) {
  const {p,panel,trim}=f;
  surface(16);
  const bays=wingBays(centre,flank,west);
  wall(f,centre,w,3.86,[...bays].sort((a,b)=>a[0]-b[0]));
  for(const [h,d,t,col] of [[4.08,.13,.16,stone],[4.31,.071,.08,ivory]])
    trim(centre,h,d/2,w+.13,t,d,col);
  for(const s of signs) {
    const a=centre+s*(w/2-.35);
    trim(a,.2,.054,.555,6.54,.098,ivory);
    for(let j=1;j<=11;j++) panel(a,.2+j*.34,.108,.565,.025,base);
    if(!flank) {
      const u=centre+s*(w/2-.08);
      surface(18);
      ring(...p(u,west?.016:-.64,.225),.066,west?7.014:7.67,.066,bronze,8);
      for(const h of [.32,2.11,4.23,6.55])
        ring(...p(u,h,.225),.087,.065,.087,lead,8);
      ring(...p(u,6.99,.225),.08,.25,.166,bronze,8);
      ring(...p(u,7.20,.225),.179,.065,.18,lead,8);
      trim(u,7.203,.338,.194,.084,.27,bronze);
      // Swept shoe with a dark mouth just above the splash block.
      const y=west?.03:-.645;
      trim(u,y,.281,.147,.14,.226,bronze);
      panel(u,y+.012,.396,.112,.091,0x302f27);
      if(!west) trim(u,-.83,.429,.39,.117,.55,stone);
      surface(16);
    }
  }
  cornice(f,centre,w,7.25);
  for(const [x,y,width,h,kind] of bays) {
    opening(f,x,y,width,h,rnd,kind);
    opening(f,x,4.87,flank?1.11:west?1.04:Math.min(width,1.02),1.45,rnd);
  }
}

// Four hipped pitches meet a lead-lined flat. The two light courts
// continue through the roof at the precise positions in XXXVII.
function hip(x,y,w,d,rise,top,rnd) {
  const foot=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
  const rows=Math.round(rise/.225);
  surface(29);
  for(let i=0;i<4;i++) {
    const corner=(j,t)=>foot[j].map((a,k)=>a+(top[j][k]-a)*t);
    const j=(i+1)%4;
    const at=(f,t,dy=0)=>{
      const [a,b]=corner(i,t),[u,v]=corner(j,t);
      return pt(x+a+(u-a)*f,y+rise*t+dy,b+(v-b)*f);
    };
    for(let n=0;n<rows;n++) {
      const t=n/rows,to=(n+1)/rows;
      const [a,b]=corner(i,t),[c,e]=corner(j,t);
      const count=Math.ceil(Math.hypot(c-a,e-b)/1.76);
      for(let k=0;k<count;k++) {
        const l=k/count,r=(k+1)/count;
        quad(at(l,t),at(r,t),at(r,to,.014),at(l,to,.014),tint(0x625f59,.95+.09*rnd()));
      }
      if(n) quad(at(0,t),at(1,t),at(1,t,.015),at(0,t,.015),0x443f3b);
    }
    const dx=top[i][0]-foot[i][0],dz=top[i][1]-foot[i][1],k=.105/Math.hypot(dx,dz);
    for(const s of signs) {
      const lip=t=>{const [a,b]=corner(i,t);return pt(x+a+s*dz*k,y+t*rise-.01,b-s*dx*k)};
      quad(at(0,0,.066),at(0,1,.066),lip(1),lip(0),lead);
    }
  }
}

function wingRoof(sign,rnd) {
  const x=sign*15.375;
  const a=sign===1?-6.32:-4.45,b=sign===1?4.45:6.32;
  hip(x,7.375,21.27,21.82,3.405,[[a,-4.61],[b,-4.61],[b,5.12],[a,5.12]],rnd);
  const well=sign*11.15;
  // Soffit behind the gutter. The short returns overhang the loggia.
  block(x,7.302,0,21.28,.073,21.83,lead);
  // The shallow recessed flat returns neatly to each lead curb.
  surface(29);
  for(const [l,r,u,v] of [[x+a,x+b,-4.61,0],[x+a,x+b,4.8,5.12],
      [x+a,well-1.8,0,4.8],[well+1.8,x+b,0,4.8]]) {
    if(r>l) block((l+r)/2,10.59,(u+v)/2,r-l,.19,v-u,lead);
  }
  surface(16);
  block(well,7.375,2.4,3.6,.02,4.8,0x433d33);
  for(const s of signs) {
    block(well+s*1.89,7.25,2.4,.18,3.68,5.16,stone);
    block(well,7.25,2.4+s*2.49,3.6,3.68,.18,stone);
    block(well+s*1.89,10.93,2.4,.22,.067,5.16,lead);
    block(well,10.93,2.4+s*2.49,3.6,.067,.22,lead);
  }
}
function chimney(x,z,top) {
  surface(16);
  block(x,7.26,z,.7,top-7.26,.67,cream);
  block(x,top-.28,z,.715,.16,.68,base);
  block(x,top-.436,z,.782,.058,.752,ivory);
  for(const h of [top-.39,top-.12]) block(x,h,z,.88,.12,.85,stone);
  for(const s of signs) {
    cylinder(x+s*.18,top,z,.137,.29,.117,0xa9674d);
    cylinder(x+s*.18,top+.23,z,.14,.075,.14,0xae775b);
    cylinder(x+s*.18,top+.305,z,.107,.004,.107,0x342d27);
  }
}

// Three open arches. Each archivolt returns across the depth of its soffit.
function arcade(x) {
  const t=(j,r,d)=>pt(x+r*Math.cos(j*Math.PI/30),2.91+r*Math.sin(j*Math.PI/30),d);
  for(let j=0;j<30;j++) {
    const a=t(j,1.27,10.4),b=t(j+1,1.27,10.4);
    for(const v of [9.62,10.4]) {
      const c=t(j,1.27,v),e=t(j+1,1.27,v);
      quad(c,e,[e[0],house.floor+4.52,e[2]],[c[0],house.floor+4.52,c[2]],cream);
    }
    quad(a,b,t(j+1,1.27,9.62),t(j,1.27,9.62),stone);
    for(const [r,R,d,D,c] of [[1.27,1.27,10.4,10.55,stone],[1.27,1.5,10.55,10.55,ivory],
        [1.5,1.55,10.55,10.59,stone],[1.55,1.55,10.59,10.4,base]])
      quad(t(j,r,d),t(j+1,r,d),t(j+1,R,D),t(j,R,D),j%4<2?c:tint(c,.93));
  }
  // Separate voussoirs, keystone and a stepped impost.
  for(let i=2;i<30;i+=2) {
    const cut=(k,r)=>t(i+k,r,10.555);
    quad(cut(0,1.27),cut(.057,1.27),cut(.057,1.49),cut(0,1.49),0xa9977e);
  }
  block(x,4.115,10.5,.225,.41,.32,stone);
  block(x,4.41,10.551,.346,.098,.29,ivory);
  block(x,4.158,10.583,.128,.255,.208,ivory);
}

const porchBays=west=>west?[-3.32,0,3.32].map(u=>[u,0,1.79,3.2,'french']):
    [[-3.6,.78,1.03,2.32],[0,0,1.95,3.17,'oak'],[3.6,.78,1.03,2.32]];

// Only the principal floor has open reveals in the shell. Keep these
// out of the opaque mesh so the rooms and landscape show through.
export function buildSeeGlass() {
  surface(22);
  const glaze=(f,bays)=>{
    for(const [x,y,w,h,kind] of bays) {
      if(kind==='french') {
        for(const s of signs) {
          const p=(y,d)=>f.p(x+s*(w/2-.018),y,d);
          const end=w/2+.04;
          quad(p(.61,.12),p(.61,end),p(h-.03,end),p(h-.03,.12),0x58685e);
        }
        continue;
      }
      const bottom=kind==='oak'?2.4:y;
      f.panel(x,bottom+.03,.074,w-.073,y+h-bottom-.06,0x58685e);
    }
  };
  for(const s of signs) {
    for(const t of signs) glaze(face(10.4*t,t),wingBays(s*15.375,false,t>0));
    glaze(face(25.5*s,s,true),wingBays(0,true,false));
    glaze(face(6.4*s,s),porchBays(s>0));
  }
  surface(0);
}

function hangingLight(u,v) {
  // A six-sided lantern suspended from a recessed ceiling panel.
  surface(18);
  cylinder(u,5.031,v,.09,.08,.16,bronze);
  cylinder(u,4.31,v,.021,.74,.021,bronze);
  cylinder(u,4.13,v,.30,.20,.055,bronze,6);
  cylinder(u,4.117,v,.30,.042,.30,brass,6);
  surface(2,lantern(pt(u,3.865,v),.26));
  cylinder(u,3.61,v,.184,.511,.264,0xceb781,6);
  surface(18);
  cylinder(u,3.51,v,.049,.107,.205,bronze,6);
  cylinder(u,3.416,v,.018,.107,.073,brass,6);
  for(let i=0;i<6;i++) {
    const c=Math.cos(i*Math.PI/3),s=Math.sin(i*Math.PI/3);
    const edge=(r,h,w)=>pt(u+c*r-s*w,h,v+s*r+c*w);
    quad(edge(.19,3.604,-.014),edge(.19,3.604,.014),edge(.27,4.122,.014),edge(.27,4.122,-.014),bronze);
  }
}

// The dark stone fillets and diamonds are flush with the paving. A
// separate field under each bay keeps the openings legible at dusk.
function pavement(side) {
  const p=(x,v)=>pt(x,-.117,side*v);
  surface(16);
  const border=0x635e50;
  for(const u of [-3.32,0,3.32]) {
    for(const i of signs) {
      const a=u+i*1.42,b=a-i*.042;
      quad(p(a,6.83),p(b,6.83),p(b,9.27),p(a,9.27),border);
      const c=8.05+i*1.22,d=c-i*.042;
      quad(p(u-1.378,c),p(u+1.378,c),p(u+1.378,d),p(u-1.378,d),border);
    }
    for(let j=-2;j<=2;j++) for(let k=-2;k<=2;k++) {
      const x=u+j*.545,v=8.05+k*.456,r=.075;
      quad(p(x-r,v),p(x,v+r),p(x+r,v),p(x,v-r),j===0&&k===0?0x8a4b3c:border);
    }
  }
}

// Continuous masonry above the capitals closes the space between
// adjoining arch rings. A small shell boss occupies each spandrel.
function spandrel(u,v) {
  surface(26);
  block(u,2.91,v,.78,1.61,.78,cream);
  surface(16);
  const p=(i,r,d)=>pt(u+r*Math.cos(i*Math.PI/9),4.078+r*Math.sin(i*Math.PI/9),10.4+d);
  for(let i=0;i<18;i++) {
    quad(p(i,.324,.012),p(i+1,.324,.012),p(i+1,.279,.063),p(i,.279,.063),stone);
    quad(p(i,.279,.063),p(i+1,.279,.063),p(i+1,.234,.039),p(i,.234,.039),ivory);
    tri(p(i,.239,.038),p(i+1,.239,.038),p(0,0,.042),base);
    if(i%2===0) {
      const root=p(i,.034,.131),tip=p(i,.219,.051);
      tri(root,p(i-.73,.138,.076),tip,stone);
      tri(root,p(i+.73,.138,.076),tip,ivory);
    }
  }
}

function loggia(s,rnd) {
  const west=s===1,v=s*10.01;
  const back=face(s*6.4,s),front=face(s*10.4,s);
  surface(16);
  pavement(s);
  const bays=porchBays(west);
  wall(back,0,10.5,5.51,bays,false);
  block(0,4.52,v,10.5,1.36,.78,cream);
  block(0,5.24,s*8,10.5,.55,3.25,cream);
  for(const u of piers) {
    block(u,-.12,v,west?.78:.60,west?3.03:4.64,.78,ivory);
    if(west) spandrel(u,v);
    const h=west?2.91:4.47;
    for(const [y,w,t] of [[-.12,.92,.34],[.22,.83,.13],[h-.43,.83,.12],[h-.25,.89,.19],[h-.06,.98,.09]])
      block(u,y,v,w,t,Math.max(.84,w),stone);
    for(const dx of [-.21,-.12,.12,.21])
      front.panel(u+dx,.41,.004,.016,h-.9,base);
  }
  for(const [a,y,w,h,kind] of bays) {
    const u=Math.sign(a)*3.32;
    if(west) arcade(u);
    opening(back,a,y,w,h,rnd,kind);
    // Recessed ceiling panels above the walk.
    block(u,5.16,s*8.03,3.29,.085,3.18,stone);
    block(u,5.13,s*8.03,2.98,.042,2.86,ivory);
    block(u,5.11,s*8.03,2.72,.022,2.61,cream);
  }
  front.trim(0,4.62,.062,10.55,.17,.145,ivory);
  front.trim(0,4.856,.04,10.5,.036,.084,base);
  cornice(front,0,10.6,5.91);
  if(west) {
    // Small side lights leave the central lake vista entirely open.
    for(const side of signs) hangingLight(side*3.32,8.03);
    surface(16);
    for(const x of [-3.32,0,3.32]) {
      for(const s of signs) for(const a of [.48,.78,1.08,1.38])
        front.panel(x+s*a,5.107,.02,.196,.024,stone);
      for(let i=0;i<8;i++) {
        const t=i*Math.PI/4;
        const q=(a,r,d)=>pt(x+Math.cos(a)*r,5.12+Math.sin(a)*r,10.4+d);
        quad(q(t,.035,.106),q(t-.31,.103,.075),q(t,.193,.028),q(t+.31,.103,.075),ivory);
      }
    }
    return;
  }
  for(const x of [-4.12,-3.32,-2.52,2.52,3.32,4.12]) {
    const rim=i=>pt(x+.154*Math.cos(i*Math.PI/7),5.08+.154*Math.sin(i*Math.PI/7),-10.421);
    for(let i=0;i<14;i++) tri(rim(i),rim(i+1),pt(x,5.08,-10.57),ivory);
  }
  hangingLight(0,-8.03);
  surface(16);
  // Shallow central pediment above the carriage steps.
  const peak=pt(0,6.75,-10.94);
  tri(pt(-2.58,5.96,-10.94),pt(2.58,5.96,-10.94),peak,ivory);
  tri(pt(-2.08,6.03,-10.955),pt(2.08,6.03,-10.955),pt(0,6.6,-10.955),stone);
  for(const side of signs)
    quad(peak,pt(side*2.58,5.96,-10.94),pt(side*2.58,5.96,-9.27),pt(0,6.75,-9.27),lead);
  carveBasRelief((u,h,d)=>pt(u*.00093,5.81+h*.00093,-10.959-d*.0037),ivory);
}

function terrace() {
  surface(27);
  block(0,-2.15,0,51.02,2.02,20.81,base);
  block(0,-2.15,12.8,51,1.86,4.8,base);
  surface(28);
  block(0,-.29,12.8,51.01,.17,4.81,stone);
  for(const s of signs) block(0,-.13,s*8.395,10.5,.01,4.01,ivory);
  surface(16);
  block(0,-.29,15.2,51.06,.14,.18,ivory);
  for(const s of signs) block(25.44*s,-.29,12.75,.15,.14,4.73,ivory);
  // A narrow inset rule follows the promenade between the fronts and rail.
  for(const s of signs) for(const d of [12.53,14.24]) {
    const p=(u,v)=>pt(s*u,-.117,v);
    quad(p(5.35,d),p(24.96,d),p(24.96,d+.046),p(5.35,d+.046),0x97866e);
  }
  const stair=(u,v,w,d,n,flank=false)=>{
    for(let j=0;j<n;j++) {
      const h=.69*(n-j)/n;
      const a=flank?u+(j+.5)*d:u,b=flank?v:v+Math.sign(v)*(j+.5)*d;
      block(a,-1.26,b,flank?d:w,h+.38,flank?w:d,base);
      block(a,h-.88,b,flank?d+.053:w+.042,.07,flank?w+.042:d+.053,ivory);
      // Jointed sandstone, with an undercut shadow beneath each nose.
      const at=(x,t,y)=>flank?pt(a+t,h-.81+y,b+x):pt(a+x,h-.81+y,b+Math.sign(v)*t);
      const lip=d/2+.027;
      quad(at(-w/2,lip,-.069),at(w/2,lip,-.069),at(w/2,lip,-.052),at(-w/2,lip,-.052),base);
      const count=Math.ceil(w/1.4);
      for(let k=1;k<count;k++) {
        const x=w*((k+(j%2?.23:-.23))/count-.5);
        quad(at(x,-d/2,.002),at(x+.009,-d/2,.002),at(x+.009,lip,.002),at(x,lip,.002),base);
        quad(at(x,lip,0),at(x+.009,lip,0),at(x+.009,lip,-.052),at(x,lip,-.052),base);
      }
    }
  };
  stair(0,15.2,10.45,2.15/6,6);
  stair(25.5,12.8,4.75,2.15/5,5,true);
  stair(0,-10.4,10.4,2.3/5,5);
  stair(-7.42,-10.4,1.92,.32,4);
  for(const s of signs) {
    parapet(s);
    // Wheel guards and iron boot scrapers to either side of the porch.
    surface(16);
    block(s*5.12,-.87,-12.48,.38,.46,.41,stone);
    cylinder(s*5.12,-.41,-12.48,.18,.14,.077,ivory,8);
    surface(18);
    for(const x of [-.204,.204]) block(s*1.23+x,-.13,-7.29,.036,.221,.036,lead);
    block(s*1.23,.05,-7.29,.482,.054,.026,bronze);
  }
}

// The low, open stone rail stops beside the six central treads.
// Each spindle is turned from one continuous profile without end caps.
function parapet(side) {
  const v=15.065, start=5.54, step=4.91;
  surface(16);
  for(let i=0;i<=4;i++) {
    const u=side*(start+i*step);
    for(const [y,w,h,c] of [[-.13,.531,.156,base],[.026,.44,.666,stone],
      [.692,.493,.068,base],[.76,.565,.094,ivory],[.854,.447,.04,stone]])
      block(u,y,v,w,h,w,c);
    if(!i || i===4) {
      for(const [y,r,h,t,c] of [[.894,.184,.078,.144,base],[.972,.144,.095,.086,stone],
        [1.067,.092,.149,.23,stone],[1.216,.23,.076,.242,ivory],
        [1.292,.242,.091,.105,stone],[1.383,.105,.12,.015,ivory]])
        cylinder(u,y,v,r,h,t,c,12);
    }
    if(i===4) break;
    for(const [y,w,h,c] of [[-.13,.31,.154,base],[.024,.263,.055,stone],
      [.634,.269,.072,stone],[.706,.34,.081,ivory]])
      block(u+side*step/2,y,v,step-.42,h,w,c);
    // Scribed coping joints return down the two faces of the parapet.
    for(const k of [1,2,3]) {
      const a=u+side*k*step/4;
      const p=(x,y,z)=>pt(a+x,y,v+z);
      quad(p(0,.789,-.17),p(.01,.789,-.17),p(.01,.789,.17),p(0,.789,.17),base);
      for(const t of [-.171,.171])
        quad(p(0,.706,t),p(.01,.706,t),p(.01,.789,t),p(0,.789,t),base);
    }
    for(let j=0;j<13;j++) {
      const x=u+side*(.22+(j+.5)*(step-.44)/13);
      let last;
      for(const [h,r,c] of [[.077,.109,base],[.134,.109,stone],[.211,.082,base],
        [.331,.118,stone],[.54,.047,ivory],[.581,.094,stone],[.635,.094,ivory]]) {
        const row=Array.from({length:6},(_,k)=>pt(x+r*Math.cos(k*Math.PI/3),h,v+r*Math.sin(k*Math.PI/3)));
        if(last) for(let k=0;k<6;k++) quad(last[k],last[(k+1)%6],row[(k+1)%6],row[k],c);
        last=row;
      }
    }
  }
}

export function buildSeehaus() {
  buildSeePlan();
  buildSeeFurniture();
  const rnd=randomStream(1888);
  terrace();
  surface(26);
  block(0,5.51,0,10.5,.33,12.8,cream);
  block(0,5.819,0,10.66,.166,21.2,stone);
  hip(0,5.985,10.9,21.8,2.545,[[-1.45,-.04],[1.45,-.04],[1.45,.04],[-1.45,.04]],rnd);
  block(0,8.508,0,3,.091,.18,lead);
  for(const s of signs) {
    const x=s*15.375;
    surface(26);
    // Keep the upper wing hollow so the returning flight can emerge
    // through the ceiling below, beneath the existing eaves.
    block(x,7.22,0,20.25,.10,20.8,cream);
    for(const side of signs) {
      block(x,3.86,side*10.36,20.25,3.36,.08,cream);
      block(x+side*10.085,3.86,0,.08,3.36,20.64,cream);
    }
    for(const side of signs) block(s*5.45,-.18,side*8.2,.4,4.04,3.6,cream);
    for(const side of signs) facade(face(side*10.4,side),x,20.25,rnd,false,side===1);
    facade(face(s*25.5,s,true),0,20.8,rnd,true);
    wingRoof(s,rnd);
    for(const [u,v,h] of [[11.16,5.71,11.70],[12.80,5.71,11.70],
        [21.08,-4.98,10.51],[23.98,-5.74,10.51]]) chimney(u*s,v,h);
    loggia(s,rnd);
  }
  // The central stack straddles the party wall. Carry its inner cheek
  // down to the smaller roof instead of leaving it clear of the slope.
  block(-5.02,5.83,2.85,.7,1.43,.67,cream);
  chimney(-5.02,2.85,9.54);
  surface(0);
}
