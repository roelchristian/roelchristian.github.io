// Plate XLV. Six lobes of low box around a taller central rose.
// The colours of the individual beds and the ironwork are conjectural.
import {box,ring,tri,quad,randomStream,tint,surface,TAU,unit,cross} from './mesh.js';
import {buildRoseMargins} from './parkFlora.js';
import {roses} from './grounds.js';
import {roseLevel as ground,roseAxis,roseWidth,roseSeats,roseCorners,cornerRadius,rosePoint,approachLength} from './roseWalk.js';
import {trees,terrain} from './estate.js';

const iron=0x30453f;
const {sin,cos}=Math;
// Group the old roses by colour. The deeper damasks flank the crossing,
// with ivory and shell pink at the ends of the walks.
const ivory=[0xfff3dc,0xd6ab83], alba=[0xf9e7df,0xd69896],
  centifolia=[0xf2c0bf,0xb96879], damask=[0xcc7785,0x842f49];
const varieties=[ivory,centifolia,damask,alba,alba,damask,centifolia,ivory];
// Two acquisitions in the middle of the beds. The remaining central
// plants are autumn damasks and the family's older white standards.
const hardy=[0xfffdee,0xe1d6a6], jacqueminot=[0xbc2549,0x741734],
  autumn=[0xe28d9d,0x99264e];
const centres=[ivory,hardy,jacqueminot,autumn]; // 'Madame Hardy', 'Général Jacqueminot'
const along=(p,d,r)=>p.map((v,i)=>v+d[i]*r);

// Tubes for the canes, trellis and iron seat brackets.
function rod(p,q,r,c,n=4) {
  const axis=unit(q.map((v,i)=>v-p[i]));
  const right=unit(cross(axis,Math.abs(axis[0])>.94?[0,0,1]:[1,0,0]));
  const up=cross(right,axis);
  const edge=(o,a)=>along(along(o,right,cos(a)*r),up,sin(a)*r);
  for(let i=0;i<n;i++) {
    const a=TAU*i/n,b=TAU*(i+1)/n;
    quad(edge(p,a),edge(p,b),edge(q,b),edge(q,a),c);
  }
}

function leaf(p,a,d,h,col) {
  const u=[cos(a),0,sin(a)],v=[-sin(a),0,cos(a)];
  const mid=along(along(p,u,d*.48),[0,1,0],h*.55+.021);
  const tip=along(along(p,u,d),[0,1,0],h);
  tri(p,along(mid,v,d*.28),tip,col);
  tri(p,tip,along(mid,v,-d*.28),tint(col,.78));
}

// A compound leaf, with opposed pairs and a larger terminal leaflet.
// The fold down the midrib catches the light on one half at a time.
function spray(p,a,d,h,c,far) {
  if(far) {
    surface(93);
    leaf(p,a,d,h,c);
    leaf(p,a+.72,d*.58,h*.78,c);
    leaf(p,a-.72,d*.58,h*.85,c);
    return;
  }
  surface(93);
  const u=[cos(a),0,sin(a)],v=[-sin(a),0,cos(a)];
  const at=(t,w=0)=>[p[0]+d*(u[0]*t+v[0]*w),p[1]+h*t+.045*sin(t*3.14),p[2]+d*(u[2]*t+v[2]*w)];
  const leaflet=(t,l,w,b)=> {
    const root=at(t),tip=at(t+l,w),m=at(t+l*.51,w*.51);
    m[1]+=.015; tip[1]-=.012;
    for(const k of [-1,1]) {
      const edge=at(t+l*.45+k*w*.32,w*.42-k*l*.32);
      edge[1]-=.009;
      const tone=tint(c,b*(k===1?1.13:.91));
      if(w!==0) {
        tri(root,edge,tip,tone,tone,tint(c,b*1.15));
        continue;
      }
      tri(root,edge,m,tone,tone,c);
      tri(m,edge,tip,tone,tone,tint(c,b*1.16));
    }
  };
  tri(at(0,-.014),at(0,.014),at(.73),0x758344);
  for(let i=0;i<2;i++) for(const s of [-1,1])
    leaflet(.17+i*.235+.021*s,.18+.022*i,s*(.29+.047*i),.83+.094*i);
  leaflet(.63,.403,0,1.07);
}

// Each head has its own tilted calyx, overlapping guard petals, and
// progressively tighter folds. Keep the petal edges lighter than the throat.
function flower(p,a,tilt,r,colour,source,far=false,stage=source()) {
  const [outer,inner]=colour;
  const rng=randomStream(source()*4294967296);
  const u=[-sin(a),0,cos(a)],v=[-cos(a)*cos(tilt),sin(tilt),-sin(a)*cos(tilt)];
  const axis=cross(v,u), phase=rng()*TAU;
  const point=(t,s,h)=>along(along(along(p,u,r*s*cos(t)),v,r*s*sin(t)),axis,r*h);
  const bud=stage<.19, open=stage>.52, spread=bud?.31:open?1:.714;
  // Encode a whole flower's cohort in one byte. The two mesh sizes use
  // the same stage and opening day. Only a few heads bloom a second time.
  const late=colour===jacqueminot?64:colour===autumn?32:0;
  const offset=colour===centifolia?9:colour===hardy?6:colour===alba?3:0;
  const tag=offset+1+Math.floor((1-stage)*12);
  surface(33,tag+(stage<.5?late:0));
  if(far) {
    const mid=point(0,0,.72);
    const rim=i=>point(phase+TAU*i/6,spread*(open?.95:.83),open?.52:1.02);
    for(let i=0;i<6;i++) {
      const l=rim(i),b=rim(i+1);
      tri(p,l,b,outer);
      tri(mid,l,b,inner,outer,outer);
    }
    return;
  }
  for(let j=0;j<5;j++) {
    const t=phase+TAU*j/5;
    tri(point(t-.52,.14,-.08),point(t+.52,.14,-.08),
        point(t,bud?.39:.72,bud?.88:.05),0x547039);
  }
  const shade=.9+.15*rng(), blush=tint(outer,shade);
  // Ruffled rims turn outwards on the oldest flowers. Adjacent folds
  // overlap unevenly so no gaps open when viewed from beneath the head.
  const rows=bud?[[4,1,1.12],[3,.66,1.18]]:
    [[5,1,open?.46:.84],[5,.755,open?.665:1],[4,.49,.882],[3,.267,.921]];
  for(const [j,[n,size,top]] of rows.entries()) {
    const radius=spread*size;
    for(let i=0;i<n;i++) {
      const t=phase+j*2.4+i*TAU/n+.14*rng(),h=top+.144*rng();
      const half=3.92/n;
      const col=tint(j===0?blush:j===1&&!bud?outer:inner,.83+rng()*.19);
      const rim=tint(col,1.16), vein=tint(col,.76);
      const base=point(t-.35,radius*.083,.04+j*.112);
      const edge=radius*(bud?.56:open?1.06:.88);
      const l=point(t-half,radius*.75,h*.71),b=point(t+half,radius*.81,h*.65);
      const m=point(t,radius*(open?.68:1),h*.63);
      const q=point(t-.47*half,edge,h),s=point(t+.47*half,edge*.98,h+.04);
      tri(base,l,m,vein,col,col); tri(base,m,b,vein,col,col);
      if(!j && !bud) {
        const left=point(t-half*.81,edge*.93,h*.92);
        const right=point(t+half*.82,edge*.94,h*.88);
        tri(l,left,m,col,rim,col); tri(left,q,m,rim,rim,col);
        tri(m,s,right,col,rim,rim); tri(m,right,b,col,rim,col);
      } else {
        tri(l,q,m,col,rim,col); tri(m,s,b,col,rim,col);
      }
      if(j<2 && !bud) {
        const notch=point(t+.04,edge*.965,h-.045);
        tri(m,q,notch,col,rim,rim); tri(m,notch,s,col,rim,rim);
      } else tri(m,q,s,col,rim,rim);
    }
  }
  const core=point(0,0,bud?1.26:.874);
  for(let i=0;i<6;i++) {
    const t=phase+i*TAU/6;
    tri(core,point(t,spread*.235,.78),point(t+TAU/6,spread*.235,.78),tint(inner,.71+.19*rng()));
  }
}

function shrub(x,z,tall,colours,rng,far) {
  const standard=tall && (colours===alba || colours===ivory);
  const h=(tall?1.53:1.02)+.25*rng(), w=tall?(standard?.65:.84):colours===damask?.88:.76;
  if(standard) {
    surface(0);
    ring(x,ground+.06,z,.044,.79,.027,0x695333,6);
    ring(x+.07,ground+.08,z,.019,.85,.019,0x66543c,4);
    ring(x+.035,ground+.72,z,.073,.028,.073,0x806e49,6);
  }
  const green=tint(0x47603b,.82+.255*rng()),phase=rng()*TAU;
  const pt=(a,r,y)=>[x+w*r*cos(a),ground+y*h+(standard?.77*(1-y):0),z+w*r*sin(a)];
  // Old wood, arching laterals and fresh tips. The shaded middle is open
  // enough to see through to other stems, especially after leaf fall.
  for(let i=0;i<11;i++) {
    const a=phase+i*2.4+.23*rng(), r=i<7?.76+.24*rng():.09+.5*rng();
    const high=1.12-.31*r*r+.18*rng();
    let prev=pt(a,standard?.02:.11,.081);
    for(let j=1;j<=5;j++) {
      const t=j/5, q=pt(a+.25*sin(j+i),.09+(r-.09)*t**1.35,.08+(high-.08)*t+.062*sin(t*3));
      surface(0);
      rod(prev,q,.017-.011*t,j<3?0x5d5132:0x526039,3);
      const side=j%2?1:-1;
      if(j<5) {
        const b=a+side*(.82+.43*rng());
        spray(q,b,.235+.129*rng(),.175*rng()-.085,tint(green,.69+.51*t),far);
        spray(q,a-side*.6,.21+.126*rng(),rng()*.15-.06,tint(green,.74+.52*t),far);
        if(j===3 || (j===4 && i%3===0)) {
          const tip=along(q,[cos(b),.55+rng()*.44,sin(b)],.16+.087*rng());
          surface(0);
          rod(q,tip,.006,0x586337,3);
          spray(tip,b+.42,.22,rng()*.11-.08,tint(green,1.17),far);
          if(j===4) flower(tip,b,.46+rng()*.44,.055+.018*rng(),colours,rng,far,.24*rng());
        }
      } else {
        spray(along(prev,q.map((v,k)=>v-prev[k]),.61),a-1.34,.177,.05,tint(green,1.18),far);
        flower(q,a,r*(.67+.773*rng()),.064+.036*rng(),colours,rng,far);
      }
      prev=q;
    }
  }
}

// Short drifts of blue-grey catmint inside the box. Leave intervals
// of visible earth beneath the taller, more spreading roses.
function underplant(x,z,a,rng) {
  for(let i=0;i<8;i++) {
    const t=a+.223*(rng()-.5),d=2.105+.104*rng()-.22*cos(6*t);
    const base=[x+d*cos(t),ground+.096,z+d*sin(t)];
    const b=rng()*TAU,h=.28+.28*rng();
    const p=f=>along(base,[.142*cos(b),h,.142*sin(b)],f);
    surface(93);
    tri(along(base,[.007,0,0],1),along(base,[0,0,.006],1),p(1),0x71805a);
    for(let k=1;k<6;k++) leaf(p(k*.119),b+2.4*k,.097,.049,tint(0x788769,.79+.36*rng()));
    surface(93);
    for(let k=0;k<5;k++) {
      const q=p(.74+k*.058),t=b+k*2.4;
      tri(q,along(q,[cos(t),.69,sin(t)],.031),p(.813+k*.058),k%2?0x9488ac:0xb3a6bf);
    }
  }
}

function mulch(x,z,colours) {
  const rand=randomStream(8743*x+z*219);
  for(let i=0;i<224;i++) {
    const a=rand()*TAU,r=Math.sqrt(rand())*(2.32-.22*cos(6*a));
    const h=ground+.136-r*.0165;
    const root=[x+r*cos(a),h,z+r*sin(a)];
    const q=TAU*rand(),u=[cos(q),0,sin(q)],v=[-sin(q),0,cos(q)];
    if(i%7===0) {
      surface(33,96);
      const tip=along(root,u,.043);
      tip[1]+=.012;
      for(const side of [-1,1]) {
        const edge=along(along(root,u,.027),v,side*.024);
        edge[1]+=.007;
        tri(root,edge,tip,tint(colours[0],.66+rand()*.27));
      }
    } else {
      surface(36);
      tri(root,along(along(root,v,.033),[0,1,0],.009),along(root,u,.03+rand()*.086),
        tint(0x574334,.57+.65*rand()));
    }
  }
  // A loose ground layer of cranesbill in the gaps between the stools.
  for(let j=0;j<6;j++) {
    const angle=j*TAU/6+.13*(rand()-.5);
    for(let k=0;k<19;k++) {
      const a=angle+.34*(rand()-.5),r=1.04+rand()*1.1;
      const p=[x+r*cos(a),ground+.091,z+r*sin(a)];
      const t=rand()*TAU;
      surface(93);
      for(let l=0;l<7;l++)
        leaf(p,t+l*2.4,.112+.174*rand(),.142+rand()*.226,tint(0x4a603e,.71+rand()*.52));
    }
  }
}

function bed(x,z,colours,rng) {
  const section=i=>{
    const a=i*TAU/48, r=2.8-.22*cos(6*a);
    const p=(dr,h)=>[x+(r+dr)*cos(a),ground+h,z+(r+dr)*sin(a)];
    const top=.345+rng()*.027;
    return [p(0,0),p(0,.105),p(-.095,.105),p(-.12,top-.05),p(-.16,top),
            p(-.33,top),p(-.38,top-.055),p(-.39,.09)];
  };
  const rows=Array.from({length:48},(_,i)=>section(i));
  for(let i=0;i<48;i++) {
    const l=rows[i],r=rows[(i+1)%48];
    const tones=[0x978671,0xc5b598,0x273f2c,0x445b36,0x526a44,0x405736,0x32462d];
    for(let j=0;j<tones.length;j++) {
      surface(j<2?16:34);
      quad(l[j],r[j],r[j+1],l[j+1],tint(tones[j],.94+.12*rng()));
    }
    surface(36);
    tri(l[7],r[7],[x,ground+.135,z],0x44372c);
  }
  mulch(x,z,colours);
  for(let j=0;j<6;j++) {
    const a=(j+.5)*TAU/6+.097*(rng()-.5);
    const drift=a+.32;
    for(let k=-1;k<=1;k++) if(!k || rng()>.46) underplant(x,z,drift+k*.176,rng);
  }
  trees.push([x,z,3]);
}

// Only the western bench is shaded. The three uprights are set behind
// its back, within the existing seat footprint. Ribs cantilever over it.
function bower({x,z}) {
  const rand=randomStream(187505),p=(u,h,d)=>[x+u,ground+h,z+d];
  const roof=u=>2.57-.33*u*u;
  surface(0);
  for(const d of [-2.52,0,2.52]) {
    ring(...p(-.46,0,d),.068,.19,.054,iron,6);
    ring(...p(-.46,.18,d),.034,2.34,.031,iron,6);
    rod(p(-.46,1.53,d),p(.18,roof(.18),d),.022,iron);
    for(let i=-3;i<5;i++) {
      const u=i*.153;
      rod(p(u,roof(u),d),p(u+.153,roof(u+.153),d),.025,iron);
    }
  }
  for(let i=-3;i<=5;i+=2){
    const u=i*.153;
    box(...p(u,roof(u),0),.028,.028,5.46,iron);
  }
  for(const h of [1.25,1.69,2.13,2.5]) box(...p(-.46,h,0),.024,.022,5.21,iron);
  for(const s of [-1,1]) {
    for(let j=0;j<3;j++) {
      let prev=p(-.48,.02,s*2.53);
      for(let i=1;i<=19;i++) {
        const t=Math.max(0,(i-9)/10),u=-.475+.47*j*t+.044*Math.sin(i*1.2+j);
        const v=s*(2.5-.113*j-t*(2.48-.41*j)+.073*Math.sin(i*1.65));
        const q=p(u,Math.min(1,i/9)*(roof(u)+.08*Math.sin(i+j)),v);
        surface(0);
        rod(prev,q,.016-.008*t,0x60462d,3);
        const a=rand()*TAU;
        spray(q,a,.22+rand()*.16,.23*rand()-.13,tint(0x507042,.76+.46*rand()),true);
        if(i>7) {
          spray(q,a+2.55,.36,.09-rand()*.2,0x476234,true);
          if(rand()>.44) flower(q,a,1.55+rand()*.7,.075+.034*rand(),j===1?ivory:alba,rand,true);
        }
        prev=q;
      }
    }
  }
}

function seat({x,z}) {
  const p=(u,h,d)=>[x+u,ground+h,z+d];
  surface(16);
  for(let i=-4;i<=4;i++) box(...p(.18,-.025,i*.61),1.58,.067,.603,tint(0xc1af91,1+i*.009));
  surface(17);
  for(let i=0;i<6;i++) box(...p(-.205+i*.101,.455+.002*(i-2)**2,0),.092,.047,5.2,tint(0x986440,.92+.03*i));
  for(let i=0;i<4;i++) box(...p(-.272-i*.026,.625+i*.12,0),.054,.105,5.2,tint(0x92603f,.94+.04*i));
  surface(0);
  for(const d of [-2.34,0,2.34]) {
    box(...p(.035,.389,d),.68,.066,.066,iron);
    for(const side of [-1,1]) {
      const foot=.032+side*.299;
      box(...p(foot,.04,d),.133,.05,.127,iron);
      rod(p(foot,.083,d),p(.035+side*.17,.408,d),.047,iron,6);
      rod(p(foot,.083,d),p(-.145*side,.406,d),.022,iron);
    }
    rod(p(-.3,.42,d),p(-.432,1.094,d),.045,iron,6);
    ring(...p(-.432,1.075,d),.063,.065,.023,iron,8);
    for(let i=0;i<6;i++) ring(...p(-.205+i*.101,.502+.002*(i-2)**2,d),.012,.005,.009,iron,5);
    if(d===0) continue;
    const arm=t=>p(.185+.106*sin(t),.625+.119*cos(t),d);
    rod(p(-.33,.744,d),arm(0),.029,iron,6);
    for(let i=0;i<8;i++) rod(arm(TAU*i/16),arm(TAU*(i+1)/16),.027,iron,5);
    surface(17);
    box(...p(-.069,.751,d),.51,.036,.086,0x976442);
    surface(0);
  }
}

// Narrow limestone setts at lawn level follow the fall of the gravel.
// Break the outer string where the lower walk leaves the terrace sweep.
function margins(point,start,end,side) {
  const n=Math.ceil((end-start)/.63);
  const at=(s,d,h)=>{
    const [x,z]=point(s,side*(roseWidth/2+d));
    return [x,terrain(x,z)+h,z];
  };
  surface(16);
  for(let i=0;i<n;i++) {
    const a=start+(end-start)*i/n+.004,b=start+(end-start)*(i+1)/n-.004;
    const p=s=>[at(s,-.042,-.075),at(s,-.042,.028),at(s,-.022,.041),at(s,.098,.041),at(s,.098,-.075)];
    const u=p(a),v=p(b),light=.96+.04*sin(i*13.72);
    for(let j=0;j<4;j++)
      quad(u[j],u[j+1],v[j+1],v[j],tint([0x978365,0xe0d1b0,0xc2b08e,0x968568][j],light));
  }
}
// Dressed flags on the house walks. Keep a verge of rolled gravel inside
// the enclosure. Courses radiate from the centre of the terrace bend.
function gardenPaving() {
  const rng=randomStream(188542);
  const along=(s,t)=>[s,42-t],across=(s,t)=>[roseAxis+t,s];
  const porch=(s,t)=>[81+t,s];
  surface(16);
  function course(point,a,b,lo,hi,colour,lift) {
    const p=(s,t)=>{
      const [x,z]=point(s,t);
      // The enclosed beds and the chapel square are level terraces.
      const h=x>=77?21.8:x>=41 && x<=68 && z>=19 && z<=65?ground:terrain(x,z);
      return [x,h+lift,z];
    };
    quad(p(a,lo),p(b,lo),p(b,hi),p(a,hi),colour);
  }
  // A recessed bed under each course keeps joints legible on slopes.
  // Break joints in alternate courses, with half stones at the ends.
  function flags(point,start,end,half,rows,columns,sett=false) {
    const pitch=(end-start)/rows,unit=half*2/columns;
    const joint=sett?.006:.007;
    for(let i=0;i<rows;i++) {
      const a=start+i*pitch,b=start+(i+1)*pitch;
      course(point,a,b,-half,half,sett?0x756c5e:0x958b79,.034);
      const offset=i%2?.5:0;
      for(let j=0;j<columns+offset;j++) {
        const l=Math.max(-half,(j-offset)*unit-half);
        const r=Math.min(half,(j+1-offset)*unit-half);
        const base=sett?0xab9f8e:rng()<.32?0xccc3ad:0xd6cbb4;
        course(point,a+joint,b-joint,l+joint,r-joint,
          tint(base,sett?.88+.21*rng():.946+.089*rng()),.041);
      }
    }
  }
  flags(rosePoint,-.81,approachLength,.99,52,3);
  flags(along,36.5,41,.99,8,3);
  flags(along,68,77,.99,16,3);
  // Carry the two routes from the house into the chapel walk. Leave
  // the return towards the lake in buff gravel between the two sills.
  const half=1, width=.91;
  flags(across,19,42-half,width,30,2);
  flags(across,42+half,44.55,width,2,2);
  flags(across,63.45,65,width,2,2);
  flags(along,41,roseAxis-half,width,17,2);
  flags(along,roseAxis+half,68,width,17,2);
  flags(along,roseAxis-half,roseAxis+half,half,3,3);
  for(const side of [-1,1]) {
    // Flush dark string courses stop short of the wicket mouldings.
    const edge=(s,t)=>[roseAxis+side*.953+t,s];
    course(edge,19.15,41,-.043,.043,0xa89b86,.041);
    const rim=(s,t)=>[s,42+side*.953-t];
    course(rim,41.15,roseAxis-1,-.043,.043,0xa89b86,.041);
    course(rim,roseAxis+1,67.85,-.043,.043,0xa89b86,.041);
    const sideX=roseAxis+side*.818;
    for(const sign of [-1,1]) {
      const sideZ=42+sign*.818;
      course(along,sideX-.17,sideX+.17,42-sideZ-.17,42-sideZ+.17,0xa18e71,.046);
    }
  }
  // A flagged turning place in front of the door, flanked by small
  // hand-set stones. Leave the outer corners of the square in gravel.
  surface(35);
  box(81,terrain(81,42)+.008,43.01,7.87,.019,5.84,0xd6c4a5);
  for(const sign of [-1,1])
    box(81+sign*2.88,terrain(81,42)+.008,39.06,2.11,.019,2.04,0xd6c4a5);
  surface(16);
  flags(along,77,80.01,.99,5,3);
  flags(along,81.99,85,.99,5,3);
  flags(porch,40,42.99,.99,5,3);
  // A second bank of flags on the open side gives room to wait clear
  // of the path. A stone border along the lime side meets the two
  // returns at a square butt joint, leaving the lower path unimpeded.
  const bay=(s,t)=>[s,43.96-t];
  flags(bay,79.15,82.85,.65,6,2);
  const border=(s,t)=>[s,45.74-t];
  flags(border,77.14,84.86,.16,11,1,true);
  for(const x of [77.3,84.7]) flags((s,t)=>[x+t,s],43.31,45.58,.16,4,1,true);
  for(const sign of [-1,1]) {
    const strip=(s,t)=>[81+sign*1.32+t,s];
    flags(strip,40.08,41.01,.33,5,3,true);
    const edge=(s,t)=>[s,42+sign*1.15-t];
    flags(edge,77.08,sign<0?79.35:84.92,.16,sign<0?9:32,2,true);
    if(sign<0) flags(edge,82.65,84.92,.16,9,2,true);
  }
}

function walks() {
  // A single continuous axis through the two long borders, with the
  // garden seats in paved bays between the gravel and the first beds.
  const half=roseWidth/2;
  surface(16);
  // Flush sill over the join between terrace flags and rolled gravel.
  for(let i=-1;i<=1;i++) box(42,terrain(42,4.8)-.052,4.8+i*.738,.38,.06,.732,0xd8c9ae);
  for(const [origin,...arc] of roseCorners) {
    const top=([x,z])=>[x,ground+.03,z];
    for(let j=1;j<arc.length;j++) {
      const [x,z]=arc[j-1],[u,v]=arc[j];
      surface(35);
      tri(top(origin),top(arc[j-1]),top(arc[j]),0xdcc6a1);
      surface(16);
      box((x+u)/2,ground-.015,(z+v)/2,Math.hypot(x-u,z-v)+.005,.055,.087,0xb69470,Math.atan2(v-z,u-x));
    }
  }
  surface(35);
  box(roseAxis,ground+.014,42,27,.016,roseWidth,0xdcc6a1);
  for(const side of [-1,1]) {
    const edge=42+side*half;
    const end=side<0?19:65;
    surface(35);
    box(roseAxis,ground+.003,(edge+end)/2,roseWidth,.027,Math.abs(edge-end),0xdcc6a1);
    surface(16);
    for(const [a,b] of [[41.28,roseAxis-half-cornerRadius],[roseAxis+half+cornerRadius,67.72]])
      box((a+b)/2,ground+.007,edge,b-a,.033,.087,0xb69470);
    const seat=roseSeats[side===-1?0:1];
    for(const sign of [-1,1]) {
      const start=edge+side*cornerRadius;
      const a=Math.min(start,end),b=Math.max(start,end);
      const runs=sign===-1?[[a,seat.z-2.75],[seat.z+2.75,b]]:[[a,b]];
      for(const [l,r] of runs)
        box(roseAxis+sign*half,ground-.014,(l+r)/2,.087,.054,r-l,0xb69470);
    }
    margins((x,d)=>[x,42+d],36.5,40.72,side);
    margins((x,d)=>[x,42+d],68.28,77,side);
    if(side===-1) margins(rosePoint,-1,approachLength-.28,side);
    else {
      margins(rosePoint,-1,4.6,side);
      margins(rosePoint,10.65,approachLength-.28,side);
    }
  }
  surface(0);
}

// A light iron arch just inside the south wicket. Leave the full opening
// below the springing clear for the route to the chapel.
function arch(rng) {
  const p=(x,t,r=1.53)=>[x,ground+2.07+r*sin(t),42+r*cos(t)];
  const xs=[66.4,67.44];
  surface(0);
  for(const x of xs) {
    for(const s of [-1,1]) {
      const z=42+s*1.53;
      surface(16);
      box(x,ground,z,.29,.23,.29,0xcab69a);
      surface(0);
      ring(x,ground+.2,z,.081,.23,.045,iron,8);
      ring(x,ground+.4,z,.043,1.7,.043,iron,8);
      trees.push([x,z,.4]);
    }
    for(let j=0;j<18;j++) rod(p(x,TAU*j/36),p(x,TAU*(j+1)/36),.032,iron);
  }
  for(let j=0;j<=12;j++) rod(p(xs[0],TAU*j/24),p(xs[1],TAU*j/24),.019,iron);
  for(const s of [-1,1]) {
    surface(0);
    for(let j=0;j<6;j++) box(66.92,ground+.32+j*.285,42+s*1.53,1.05,.022,.025,iron);
    for(const [k,x] of xs.entries()) {
      let prev=[x+(k?.22:-.22),ground,42+s*1.53];
      for(let j=1;j<=20;j++) {
        const t=(j-10)*.148, radius=1.56+.057*sin(j*1.94);
        const q=[x+(j===1?(k?.2:-.2):.15*sin(j*.91+k)),ground+2.07+(t<0?t*1.4:radius*sin(t)),42+s*radius*cos(Math.max(t,0))];
        surface(0);
        rod(prev,q,.019,0x68502e,3);
        const a=rng()*TAU;
        for(const side of [-1,1]) spray(q,a+side*1.44,.24+rng()*.14,.23*rng()-.12,tint(0x496337,.74+.49*rng()));
        // Above the spring of the arch the petals merge into massed colour.
        if(j>2) flower(q,a,1.24,.071+.041*rng(),k?ivory:alba,rng,j>11);
        prev=q;
      }
    }
  }
}

// Short canes fanned against wires on the inside of the garden wall.
// Keep them within the depth of the pier plinths at both wickets.
function trainedRoses(x,z,side,colours,rng,far) {
  const point=(u,h,d)=>[x+side*d,ground+h,z+u];
  surface(36);
  box(...point(0,.001,.359),.308,.039,3.62,0x755638);
  surface(0);
  for(const h of [.51,1.03,1.56]) {
    box(...point(0,h,.272),.014,.012,3.75,iron);
    for(const u of [-1.87,1.87]) box(...point(u,h,.22),.124,.027,.028,iron);
  }
  for(let j=-2;j<=2;j++) {
    let prev=point(j*.038,.022,.345);
    const h=1.97-.16*Math.abs(j)+rng()*.19;
    for(let i=1;i<=9;i++) {
      const t=i/9;
      const u=j*.786*Math.sin(t*1.58)+.11*Math.sin(8*t+j*2.3);
      const q=point(u,t*h,.302+rng()*.096);
      surface(0);
      rod(prev,q,.016-.009*t,0x61573a,3);
      spray(q,(side<0?Math.PI:0)+1.42*sin(i*2.4+j),.23+.116*rng(),.21*rng()-.096,tint(0x526c3a,.81+.41*rng()),far);
      // Laterals break up the lines of the fan between the three wires.
      if(i%2===0) {
        const b=[q[0]+side*.069,q[1]+.093,q[2]+.31*sin(i*1.47+j)];
        surface(0);
        rod(q,b,.008,0x496136,3);
        spray(b,(side<0?Math.PI:0)+1.38*sin(i+j),.255,.17*rng()-.09,tint(0x536d3c,.8+.37*rng()),far);
        if(i>2 && rng()<.4) flower(b,side<0?Math.PI:0,1.26,.081,colours,rng,far);
      }
      if(i===9 || (i>3 && rng()<.36))
        flower(q,(side<0?Math.PI:0)+rng()-.5,1.23,.066+rng()*.031,colours,rng,far);
      prev=q;
    }
  }
}

// A few of the older climbers reach over the coping. Work in wall
// coordinates so the same branches can be seen from both sides.
function rambler(x,z,angle,colour,rng,far) {
  const c=cos(angle),s=sin(angle);
  const p=(u,h,v)=>[x+c*v-s*u,ground+h,z+s*v+c*u];
  for(let j=-2;j<=2;j++) {
    const spread=j*(.36+.24*rng()),over=j===0||j===1;
    let prev=p(.08*j,.01,.29);
    const top=over?1.97:1.38+.49*rng();
    for(let i=1;i<=(over?22:15);i++) {
      const t=Math.min(1,i/15),turn=Math.max(0,(i-15)/7);
      const d=.314-.64*Math.min(1,turn*2.1);
      const height=t*top-.59*Math.max(0,turn-.51)*2;
      const u=spread*t+.107*sin(5*t+j)+.51*j*turn;
      const q=p(u,height,d+.046*sin(i*.89+j));
      surface(0);
      rod(prev,q,.017-.009*t,0x60502f,3);
      const heading=angle+(d<0?Math.PI:0);
      spray(q,heading+1.48*sin(i*2.39),.25+.096*rng(),.23*rng()-.117,tint(0x496336,.8+.52*rng()),far);
      if(i>6 && (i===15 || rng()<.19)) {
        const a=angle+(d<0?Math.PI:0)+rng()-.5;
        const bud=along(q,[cos(a),.42,sin(a)],.119);
        surface(0);
        rod(q,bud,.009,0x486334,3);
        flower(bud,a,1.1,.069+rng()*.04,colour,rng,far);
      }
      prev=q;
    }
  }
  surface(93);
  for(let i=-10;i<=10;i++) {
    const q=p(i*.088,.025,.317+rng()*.089);
    for(let j=0;j<4;j++)
      leaf(q,angle+1.6*sin(j*2.4+i),.09+.17*rng(),.041+.21*rng(),tint(0x58723a,.68+.53*rng()));
  }
}

export function buildRoseGarden() {
  const rng=randomStream(1895045);
  walks();
  gardenPaving();
  buildRoseMargins();
  for(const [i,[x,z]] of roses.entries()) bed(x,z,varieties[i],rng);
  for(const site of roseSeats) seat(site);
  bower(roseSeats[1]);
  arch(rng);
  surface(0);
}

// Reuse the same eight bush forms and four wall forms on both sides of
// the walk. The local vertical datum is the garden level. All rotations
// are about a plant's own root and preserve its height and normals.
export function rosePlantings(make) {
  const plants=[],forms=new Map(),rand=randomStream(461920);
  function add(x,z,a,id,build,radius) {
    if(!forms.has(id)) {
      const model=far=>make(()=>build(randomStream(49031+id*3037),far));
      forms.set(id,[model(false),model(true)]);
    }
    const c=cos(a),s=sin(a);
    const matrix=new Float32Array([c,0,s,0, 0,1,0,0, -s,0,c,0, x,0,z,1]);
    plants.push({matrix,x,z,l:x-radius,r:x+radius,n:z-radius,f:z+radius,
      b:ground-.12,t:ground+2.56,range:10+5*rand(),models:forms.get(id)});
  }
  for(const [i,[x,z]] of roses.entries()) {
    const id=i<4?i:7-i;
    for(let j=0;j<6;j++) {
      const a=(j+.5)*TAU/6+.097*(rand()-.5);
      add(x+1.7*cos(a),z+1.7*sin(a),rand()*TAU,id,
        (rng,far)=>shrub(0,0,false,varieties[id],rng,far),1.28);
    }
    add(x,z,rand()*TAU,id+4,(rng,far)=>shrub(0,0,true,centres[id],rng,far),1.36);
  }
  for(const side of [-1,1]) for(const [i,z] of [21.75,32.75,38.25,45.75,51.25,62.25].entries())
    add(side>0?41:68,z,side>0?0:Math.PI,8+i%2,
      (rng,far)=>trainedRoses(0,0,1,i%2?ivory:alba,rng,far),2.36);
  for(const [x,z,a,col] of [[64.4,65,-1,2],[68,45.4,0,3],[68,27,0,2],[68,59,0,3],
    [41,27,0,3],[41,47,2,2],[41,57,2,3],[50.9,19,1,2],[58.4,19,1,3],
    [44.5,19,-1,3],[59,65,-1,2],[48,65,1,2]])
    add(x,z,a*Math.PI/2,col+8,(rng,far)=>rambler(0,0,0,col===2?centifolia:ivory,rng,far),2.25);

  // Vary the changeover per plant. A rider keeps the fine petal folds
  // nearby, and only the silhouette of the far side of the enclosure.
  return (x,z,test,draw,coarse=false)=>{
    if(Math.abs(x-54.5)>185 || Math.abs(z-42)>195) return;
    for(const plant of plants) {
      const d=Math.hypot(x-plant.x,z-plant.z);
      if(d>165 || !test(plant)) continue;
      draw(plant.models[+(coarse || d>plant.range)],plant.matrix);
    }
  };
}


// The clipped box and tied wood remain. Old roses give one flush, with
// smaller returns on named bushes. The untagged court roses are remontants.
// Keep the same windows in the WebGL vertex pass and the software view.
export function flowerVisible(kind,tag,day) {
  if(kind===92) return tag<0 ? day>=134-tag && day<=278+tag : day>=110 && day<=287;
  if(tag===96) return day>=166 && day<=195; // shed petals
  const d=day-tag%32;
  return d>=153 && d<=173 ||
    (tag===0 || tag>=64) && d>=206 && d<=218 ||
    (tag===0 || tag>=32) && d>=239 && d<=252;
}
