// Six lobes of clipped box around each central rose.
import {ring,tri,quad,randomStream,tint,surface,TAU,unit,cross} from './mesh.js';
import {buildRoseMargins} from './parkFlora.js';
import {roses,roseSite} from './bosquetsPlan.js';
import {lift} from './gradeField.js';

// The southern compartment is level at the upper terrace datum.
const ground=26.3-lift(roseSite.x,roseSite.z);
const {sin,cos}=Math;
// Mirror the four colours across the principal walk.
const ivory=[0xfff3dc,0xd6ab83], alba=[0xf9e7df,0xd69896],
  centifolia=[0xf2c0bf,0xb96879], damask=[0xcc7785,0x842f49];
const varieties=[ivory,centifolia,damask,alba,alba,damask,centifolia,ivory];
// Two acquisitions in the middle of the beds. The remaining central
// plants are autumn damasks and the family's older white standards.
const hardy=[0xfffdee,0xe1d6a6], jacqueminot=[0xbc2549,0x741734],
  autumn=[0xe28d9d,0x99264e];
const centres=[ivory,hardy,jacqueminot,autumn]; // 'Madame Hardy', 'Général Jacqueminot'
const along=(p,d,r)=>p.map((v,i)=>v+d[i]*r);

// Tubes for the canes, stems and branches.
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
    const t=a+.223*(rng()-.5),d=2.955+.104*rng()-.22*cos(6*t);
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
    const a=rand()*TAU,r=Math.sqrt(rand())*(3.17-.22*cos(6*a));
    const h=ground+.136-r*.012;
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
    for(let k=0;k<16;k++) {
      const a=angle+.34*(rand()-.5),r=1.29+rand()*1.55;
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
    const a=i*TAU/48, r=3.65-.22*cos(6*a);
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
}

export function buildRoseGarden() {
  const rng=randomStream(1895045);
  buildRoseMargins();
  for(const [i,[x,z]] of roses.entries()) bed(x,z,varieties[i],rng);
  surface(0);
}

// Reuse eight forms across the beds at both viewing distances.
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
      add(x+2.27*cos(a),z+2.27*sin(a),rand()*TAU,id,
        (rng,far)=>shrub(0,0,false,varieties[id],rng,far),1.28);
    }
    add(x,z,rand()*TAU,id+4,(rng,far)=>shrub(0,0,true,centres[id],rng,far),1.36);
  }
  // Vary the changeover per plant. A rider keeps the fine petal folds
  // nearby, and only the silhouette of the far side of the enclosure.
  return (x,z,test,draw,coarse=false)=>{
    if(Math.abs(x-roseSite.x)>190 || Math.abs(z-roseSite.z)>190) return;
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
