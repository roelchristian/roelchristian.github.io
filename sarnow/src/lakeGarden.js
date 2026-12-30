// Plates XXXVII, XXXIX and XLI. The open turf and the line of sight
// between the middle arch and the island are kept clear.
import {reedWind,flowerWind} from './herbs.js';
import {lantern} from './illumination.js';
import {house,toHill} from './grounds.js';
import {ring,box,tri,quad,tint,surface,TAU,randomStream} from './mesh.js';

const green=0x344f42,brass=0xba9858,bronze=0x38433b;
function citrus(u,v,y,trees,rnd) {
  const [x,z]=toHill(u,v);
  trees.push([x,z,.62]);
  const rim=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
  const rot=house.angle+rnd();
  for(let i=0;i<16;i++) {
    const a=rot+TAU*i/16,b=a+.381;
    quad(rim(a,.323,.057),rim(b,.323,.057),rim(b,.421,.647),rim(a,.421,.647),tint(green,.9+rnd()*.34));
  }
  ring(x,y+.04,z,.305,.599,.408,0x493829,16);
  for(const [h,w] of [[.052,.33],[.19,.36],[.522,.413],[.61,.432]])
    ring(x,y+h,z,w,.047,w+.005,0x928970,16);
  ring(x,y+.652,z,.40,.012,.40,0x4d3926);
  surface(93);
  ring(x,y+.66,z,.057,.64,.042,0x71563c,7);
  // Rounded crowns with leaves and a few last fruits below the canopy.
  const h=y+1.49+rnd()*.13,r=.566+rnd()*.13;
  for(let j=0;j<13;j++) {
    const a=j*2.4,d=Math.sqrt(j/13)*r*.79,k=.26+.11*rnd();
    const b=x+d*Math.sin(a),c=z+d*Math.cos(a),base=h+.30-.56*j/13;
    const col=tint(0x486432,1.14-j*.018+.15*rnd());
    ring(b,base-k*.93,c,.05,k,k,col,6);
    ring(b,base,c,k,k*.91,.056,tint(col,1.17),6);
    for(let i=0;i<5;i++) {
      const t=a+i*1.25,dx=Math.cos(t)*k,dz=Math.sin(t)*k;
      tri([b+dx*.83,base,c+dz*.83],[b+dx*1.34,base+.104,c+dz*1.34],
          [b+dx-dz*.26,base+.08,c+dz+dx*.26],tint(col,1.41));
    }
    if(j>5 && j%2) ring(b+k*Math.sin(a),base-.09,c+k*Math.cos(a),.043,.074,.031,0xd89028,6);
  }
  surface(0);
}

function lamp(x,z,y,trees) {
  trees.push([x,z,.4]);
  for(const [h,r,d,t] of [[-.13,.195,.26,.195],[.13,.172,.46,.11],[.59,.13,.093,.13],
    [.683,.087,2.02,.058],[2.70,.085,.11,.085],[2.81,.069,.23,.205],[3.04,.211,.052,.211],
    [3.58,.306,.059,.306],[3.64,.279,.207,.072],[3.85,.058,.117,.011]])
    ring(x,y+h,z,r,d,t,bronze,8);
  surface(2,lantern([x,y+3.336,z],.25));
  ring(x,y+3.09,z,.178,.493,.249,0xe7d8ac,6);
  surface(0);
  for(let i=0;i<6;i++) {
    const p=(a,r,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
    const a=i*TAU/6;
    quad(p(a-.081,.19,3.086),p(a+.081,.19,3.086),p(a+.058,.265,3.59),p(a-.058,.265,3.59),bronze);
  }
  surface(18);
  for(const h of [.69,2.67]) ring(x,y+h,z,.094,.034,.094,brass,8);
  surface(0);
}

function border(u,v,terrain,rnd) {
  // The four narrow beds lie below the terrace coping.
  const [x,z]=toHill(u,v),base=terrain(x,z);
  box(x,base-.12,z,5.48,.174,1.27,0x64533b,house.angle);
  for(const side of [-1,1]) {
    const [a,b]=toHill(u,v+side*.64);
    box(a,base-.072,b,5.54,.208,.086,0xc4b08c,house.angle);
  }
  // Low seams of box, then taller spires against the parapet and
  // loose drifts of white, rose and lilac over the front of the bed.
  surface(69);
  for(let i=0;i<23;i++) {
    const [a,b]=toHill(u+(i-11)*.227,v+.485);
    ring(a,base+.05,b,.18,.19+rnd()*.061,.144,tint(0x38502a,.86+rnd()*.24),6);
  }
  for(let j=0;j<58;j++) {
    const du=(rnd()-.5)*5.18,dv=rnd()*.79-.433;
    const [a,b]=toHill(u+du,v+dv),spire=dv<-.12;
    const h=base+.33+.19*rnd()+(spire?.31:0);
    const green=tint(spire?0x4c5e30:0x516a3a,.77+.39*rnd());
    flowerWind(71+j%6,base+.04);
    for(let k=0;k<7;k++) {
      const t=k*2.4+j,dx=.242*Math.cos(t),dz=.242*Math.sin(t);
      tri([a,base+.033,b],[a+dx,base+.24,b+dz],[a+dx*.64-dz*.44,base+.39,b+dz*.64+dx*.44],tint(green,.81+.055*k));
    }
    tri([a-.017,base+.04,b],[a+.017,base+.04,b],[a,h,b],green);
    flowerWind(92,base+.04);
    const colour=spire?0x9081a1:Math.cos(du*2+u)>.21?0xc98980:0xf0e1bc;
    for(let i=0;i<(spire?8:5);i++) {
      const t=i*2.4+j,r=spire?.072-i*.004:.099,dx=r*Math.cos(t),dz=r*Math.sin(t);
      const y=h-(spire?.031*i:0);
      tri([a,y,b],[a+dx-dz*.76,y+.079,b+dz+dx*.76],[a+dx+dz*.76,y+.049,b+dz-dx*.76],tint(colour,1.13-.041*i));
    }
  }
  surface(0);
}

function grassEdge() {
  const rim=(i,k,y)=>{
    const a=i*TAU/96,[x,z]=toHill((10.5+k)*Math.cos(a),-29.6+(7.5+k)*Math.sin(a));
    return [x,house.floor-.81+y,z];
  };
  for(let i=0;i<96;i++) {
    const j=i+.991;
    // Sunken edging, with a cut turf lip just above the carriage gravel.
    surface(16);
    quad(rim(i,.105,.033),rim(j,.105,.033),rim(j,-.055,.043),rim(i,-.055,.043),i%3?0xbba88a:0xc4b494);
    quad(rim(i,.105,.033),rim(i,.105,-.10),rim(j,.105,-.10),rim(j,.105,.033),0x978064);
    surface(0);
    quad(rim(i,-.055,.04),rim(j,-.055,.04),rim(j,-.33,-.012),rim(i,-.33,-.012),0x738245);
  }
}

export function lakeGarden(terrain,trees) {
  const rnd=randomStream(1887);
  for(const s of [-1,1]) {
    for(const [a,b] of [[6.3,11.2],[24.4,11.87],[5.8,12.98],[18.7,11.87]])
      citrus(s*a,b,house.floor-.12,trees,rnd);
    for(const a of [5.93,24.86]) citrus(s*a,-11.27,terrain(...toHill(s*a,-11.27)),trees,rnd);
    for(const a of [13.8,22]) border(s*a,16.97,terrain,rnd);
    seat(s*15.3,11.37,trees);
    climbingRose(s,terrain,rnd);
    shrubbery(s,terrain,rnd);
    shoreRushes(s,terrain,rnd);
  }
  grassEdge();
  for(const s of [-1,1]) lamp(...toHill(s*10.45,15.065),house.floor+.894,trees);
  for(const [x,z] of [[-40,13],[-40,78],[-69,106],[-102,113]])
    lamp(x,z,terrain(x,z),trees);
}

// Green cast-iron standards, curved arms and spaced oiled slats.
function seat(u,v,trees) {
  const p=(x,y,z)=>{const [a,b]=toHill(u+x,v+z);return [a,house.floor-.12+y,b]};
  const wood=0x946941;
  for(const x of [-.71,0,.71]) trees.push([...toHill(u+x,v),.53]);
  surface(17);
  for(let i=0;i<6;i++) box(...p(0,.413+.004*(i-2)**2,i*.094-.225),2.27,.039,.083,tint(wood,1-.032*i),house.angle);
  for(let i=0;i<5;i++) box(...p(0,.529+i*.093,-.251-i*.022),2.27,.078,.041,tint(wood,.92+.03*i),house.angle);
  surface(18);
  for(const s of [-1,1]) {
    const x=s*.93;
    // Cast side frames cut as continuous curved strips.
    const rail=(path,w)=>{
      let last;
      for(let i=0;i<path.length;i++) {
        const [z,y]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(i+1,path.length-1)];
        const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);
        const row=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([j,k])=>p(x+j*w,y+k*w*Math.cos(ang),z-k*w*Math.sin(ang)));
        if(last) for(let j=0;j<4;j++) quad(last[j],last[(j+1)%4],row[(j+1)%4],row[j],green);
        last=row;
      }
    };
    rail([[-.31,0],[-.16,.32],[-.27,.51],[-.38,.97]],.026);
    rail([[.29,0],[.16,.28],[.18,.4],[.26,.53],[.25,.61],[.18,.68],[-.28,.68]],.022);
    rail([[-.24,.39],[.23,.39]],.029);
    for(const k of [-1,1]) ring(...p(x,0,k*.298),.062,.036,.039,bronze,8);
    ring(...p(x,.94,-.38),.048,.072,.021,brass,8);
  }
  surface(0);
  if(u>0) {
    // A folded gazette held down by a leather-bound volume.
    box(...p(.61,.46,.01),.48,.012,.336,0xe2d7bd,house.angle+.064);
    for(let j=0;j<8;j++) box(...p(.472,.473,j*.026-.064),.141,.002,.004,0x74664e,house.angle);
    box(...p(.47,.473,.13),.154,.002,.026,0x544735,house.angle);
    for(const [h,t,c] of [[.476,.009,0x4e2d23],[.485,.049,0xcfb684],[.534,.009,0x663626]])
      box(...p(.718,h,.05),.173,t,.231,c,house.angle-.14);
  }
}

// Train roses up the outside piers on the carriage front. The bare
// canes remain after the leaves and blossom have gone.
function climbingRose(s,terrain,rnd) {
  const p=(x,y,z=0)=>{
    const [a,b]=toHill(s*x,-10.663-z);
    return [a,house.floor+y,b];
  };
  const base=terrain(...toHill(s*5.39,-10.73))-house.floor;
  surface(16);
  box(...p(5.44,base,.08),.42,.13,.52,0x594630,house.angle);
  for(let j=0;j<4;j++) {
    let prev=p(5.46,base);
    const span=[1.72,.71,-.31,-.98][j];
    for(let i=1;i<=23;i++) {
      const t=i/23,x=5.46-.42*Math.min(1,t*5)+span*t**3+.078*Math.sin(i*1.19+4*j);
      const y=base+(5.5-.15*j)*Math.sin(t*1.41);
      const next=p(x,y,.03);
      surface(39);
      const offset=([a,b,c])=>[a+.021,b,c-.007];
      quad(prev,offset(prev),offset(next),next,0x5c4d32);
      prev=next;
      if(i<3 || rnd()<.16) continue;
      surface(71+i%6);
      for(let k=0;k<7;k++) {
        const a=k*2.4+i,dx=.16*Math.cos(a),dy=.25*Math.sin(a)-.066;
        quad(p(x,y,.035),p(x+dx*.6-dy*.29,y+dy*.6+dx*.3,.128),
            p(x+dx,y+dy,.111),p(x+dx*.6+dy*.28,y+dy*.6-dx*.35,.087),tint(0x3f582e,.75+.6*rnd()));
      }
      if(rnd()<.64) continue;
      surface(92);
      const c=rnd()<.24?0xd29e8f:0xf0dfbc;
      for(let k=0;k<6;k++) {
        const a=k*TAU/6;
        const petal=t=>p(x+.079*Math.cos(t),y+.08*Math.sin(t),.168);
        tri(p(x,y,.15),petal(a),petal(a+.96),tint(c,.88+.034*k));
      }
    }
  }
}

function shrubbery(s,terrain,rnd) {
  // Junipers and hydrangeas on the shoulders of the carriage approach,
  // low enough under the sills to leave the rooms their light.
  for(const [u,v,w,r] of [[17.9,-11.74,10,.55],[22,-23,6,1.47],[26,21.5,4,1.15],[10.6,19,5,.61]]) {
    for(let j=0;j<11;j++) {
      const a=s*(u+w*((j+.5)/11-.5)),b=v+(rnd()-.5)*r*1.18;
      const [x,z]=toHill(a,b),y=terrain(x,z);
      const size=r*(.44+.58*rnd()),flower=j%4!==0;
      const col=tint(flower?0x4b6133:0x2b4933,.84+.33*rnd());
      for(let k=0;k<3;k++) {
        const dx=.42*size*Math.cos(2.4*k),dz=.45*size*Math.sin(2.4*k);
        const h=y+size*(.57+rnd()*.37),tip=h+(flower?.29:.83)*size;
        surface(flower?71+j%6:69);
        const root=[x+dx,y-.17,z+dz],top=[x+dx,tip,z+dz];
        const rim=Array.from({length:7},(_,i)=>{
          const t=i*TAU/7+k,r=(.5+.29*rnd())*size;
          return [x+dx+Math.cos(t)*r,h+size*(rnd()-.5)*.4,z+dz+Math.sin(t)*r];
        });
        for(let i=0;i<7;i++) {
          const l=rim[i],q=rim[(i+1)%7];
          if(flower) tri(root,l,q,tint(col,.79));
          else {
            const foot=([a,,b])=>[root[0]+(a-root[0])*.83,y-.11,root[2]+(b-root[2])*.83];
            quad(foot(l),l,q,foot(q),tint(col,.79));
          }
          tri(l,top,q,tint(col,1.06+.33*rnd()));
          if(i%2) tri(l,q,[l[0]+.14*dx,l[1]-.17*size,l[2]+.21*dz],tint(col,.97));
        }
        if(flower && k%2 && j%3) {
          surface(92);
          ring(x+dx,tip-.042,z+dz,.095,.113,.041,tint(j%2?0xe2dcca:0xd2c7b0,.85+.16*rnd()),6);
        }
      }
    }
  }
  surface(0);
}

function shoreRushes(s,terrain,rnd) {
  // Small broken patches either side of the view to the island.
  for(let i=0;i<8;i++) {
    const u=-42+s*(16+i*1.42+rnd());
    let lo=165,hi=239;
    for(let k=0;k<10;k++) {
      const v=(lo+hi)/2;
      if(terrain(...toHill(u,v))>.18) lo=v; else hi=v;
    }
    for(let j=0;j<12;j++) {
      const [x,z]=toHill(u+rnd()*1.7,lo+rnd()*2.5-1),y=terrain(x,z);
      if(y<-.27 || y>.64) continue;
      reedWind(3,y);
      for(let k=0;k<6;k++) {
        const a=TAU*rnd(),dx=Math.sin(a),dz=Math.cos(a);
        tri([x-.036*dz,y-.22,z+.036*dx],[x+.036*dz,y-.22,z-.036*dx],
          [x+.36*dx,y+.51+rnd()*.63,z+.36*dz],tint(0x768246,.72+rnd()*.47));
      }
    }
  }
  surface(0);
}
