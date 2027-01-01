// Broken shelves of washed stone, on the actual triangles of both banks.
// The four berths, Seehalle, sluices and the ride into the water stay open.
import {lake,island} from './estate.js';
import {pathIndex} from './groundcover.js';
import {tri,randomStream,tint,surface,TAU} from './mesh.js';

const {sin,cos}=Math;
const stone=[0x988e7d,0x84796d,0x77756d,0xa4977d,0x686961,0x837766,0x9c9689];
// Scale, spacing and local stone underlay vary around the shore. The
// garden front is close picked. Silt hides most of the shoal at the brook.
const banks={
  landing:[.68,.79,0xc8b79e], private:[.56,.44,0xa49981],
  weir:[1.12,.85,0x716045], wood:[.97,.75,0x5d6552],
  brook:[.58,.39,0x74634d], south:[1.08,.68,0xa08d70],
  island:[.82,.82,0x565846]
};
function reach(x,z){
  if(z>383 && z<516 && x> -160 && x<6) {
    if(x< -136 || (x< -103 && z>455))return banks.south;
    if((x> -90 && z<424) || (x< -110 && z<414))return banks.brook;
    return banks.island;
  }
  if(z<354 && x> -61 && x<55)return banks.landing;
  if(z<365 && x> -181 && x<=-61)return banks.private;
  if(x<=-197 && z<458)return banks.weir;
  if((z>570 && x> -154 && x<55) || (x>350 && z>510))return banks.brook;
  return x<78?banks.wood:banks.south;
}
function sheltered(x,z) {
  if(z>604 && z<636 && Math.abs(x-190)<4)return true;
  if(z>651 && z<680 && Math.abs(x+46)<4)return true;
  return (z<352 && (Math.abs(x+31)<7 || Math.abs(x)<2.4 ||
    Math.abs(x+3)<1.7 || (x> -26 && x< -12))) ||
    (Math.abs(x+99)<5 && z<410 && z>384) || (x< -409 && z<326) || (x>500 && z>564);
}

// Asymmetric shoulders, a worn crown and a buried skirt. Darkening the
// foot gives a contact shadow even beyond the sun's depth map.
function cobble(x,y,z,r,t,c,rng) {
  const w=r*(.51+.41*rng()),h=r*(.38+.62*rng()),a=cos(t),b=sin(t);
  const point=(u,v,l)=>[x+a*u*r-b*v*w,y+l*h,z+b*u*r+a*v*w];
  const top=point(rng()*.46-.23,rng()*.38-.19,.76+.24*rng());
  const rim=[],base=[],n=r<.13?5:8;
  const tilt=.32*(rng()-.5);
  for(let i=0;i<n;i++) {
    const angle=TAU*(i+.37*rng())/n,u=cos(angle),v=sin(angle);
    const size=.79+.27*rng();
    base.push(point(u*size,v*size,-.4-.44*rng()));
    rim.push(point(.83*u*size,.83*v*size,.28+.34*rng()+tilt*u));
  }
  const foot=tint(c,.48),cap=tint(c,1.19);
  for(let i=0;i<n;i++) {
    const j=(i+1)%n,side=tint(c,.84+.17*rng());
    tri(base[i],rim[i],base[j],foot,side,foot);
    tri(base[j],rim[i],rim[j],foot,side,c);
    tri(rim[i],top,rim[j],side,cap,c);
  }
}

// Notched floating leaves form small colonies away from the launches.
function leaves(x,z,rng) {
  surface(247);
  const r=.077+.102*rng(),angle=rng()*TAU,y=.012+.018*rng();
  const c=tint(rng()>.26?0x536627:0x7a7b32,.78+.43*rng());
  const mid=[x,y,z];
  let last;
  for(let j=0;j<=10;j++) {
    const a=angle+j*.581,u=cos(a),v=sin(a);
    const p=[x+r*u,y+.005+.009*rng(),z+r*v*.89];
    if(last) tri(mid,last,p,tint(c,.74),c,tint(c,1.16));
    last=p;
  }
}

export function buildShore(ground) {
  const onPath=pathIndex(),rng=randomStream(37911);
  function group(x,z,t,n,scale) {
    const u=cos(t),v=sin(t),tone=Math.floor(rng()*stone.length);
    const [size,density,local]=reach(x,z);
    scale*=size;
    n=Math.ceil(n*density);
    const spread=1.13+2.5*rng();
    surface(248);
    for(let j=0;j<n;j++) {
      const r=scale*(j===0?.31+.23*rng():.046+.225*rng()**2);
      const l=j?(rng()-.5)*spread*2:0,k=j?(rng()-.44)*2.48:0;
      const a=x+l*u-k*v,b=z+l*v+k*u;
      if(sheltered(a,b) || onPath(a,b)) continue;
      const y=ground(a,b);
      if(y<-.25 || y>.48 || y<-.08-r*.63) continue;
      const c=(j%3===0)?local:stone[rng()<.54?tone:Math.floor(rng()*stone.length)];
      cobble(a,y,b,r,t+1.6*rng()-.8,tint(c,.86+.23*rng()),rng);
    }
  }
  for(const outline of [lake,island]) for(let i=0;i<outline.length;i++) {
    const [x,z]=outline[i],[a,b]=outline[(i+1)%outline.length];
    const length=Math.hypot(a-x,b-z),u=(a-x)/length,v=(b-z)/length;
    // Broken spits carry sparse shingle. Avoid multiplying the number of
    // cobble groups with the short survey segments on either arm.
    const spacing=x< -328 || x>350 ? 1.8 : 1;
    for(let l=rng()*13*spacing;l<length;l+=(8+24*rng())*spacing) {
      // Search across the survey line, which sometimes lies several
      // metres inland of the irregular edge of the water.
      let best=1,X,Z;
      for(let k=-4;k<=4;k++) {
        const px=x+u*l-v*k,pz=z+v*l+u*k,d=Math.abs(ground(px,pz)-.046);
        if(d<best) {best=d;X=px;Z=pz;}
      }
      if(best<.19) group(X,Z,Math.atan2(v,u),5+Math.floor(rng()*9),.59+.55*rng());
    }
  }
  for(const p of [[-6,322.4,-.51],[-.46,320,.06],[-16,314.3,.9],[-21,309.6,-.27],
    [7,323.5,.38],[24,321.5,-.24],[-44,311,-.43],[-93,405,1.1]]) group(...p,19,1.04);
  for(const [x,z] of [[-15,319],[-22,312],[7,326],[21,325],[-43,314],[-82,336],
    [-125,310],[-82,418],[-119,409],[-118,451],[100,418],[95,420],[119,400],[-65,586],
    [384,537],[404,536],[442,548],[462,551],[479,559]]) {
    for(let j=0;j<(x>350?12:45);j++) {
      const a=x+(rng()-.5)*4.3,b=z+(rng()-.5)*2.95;
      if(sheltered(a,b)) continue;
      const y=ground(a,b);
      if(y<-.11 && y>-.95) leaves(a,b,rng);
    }
  }
  surface(0);
}

// Grain B and A carry a tile of graded aggregate. The relief and hue
// of each chip are sampled together and vanish into ordinary mip levels.
export function aggregate(grain) {
  const rng=randomStream(2453);
  for(let i=0;i<65536;i++) {
    grain[4*i+2]=101+54*rng();
    grain[4*i+3]=96+58*rng();
  }
  for(let i=0;i<2550;i++) {
    const x=256*rng(),z=256*rng(),t=TAU*rng(),u=cos(t),v=sin(t);
    const r=1.2+4.3*rng()**2,s=r*(.45+.51*rng()),tone=30+211*rng();
    for(let a=Math.floor(x-r-1);a<=x+r+1;a++) for(let b=Math.floor(z-r-1);b<=z+r+1;b++) {
      const X=a-x,Z=b-z;
      const d=((X*u+Z*v)/r)**2+((Z*u-X*v)/s)**2+.22*(rng()-.5);
      if(d>1.22) continue;
      const k=4*((a&255)+256*(b&255));
      grain[k+2]=d>1?58:Math.max(38,Math.min(252,137-58*(X+Z)/r+49*(1-d)));
      grain[k+3]=tone;
    }
  }
}

export const waterEdgeGLSL=`
vec3 bankEarth(vec3 turf,vec3 p,float path,float d) {
  if(p.y>1.15 || p.y< -1.7 || p.z<292. || p.z>690. || p.x< -450. || p.x>554.) return turf;
  float shoal=noise(p.xz*.41);
  float fleck=noise(p.xz*5.7);
  float band=p.y+.32*(shoal-.5)+.117*(fleck-.5);
  float open=(1.-smoothstep(.04,.84,band))*(1.-path);
  if(open<.005) return turf;
  vec3 silt=mix(vec3(.324,.277,.193),vec3(.686,.599,.447),smoothstep(.17,.87,shoal+.25*fleck));
  // Larger stones grade down to grit where the gravel meets the mud.
  vec2 rock=texture(grain,p.xz*.19).ba-.5;
  vec2 grit=texture(grain,p.xz*.79+rock*.012).ba-.5;
  float wash=smoothstep(.31,.74,noise(p.xz*.93)+.28*fleck);
  silt+=.12*(fleck-.5)+(.63*rock.x+.42*rock.y)*wash+.34*grit.x+.24*grit.y;
  float wet=1.-smoothstep(.013,.246,p.y+.074*(fleck-.5));
  silt*=1.-.28*wet-.13*weatherFx.y;
  float moss=smoothstep(.47,.82,noise(p.xz*1.72)+.13*fleck-.33*shoal);
  silt=mix(silt,vec3(.226,.268,.115)+.13*grit.x,moss*wet*.72*cycle.x);
  // A very narrow wet line travels only a few centimetres up the bank.
  float wave=.016*sin(dot(p.xz,vec2(1.54,2.44))+clock*2.4+shoal*3.);
  silt+=vec3(.105,.13,.138)*(1.-smoothstep(.0,.038,abs(p.y-wave)))*(1.-smoothstep(7.,29.,d));
  if(p.y<0.) silt=mix(silt,vec3(.087,.187,.143),smoothstep(0.,1.56,-p.y));
  return mix(turf,silt,open);
}
vec3 bankStone(vec3 base,vec3 p,vec3 n) {
  vec2 uv=p.xz+p.y*vec2(.43,.84);
  float pits=noise(uv*76.);
  float strata=noise(vec2(p.x+p.z,7.*p.y+.3*p.x)*5.);
  float stain=noise(uv*7.)+.19*(pits-.5);
  float wet=1.-smoothstep(.01,.16,p.y+.075*(stain-.5));
  base+=.09*(strata-.5)+.11*(pits-.5)+.063*smoothstep(.74,.85,strata);
  base=mix(base,vec3(.242,.285,.133)+.08*pits,.57*smoothstep(.58,.89,stain)*wet);
  base*=1.-.27*wet-.105*weatherFx.y;
  float frost=cycle.w*smoothstep(.34,.83,n.y)*smoothstep(.03,.2,p.y+.09*(pits-.5));
  return mix(base,vec3(.87,.907,.935),frost);
}`;
