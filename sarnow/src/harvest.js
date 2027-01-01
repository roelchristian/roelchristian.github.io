// Working strips in the upper valley. Keep low straw and tools in the
// ordinary terrain batches, so the existing distance tests apply to them.
import {terrain,trees} from './estate.js';
import {cropStrips,hayParcels,meadows,woods} from './landPlan.js';
import {tri,quad,box,surface,tint,randomStream,TAU} from './mesh.js';
import {drying,sheaves,stubble} from './harvestSeason.js';

// The loftier ricks stay out over winter. Draw the skirt down into the
// ground and build the cap a little off centre around its projecting pole.
function rick(x,z,large,rng) {
  const h=terrain(x,z),r=large?1.65+rng()*.43:.87+rng()*.31;
  const H=r*(large?1.76+rng()*.38:1.12+rng()*.24);
  const n=large?9:6,phase=TAU*rng(),bark=0x765332;
  const gold=tint(large?0xb89c60:0xccb668,.89+.14*rng());
  surface(large?69:drying);
  const rows=[];
  for(let i=0;i<n;i++) {
    const a=phase+i*TAU/n,u=r*Math.cos(a),v=r*Math.sin(a);
    const p=(d,t)=>[x+d*u,h+t,z+d*v];
    rows.push([p(.91,-.52),p(.94+rng()*.12,H*(large?.47:.32)+rng()*.11),
      p(.57+rng()*.11,H*.81)]);
  }
  const top=[x+.12,h+H,z-.08];
  for(let i=0;i<n;i++) {
    const [a,b,c]=rows[i],[d,e,f]=rows[(i+1)%n];
    quad(a,b,e,d,tint(gold,.69+.1*rng()));
    quad(b,c,f,e,tint(gold,.84+.16*rng()));
    tri(c,top,f,tint(gold,.98+.12*rng()));
    if(large) {
      const w=b.map((v,j)=>v*.75+.25*e[j]);
      tri(b,w,[c[0]+.22*(c[0]-x),c[1]-.15,c[2]+.22*(c[2]-z)],tint(gold,.78));
    }
  }
  if(large) {
    box(top[0],h+H-.23,top[2],.083,.56,.083,bark);
    trees.push([x,z,r*.93]);
  }
}

// A pair of sloping, bound bundles. The ears splay above each straw tie.
function stook(x,z,angle,rng) {
  const y=terrain(x,z),u=Math.cos(angle),v=Math.sin(angle);
  surface(sheaves);
  for(const side of [-1,1]) {
    const H=1.15+.17*rng(),c=tint(0xd1a658,.9+.17*rng());
    const section=(t,r)=>Array.from({length:5},(_,i)=>{
      const a=TAU*i/5,b=side*(.41-.35*t)+r*Math.cos(a),d=r*Math.sin(a);
      return [x+u*b-v*d,y+t*H,z+v*b+u*d];
    });
    const foot=section(-.11,.36),waist=section(.59,.165),tie=section(.65,.159),ears=section(1,.26);
    for(let i=0;i<5;i++) {
      const j=(i+1)%5;
      quad(foot[i],foot[j],waist[j],waist[i],tint(c,.84+.15*rng()));
      quad(waist[i],waist[j],tie[j],tie[i],0x896332);
      quad(tie[i],tie[j],ears[j],ears[i],tint(c,1.07));
      const tip=ears[i].slice();
      tip[1]+=.12+.15*rng();
      tri(ears[i],ears[j],tip,tint(c,1.21));
    }
    for(let j=1;j<4;j++) tri(ears[0],ears[j],ears[j+1],tint(c,1.13));
  }
}

// Wooden hay rake with a pegged head, its handle propped against the heap.
function rake(x,z,angle,kind) {
  surface(kind);
  const u=Math.cos(angle),v=Math.sin(angle),h=terrain(x,z);
  const p=(a,b,y)=>[x+u*a-v*b,h+y,z+v*a+u*b];
  box(x,h+.1,z,.72,.056,.05,0x92643d,angle);
  for(let i=-5;i<=5;i++) {
    const [a,,b]=p(i*.064,0,0);
    box(a,h-.03,b,.021,.13,.022,0xba8959,angle);
  }
  for(const [a,b] of [[.023,0],[0,.023]])
    quad(p(a,b,.13),p(-a,-b,.13),p(-a,.91-b,1.63),p(a,.91+b,1.63),0xb78a54);
  for(const side of [-1,1]) quad(p(.27*side,0,.14),p(.24*side,0,.14),
    p(0,.23,.5),p(0,.23,.54),0x88613c);
}

function swath(x,z,rng,clear) {
  surface(drying);
  let last;
  for(let i=0;i<10;i++) {
    const a=x+i*1.29,b=z-i*.53+.16*Math.sin(i);
    if(!clear(a,b)) break;
    const y=terrain(a,b),r=.41+.26*rng();
    const row=[[a-.17,y-.41,b-r],[a,y+.19+rng()*.17,b],[a+.17,y-.41,b+r]];
    if(last) for(let j=0;j<2;j++)
      quad(last[j],last[j+1],row[j+1],row[j],tint(0xc6b164,.82+rng()*.23));
    last=row;
  }
}

export function harvest(clear,reserve,inside) {
  const rng=randomStream(89505);
  // A second cut near the Water meadows viewpoint. Keep this group
  // independent of the number of trees and random placements elsewhere.
  const hay=randomStream(4939);
  for(const [x,z] of [[-619,-744],[-644,-736],[-651,-725]]) {
    if(!clear(x,z)) continue;
    rick(x,z,false,hay);
    if(x===-619) rake(x,z+1.65,.16,drying);
    reserve(x,z,3);
    for(const offset of [3.5,6.1]) swath(x-1,z+offset,hay,clear);
  }
  // Broken lengths of freshly raked hay between the standing cocks.
  for(const poly of hayParcels) {
    const xx=poly.map(p=>p[0]),zz=poly.map(p=>p[1]),x0=Math.min(...xx),z0=Math.min(...zz);
    for(let j=0;j<38;j++) {
      const x=x0+(Math.max(...xx)-x0)*rng(),z=z0+(Math.max(...zz)-z0)*rng();
      if(!inside(poly,x,z)||!clear(x,z)) continue;
      const large=rng()<.35;
      for(let k=0;k<4;k++) {
        const a=x+10*k,b=z-6*k+rng()*3;
        if(!clear(a,b)||!inside(poly,a,b)) continue;
        rick(a,b,large&&k<2,rng);
        if(!k && j%5===0) rake(a,b-(large?2.26:1.49),0,drying);
        reserve(a,b,5);
      }
      if(!large) for(let i=0;i<3;i++)
        swath(x+2,z+5+3*i,rng,(a,b)=>clear(a,b)&&inside(poly,a,b));
    }
  }

  // Choose early cereal holdings by the same painter's order as the
  // terrain mask. Keep working parties clear of banks, baulks and lanes.
  const plots=cropStrips().reverse(),worked=[];
  function grain(x,z) {
    if(!clear(x,z) || meadows.some(p=>inside(p,x,z)) || woods.some(p=>inside(p,x,z))) return;
    const plot=plots.find(p=>inside(p.points,x,z));
    if(!plot) return;
    const {angle,strips}=plot,u=(x-plot.x)*Math.cos(angle)+(z-plot.z)*Math.sin(angle);
    return strips.some(({a,w,colour})=>u>a+3 && u<a+w-1 &&
      (colour==='#bcac65'||colour==='#b1a258'))?plot:undefined;
  }
  function row(x,z,close=false) {
    if(worked.some(([a,b])=>(x-a)**2+(z-b)**2<65**2)) return false;
    const plot=grain(x,z);
    if(!plot) return false;
    const {angle}=plot,u=Math.cos(angle),v=Math.sin(angle);
    const at=(l,d)=>[x+u*l-v*d,z+v*l+u*d];
    for(const i of [-2,0,2]) {
      const [a,b]=at(0,i*6);
      if(grain(a,b)!==plot || Math.abs(terrain(a+1,b)-terrain(a-1,b))>.27 ||
          Math.abs(terrain(a,b+1)-terrain(a,b-1))>.27) return false;
    }
    worked.push([x,z]);
    for(let i=-2;i<=2;i++) {
      const [a,b]=at(.55*rng(),i*5.6+.7*rng());
      stook(a,b,angle,rng);
      if(!i && (close || worked.length%3===0)) rake(a+.86*v,b-.86*u,angle,sheaves);
    }
    // Short cut straw, some bent at the foot. Denser around the overlook.
    surface(stubble);
    for(let i=0;i<(close?24:9);i++) {
      const l=i*.5-(close?8:2),d=rng()*6-8;
      for(let j=0;j<(close?37:13);j++) {
        const [a,b]=at(l+rng()*.18,d+j*.35+rng()*.27);
        // A scythe leaves a tuft of differently inclined stems at each root.
        const y=terrain(a,b),h=.11+.11*rng(),lean=.11*rng()-.055;
        for(let k=-1;k<=1;k++) {
          const c=a+.019*k,e=b-.014*k;
          const tip=[c+lean+.047*k,y+h*(.66+.52*rng()),e+.09*rng()-.045];
          const w=k===0?.024:.016;
          tri([c-w,y-.08,e+w*k],[c+w,y-.08,e-w*k],tip,k===0?0xdfb96a:0xc39e56);
        }
      }
    }
    return true;
  }
  // Keep the stooks on the gentle rye strip below the Belweder slope.
  row(942,-696,true);
  row(941,-672);
  // Ends of strips within sight of the valley roads, either side of
  // Zalesie, the water meadows and the approach to the long fields farm.
  for(const [x,z] of [[-971,-573],[-947,-718],[-1164,-921],[-1235,-1048],
    [512,-992],[681,-1039],[777,-1065],[176,-714],[192,-615],[207,-516],
    [-197,-407],[-47,-405],[1192,-177],[1229,-270],[1322,-541],[1355,-636],
    [496,-473],[534,554],[611,457],[659,537]]) row(x,z);
  // Oats behind the yard and the glade's rye and oats. The sheaves
  // lean across the furrows. Reuse the existing seasonal draw windows.
  const farm=randomStream(18850910);
  for(const [x,z,slope] of [[1077,869,.5],[2185,887,.35],[2280,792,.35]]){
    for(let i=-2;i<=2;i++){
      const d=5.2*i+.5*farm();
      stook(x+slope*d,z+d,-Math.atan(slope),farm);
    }
  }
  for(let i=0;i<3;i++){
    rick(1065+i*4,934+i*6,false,farm);
    swath(1064+i*3,968+i*7,farm,clear);
  }
  surface(0);
}
