// The straight portico overlooks the water. The rear entrance divides
// the exedra, so a guest can walk directly in from the carriage halt.
import {box,quad,tri,ring,surface} from './mesh.js';
const X=-93,Z=711,H=1.18,R=4.66;
const pt=(x,y,z)=>[X+x,H+y,Z+z];
const arc=(a,r,y)=>pt(r*Math.sin(a),y,r*Math.cos(a));
const face=(x,y,z,w,h,d,c,a=0)=>box(X+x,H+y,Z+z,w,h,d,c,a);
const stone=0xd7c6a6,ivory=0xe9dbbc,shadow=0xa6967f,bronze=0x394740,gold=0xaa8347;
const columns=[-4.35,-1.45,1.45,4.35];
const chairs=[[2.18,.52],[3.73,.52],[2.93,1.35]];
export const loggiaView={x:X+.64,z:Z+.84,yaw:-.39,pitch:-.133};
export const loggiaPlan=[
  [X-R,Z-4.12],[X+R,Z-4.12],
  ...Array.from({length:17},(_,i)=>arc(Math.PI*(8-i)/16,R,0)).map(([x,,z])=>[x,z]),
  [X-R,Z-4.12]
];
export function loggiaFloor(x,z){
  const u=Math.abs(x-X),v=z-Z;
  if(u>R||v< -5.38||v>5.8)return null;
  if(v< -4.12)return u<=3.54?H-.14*Math.min(3,Math.ceil((-4.12-v)/.42)):null;
  if(v<0||u*u+v*v<=R*R||(u<=1.2&&v<=R))return H;
  if(v>4.66&&u<1.2)return H-.112*Math.min(3,Math.ceil((v-4.66)/.38));
  return null;
}
export function loggiaBlocked(x,z,mounted){
  const a=x-X,u=Math.abs(a),v=z-Z;
  if(u>5.1||v< -5.5||v>5.9)return false;
  const r=Math.hypot(u,Math.max(v,0));
  if(mounted)return loggiaFloor(x,z)!==null||r<R+.24;
  if(r>R+.25)return false;
  if(v>-.2&&u>1.02&&r>3.49)return true;
  if(v<0&&v> -4.34&&u>4.1)return true;
  if(v< -3.94&&u>3.36&&v> -4.34)return true;
  if(Math.abs(v+1.21)<.47&&Math.abs(u-1.45)<.47)return true;
  if(a>1.6 && ((a-2.94)**2+(v-.52)**2<.63||chairs.some(([b,c])=>(a-b)**2+(v-c)**2<.31)))return true;
  return a< -3.2&&v>-.5&&v<1;
}
function ionic(x){
  const z=-1.21;
  face(x,0,z,.65,.16,.65,shadow);
  const turn=(y,r,h,t,col)=>ring(X+x,H+y,Z+z,r,h,t,col,12);
  turn(.16,.325,.12,.275,ivory);
  turn(.28,.25,2.84,.193,stone);
  turn(3.12,.224,.065,.22,ivory);
  turn(3.185,.21,.127,.286,shadow);
  face(x,3.31,z,.57,.106,.44,stone);
  face(x,3.416,z,.64,.084,.56,ivory);
  // Paired bolsters and their scrolls, visible from either direction.
  for(const s of [-1,1]){
    const centre=x+s*.212;
    const p=(a,r,d)=>pt(centre+s*Math.cos(a)*r,3.294+Math.sin(a)*r,z+d);
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5,b=a+Math.PI/5;
      quad(p(a,.11,-.225),p(a,.11,.225),p(b,.11,.225),p(b,.11,-.225),stone);
      for(const d of [-1,1]){
        tri(p(a,.11,d*.225),p(b,.11,d*.225),p(0,0,d*.225),ivory);
        const q=(j,r)=>p(j*Math.PI/5,.086-.005*j+r,.23*d);
        quad(q(j,0),q(j+1,0),q(j+1,-.015),q(j,-.015),shadow);
      }
    }
  }
}
function vault(){
  // Chordal wall, seat, cornice and zinc roof share the same stations.
  const n=20;
  for(let i=-n/2;i<n/2;i++){
    const a=i*Math.PI/n,b=(i+1)*Math.PI/n;
    const band=(r,h,t,k,c)=>quad(arc(a,r,h),arc(b,r,h),arc(b,t,k),arc(a,t,k),c);
    tri(pt(0,0,0),arc(a,R,0),arc(b,R,0),stone);
    band(R,-.76,R,0,shadow);
    if(i< -2||i>=2){
      band(4.54,0,4.54,3.5,stone);
      band(4.26,0,4.26,3.5,0xd1c1a3);
      band(4.245,.78,4.245,1.01,shadow);
      band(3.81,0,3.81,.37,shadow);
      band(3.68,.37,3.68,.51,stone);
      band(3.68,.51,4.26,.51,ivory);
      if(i===-3||i===2){
        const t=i===2?a:b;
        quad(arc(t,4.26,0),arc(t,4.54,0),arc(t,4.54,3.5),arc(t,4.26,3.5),stone);
        quad(arc(t,3.68,0),arc(t,4.26,0),arc(t,4.26,.51),arc(t,3.68,.51),shadow);
      }
    }
    tri(pt(0,3.5,0),arc(a,4.7,3.5),arc(b,4.7,3.5),0xb7b9a9);
    band(4.7,3.5,4.7,3.85,stone);
    band(4.7,3.85,4.85,3.96,ivory);
    band(4.85,3.96,4.85,4.04,ivory);
    band(4.85,4.04,4.5,4.04,shadow);
    band(4.5,4.04,4.5,4.27,stone);
    tri(pt(0,4.37,0),arc(a,4.5,4.27),arc(b,4.5,4.27),0x777e76);
    for(const r of [1.4,2.4,3.4]) {
      const A=a+.018,B=b-.018;
      quad(arc(A,r,3.488),arc(B,r,3.488),arc(B,r+.84,3.488),arc(A,r+.84,3.488),0x81877e);
      quad(arc(A+.012,r+.07,3.477),arc(B-.012,r+.07,3.477),arc(B-.012,r+.77,3.477),arc(A+.012,r+.77,3.477),0xded4bb);
    }
  }
  face(0,3.5,-.86,9.4,.35,1.72,stone);
  face(0,3.85,-.91,9.7,.19,1.82,ivory);
  face(0,4.04,-.77,9,.23,1.54,stone);
  face(0,4.27,-.77,9,.04,1.54,0x777e76);
  face(0,3.68,-1.726,9.41,.042,.032,gold);
  for(const s of [-1,1]){
    face(1.28*s,0,4.16,.27,3.5,.42,ivory);
    face(1.28*s,3.23,4.16,.41,.13,.51,stone);
    // Bronze fan grille beside the outer column.
    face(s*4.36,0,-.42,.24,.59,1.31,stone);
    face(s*4.36,.59,-.42,.31,.092,1.34,ivory);
    for(const h of [.7,2.12])face(s*4.36,h,-.42,.07,.06,1.31,bronze);
    for(let i=-2;i<=2;i++){
      face(s*4.36,.75,-.42+i*.235,.035,1.38,.035,bronze);
      face(s*4.36,1.36,-.42+i*.235,.054,.085,.083,gold);
    }
    face(s*4.36,0,-2.95,.28,.51,2.34,stone);
    face(s*4.36,.51,-2.95,.36,.083,2.34,ivory);
    face(s*4.05,0,-3.79,.65,.76,.65,stone);
    face(s*4.05,.76,-3.79,.74,.112,.74,ivory);
    ring(X+s*4.05,H+.87,Z-3.79,.14,.34,.36,shadow,10);
    ring(X+s*4.05,H+1.21,Z-3.79,.38,.085,.36,stone,10);
  }
}
export function buildLoggia(){
  surface(51);
  face(0,-.78,-2.06,R*2,.78,4.12,stone);
  for(let j=1;j<=3;j++){
    face(0,-.77,-4.12-(j-.5)*.42,7.08,.77-.14*j,.42,ivory);
    face(0,-.58,4.66+(j-.5)*.38,2.4,.58-.112*j,.38,stone);
  }
  face(0,-.59,4.51,2.4,.59,.3,stone);
  vault();
  surface(0);
  portico();
  for(const x of columns)ionic(x);
  // Diagonal marble inlay, leaving a plain border beneath the seat.
  surface(0);
  for(let j=-6;j<=5;j++)for(let i=-7;i<=7;i++){
    const z=.58*j,x=1.16*i+(j&1)*.58;
    if(Math.hypot(x,Math.max(0,z))>3.63)continue;
    quad(pt(x-.56,.012,z),pt(x,.012,z-.56),pt(x+.56,.012,z),pt(x,.012,z+.56),0x918e81);
  }
  ring(X+2.94,H,Z+.52,.33,.12,.095,bronze,8);
  ring(X+2.94,H+.12,Z+.52,.075,.61,.098,bronze,8);
  ring(X+2.94,H+.73,Z+.52,.56,.059,.56,ivory,16);
  for(const [x,z] of chairs){
    const a=Math.atan2(2.94-x,.52-z),s=Math.sin(a),c=Math.cos(a);
    const bar=(u,h,v,w,l,d,col)=>face(x+c*u+s*v,h,z-s*u+c*v,w,l,d,col,-a);
    for(const side of [-1,1]){
      bar(side*.192,0,-.176,.038,.96,.038,bronze);
      bar(side*.192,0,.176,.038,.45,.038,bronze);
    }
    bar(0,.45,0,.45,.045,.41,0x956c43);
    bar(0,.73,-.176,.42,.14,.031,bronze);
    bar(0,.915,-.176,.45,.045,.05,gold);
  }
  surface(39);
  face(-3.86,0,.34,.64,1.2,1.04,0x62472f);
  face(-3.86,1.2,.34,.72,.084,1.12,0x926e49);
  for(const s of [-1,1]){
    face(-3.53,.09,.34+s*.25,.047,1.02,.46,0x8e6541);
    face(-3.49,.57,.34+s*.097,.067,.065,.045,gold);
  }
  surface(0);
}

// A shallow zinc-backed pediment. The cornice returns behind the rake,
// leaving the original semicircular roof and its coffered soffit intact.
function portico(){
  const P=(x,y,d=0)=>pt(x,y,-1.81-d);
  for(const s of [-1,1]){
    const slope=(h,d)=>[P(0,5.03+h,d),P(s*4.72,4.04+h,d)];
    const strip=(a,d,b,e,c)=>{
      const [u,v]=slope(a,d),[w,t]=slope(b,e);
      quad(u,v,t,w,c);
    };
    tri(P(0,4.04),P(0,5.03),P(s*4.72,4.04),stone);
    tri(P(0,4.04,-1.81),P(0,5.03,-1.81),P(s*4.72,4.04,-1.81),shadow);
    strip(0,-1.81,0,.045,shadow);
    strip(0,.045,.09,.045,ivory);
    strip(.09,.045,.135,.135,stone);
    strip(.135,.135,.19,.135,ivory);
    strip(.19,.135,.19,-1.81,0x65736b);
    strip(.19,-1.81,0,-1.81,shadow);
    // Trailing bronze sprays either side of the central palmette.
    const leaf=(x,y,u,v,w,c)=>{
      const m=(x+u)/2,h=(y+v)/2;
      quad(P(x*s,y,.024),P(m*s,h+w,.046),P(u*s,v,.024),P(m*s,h-w,.035),c);
    };
    leaf(.03,4.16,2.91,4.23,.024,bronze);
    for(let i=0;i<6;i++){
      const x=.61+i*.37,y=4.17+i*.009;
      leaf(x,y,x+.38,y+.26-.031*i,.052,bronze);
      leaf(x,y,x+.33,y-.102,.039,gold);
    }
    for(let i=1;i<=4;i++)leaf(0,4.16,i*.15,4.88-i*i*.027,.092,gold);
  }
  quad(P(0,4.14,.04),P(-.073,4.61,.06),P(0,4.9,.04),P(.073,4.61,.06),gold);
  face(0,4.041,-1.81,9.55,.067,.17,ivory);
  face(0,3.506,-1.738,9.45,.077,.095,ivory);
  // Three exposed faces per dentil. The rear and top meet the entablature.
  for(let i=-20;i<=20;i++){
    const x=i*.23,q=(s,y,d)=>P(x+s*.067,y,d);
    for(const s of [-1,1])quad(q(s,3.75,-.09),q(s,3.75,0),q(s,3.85,0),q(s,3.85,-.09),shadow);
    quad(q(-1,3.75,0),q(1,3.75,0),q(1,3.85,0),q(-1,3.85,0),ivory);
    quad(q(-1,3.75,-.09),q(1,3.75,-.09),q(1,3.75,0),q(-1,3.75,0),stone);
  }
  // Slender gilded fillets and vertical flutes follow the taper of each shaft.
  for(const x of columns){
    for(let j=0;j<12;j++){
      const a=(j+.5)*Math.PI/6;
      const f=(y,t)=>{
        const r=(.25-.057*(y-.28)/2.84)*.97;
        return pt(x+r*Math.cos(a)-t*Math.sin(a),y,-1.21+r*Math.sin(a)+t*Math.cos(a));
      };
      quad(f(.4,-.019),f(.4,.019),f(3.02,.016),f(3.02,-.016),0xc0ad8d);
    }
    for(const [y,r] of [[.28,.258],[3.08,.202]])ring(X+x,H+y,Z-1.21,r,.034,r,gold,12,1,false);
  }
  // A continuous panelled dado and inset fields above the curved seat.
  for(let i=-10;i<10;i++){
    if(i>=-2&&i<2)continue;
    const panel=(r,u,h,k,c)=>{
      const a=(i+u)*Math.PI/20,b=(i+1-u)*Math.PI/20;
      quad(arc(a,r,h),arc(b,r,h),arc(b,r,k),arc(a,r,k),c);
    };
    panel(4.23,0,1,1.065,ivory);
    panel(4.24,.065,1.25,3.23,shadow);
    panel(4.226,.12,1.294,3.186,ivory);
    panel(4.212,.18,1.34,3.14,0xd1c3aa);
    panel(4.56,.09,.47,3.2,shadow);
    panel(4.58,.16,.54,3.13,stone);
  }
}
