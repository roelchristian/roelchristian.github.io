import {surveyDepthGLSL,surveyHeight} from './airVisibility.js';
import {lightSpace} from './shaders.js';
import {localMesh,box,quad,tri,ring,surface,randomStream} from './mesh.js';
import {COATS} from './coats.js';
import {horse} from './studRooms.js';

const leather=0x38211a, brass=0xb39350, green=0x203c32, enamel=0x171e1c, seat=0x5c342b;
export function strap(a,b,w,col=leather) {
  const [x,y,z]=a,[u,v,t]=b;
  const dx=u-x,dy=v-y,dz=t-z,r=Math.hypot(dx,dz)||1;
  const f=w*.5/r;
  quad([x-dz*f,y,z+dx*f],[u-dz*f,v,t+dx*f],[u+dz*f,v,t-dx*f],[x+dz*f,y,z-dx*f],col);
  if(Math.abs(dy)>r) quad([x-w/2,y,z],[u-w/2,v,t],[u+w/2,v,t],[x+w/2,y,z],col);
  else quad([x,y-w/2,z],[u,v-w/2,t],[u,v+w/2,t],[x,y+w/2,z],col);
}
export function buildCoach() {
  const rng=randomStream(1723);
  const iron=0x3d3c37, lining=0x743e30, welt=0x915c41, gilt=0xd2af68;
  // Raised box and lower well, with a pleated leather dash on the footboard.
  surface(22);
  box(0,.74,-.73,1.44,.084,3.02,green);
  box(0,.82,-.10,1.43,.54,.59,green);
  box(0,.97,.46,1.39,.055,.59,0x443027);
  for(let i=-6;i<=6;i++) box(.1*i,1.025,.46,.013,.009,.55,iron);
  box(0,.82,-1.94,1.42,.26,.51,green);
  box(0,.82,-2.21,1.48,.81,.10,green);
  for(const [z,y,h] of [[-.10,1.36,.21],[-1.91,1.08,.41]]) {
    surface(25);
    box(0,y,z,1.43,.113,.55,seat);
    box(0,y+.067,z+.276,1.41,.008,.008,welt);
    box(0,y+.08,z-.296,1.46,h+.055,.092,leather);
    for(let i=-4;i<=4;i++) {
      const x=i*.156;
      box(x,y+.106,z-.229,.152,h,.056,i%2?seat:0x61372d);
      box(x,y+.106+h,z-.224,.155,.009,.051,welt);
      box(x,y+.106+h*.55,z-.197,.022,.022,.01,leather);
    }
  }
  // Folded hood bows with layered, scalloped edges around the rear seat.
  for(let i=0;i<3;i++) {
    const y=1.59+.053*i,d=-2.33+.051*i;
    box(0,y,d,1.55,.065,.095,i===1?0x342d29:0x211f20);
    box(0,y+.042,d-.048,1.55,.008,.009,0x52433b);
  }
  surface(25);
  const dash=(x,y)=>[x,y,.745+.16*(y-1)-.102*x*x];
  for(let i=-8;i<8;i++){
    const x=i*.095,u=x+.095;
    quad(dash(x,.81),dash(x,1.45),dash(u,1.45),dash(u,.81),i%2?0x382722:0x412e26);
    strap(dash(x,.97),dash(x,1.435),.012,leather);
    strap(dash(x,1.451),dash(u,1.451),.043,enamel);
    surface(21);
    strap(dash(x,1.411),dash(u,1.411),.009,brass);
    if(i%2===0) box(x,1.374,dash(x,1.374)[2]-.009,.012,.012,.012,gilt);
    surface(25);
  }
  surface(0);
  // Perch, fifth wheel and iron-bound pole.
  box(0,.544,-.62,.104,.099,2.18,green);
  ring(0,.54,.47,.29,.052,.29,iron,20);
  ring(0,.592,.47,.276,.16,.167,enamel,20);
  surface(19);
  box(0,.48,.48,.15,.305,.162,iron);
  box(0,.72,2.01,.087,.084,3.18,green);
  for(const z of [.85,1.19,3.43,3.55]) box(0,.712,z,.098,.1,.059,z>3?brass:iron);
  box(0,.755,3.54,.93,.079,.07,green);
  for(const side of [-1,1]) {
    surface(22);
    // Dropped door waist, lined panels and folding step.
    const x=.732*side;
    const rail=[[-2.24,1.59],[-1.62,1.49],[-1.38,1.38],[-1.15,1.234],[-.55,1.234],[-.35,1.46],[.19,1.45],[.74,1.45]];
    for(let i=1;i<rail.length;i++) {
      const [z,h]=rail[i-1],[v,k]=rail[i];
      quad([x,.77,z],[x,h,z],[x,k,v],[x,.77,v],i===4?0x28493b:green);
      strap([x,h,z],[x,k,v],.061,enamel);
      strap([x,h-.049,z],[x,k-.049,v],.012,brass);
    }
    for(const z of [-1.15,-.55]) {
      box(x,.77,z,.034,.47,.026,enamel);
      strap([x,.79,z],[side*.934,.42,z],.036,iron);
    }
    box(x,1.118,-.646,.112,.023,.123,brass);
    box(x,.8,-.73,.049,.044,3.04,enamel);
    box(side*.91,.399,-.85,.275,.033,.555,iron);
    for(let j=-2;j<=2;j++) box(side*.91,.432,-.85+j*.096,.238,.01,.018,0x74604a);
    for(let i=0;i<3;i++) strap([side*.77,1.3,-1.49],[side*.77,1.62+i*.053,-2.33+i*.051],.061,i===1?iron:enamel);
    box(side*.769,1.266,-1.49,.065,.07,.07,brass);
    // Fine coach lining and clipped corners, kept clear of the door joint.
    const panel=(y,z)=>[side*.736,y,z];
    for(const [lo,hi] of [[-2.19,-1.213],[-1.112,-.588],[-.502,.147]]){
      const border=[[.88,lo+.034],[.914,lo],[1.117,lo],[1.151,lo+.034],
        [1.151,hi-.034],[1.117,hi],[.914,hi],[.88,hi-.034]];
      border.forEach((a,i)=>strap(panel(...a),panel(...border[(i+1)%8]),.009,0xac4e36));
    }
    // Bent seat rail and sockets, lower edge of the apron and door furniture.
    surface(21);
    const railX=side*.693;
    ring(railX,1.44,-.385,.013,.194,.013,brass,8);
    strap([railX,1.628,-.385],[railX,1.628,.086],.023,brass);
    strap([railX,1.628,.086],[railX,1.59,.13],.022,brass);
    ring(railX,1.44,.13,.013,.155,.013,brass,8);
    for(const y of [.885,1.072]){
      box(side*.754,y,-1.15,.013,.034,.114,brass);
      ring(side*.762,y-.011,-1.15,.012,.056,.012,gilt,6);
    }
    ring(side*.789,1.092,-.645,.022,.061,.022,brass,8);
    box(side*.79,1.139,-.702,.03,.019,.137,gilt);
    surface(25);
    const belt=side*.506;
    strap([belt,1.578,-2.39],[belt,1.774,-2.29],.046,leather);
    strap([belt,1.774,-2.29],[belt,1.774,-2.17],.046,leather);
    strap([belt,1.774,-2.17],[belt,1.541,-2.16],.046,leather);
    box(belt,1.772,-2.22,.055,.008,.016,brass);
    for(const z of [-1.71,.47]) {
      const rear=z<0,r=rear?.64:.48;
      surface(rear?0:19);
      box(side*.48,r-.036,z,.96,.072,.074,iron);
      // Paired leaf packs curving away from the axle seat.
      for(const sign of [-1,1]) for(let i=0;i<6;i++) {
        const p=j=>[side*.58,r+.084+.066*(1-(j/3-1)**2)*sign,z+(j/3-1)*(rear?.48:.33)];
        strap(p(i),p(i+1),.047,sign===1?iron:enamel);
      }
      box(side*.58,r,z,.089,rear?.166:.266,.094,iron);
      if(!rear) strap([side*.57,r,.47],[0,.75,1.19],.059,green);
      surface(rear?17:18);
      // Turned nave, dished spokes, painted felloes and an iron tyre.
      const polar=(a,d,w)=>[side*(.94+w),r+d*Math.cos(a),z+d*Math.sin(a)];
      const lathe=(n,profile)=>{
        for(let i=0;i<n;i++){
          const a=2*Math.PI*i/n,b=2*Math.PI*(i+1)/n;
          for(let j=1;j<profile.length;j++){
            const [s,u]=profile[j-1],[t,v,c]=profile[j];
            quad(polar(a,s,u),polar(b,s,u),polar(b,t,v),polar(a,t,v),c);
          }
        }
      };
      lathe(32,[[r-.065,-.026],[r,-.026,green],[r,.026,iron],[r-.014,.026,enamel],[r-.028,.026,0x365343],[r-.038,.026,0xa44c36],[r-.065,.026,0x365343],[r-.065,-.026,green]]);
      lathe(12,[[.075,-.104],[.088,.046,green],[.086,.063,brass],[.064,.089,enamel],[.048,.116,brass],[0,.116,gilt]]);
      const n=rear?14:12;
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n;
        const root=k=>polar(a+k*.238,.078,.027),tip=k=>polar(a+k*.026,r-.06,0);
        quad(root(-1),root(1),tip(1),tip(-1),0x476653);
        quad(polar(a,.078,.006),polar(a,.078,.048),polar(a,r-.06,.015),polar(a,r-.06,-.015),green);
      }
    }
    surface(0);
    // Lamp irons, fluted oil reservoirs, bevelled glazing and vented caps.
    const lx=.788*side;
    strap([x,1.341,.61],[lx,1.455,.75],.041,iron);
    surface(21);
    ring(lx,1.421,.75,.033,.116,.054,brass,8);
    ring(lx,1.537,.75,.053,.051,.109,enamel,8);
    ring(lx,1.588,.75,.111,.012,.111,gilt,8);
    surface(20);
    ring(lx,1.60,.75,.099,.157,.096,0xc9af80,8);
    surface(21);
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4;
      box(lx+.098*Math.cos(a),1.598,.75+.098*Math.sin(a),.014,.16,.014,brass);
    }
    ring(lx,1.757,.75,.116,.012,.116,gilt,8);
    surface(0);
    ring(lx,1.769,.75,.116,.056,.041,enamel,8);
    ring(lx,1.825,.75,.039,.028,.039,iron,8);
    surface(21);
    ring(lx,1.853,.75,.054,.019,.013,brass,8);
    surface(0);
    const base=side*.57;
    const P=(u,y,v)=>[base+u,y-.07,2.35+v];
    let head,body;
    const coat=side===1?0:2;
    horse({P,team:true,motion:i=>surface(1+i),tack:(b,h)=>{head=h;body=b;}},coat,false,rng);
    // Fit each set of harness to the actual stature, neck turn and poll of its horse.
    const black=0x211b19,edgeLeather=0x79503a,metal=0xd0ad65;
    const run=(points,w,c=leather)=>{
      for(let i=1;i<points.length;i++) strap(points[i-1],points[i],w,c);
    };
    const stud=(p,r=.018)=>ring(...p,r,r*1.24,r*.64,metal,7);
    const loop=([x,y,z],r,axis=0)=>{
      const at=(i,d)=>{
        const a=i*Math.PI/5,b=d*Math.cos(a),h=d*Math.sin(a);
        return axis?[x+b,y+h,z]:[x,y+h,z+b];
      };
      for(let i=0;i<10;i++) quad(at(i,r),at(i+1,r),at(i+1,r-.009),at(i,r-.009),i<5?metal:brass);
    };
    // Short swingle-trees, each taking both traces from one collar.
    surface(19);
    box(base*.5,.73,.87,.60,.059,.063,green);
    box(base,.785,.93,.82,.049,.048,enamel);
    stud([base,.783,.925],.034);
    surface(12);
    const band=(i,h)=>body(.362*Math.cos(i*Math.PI/16),1.10-.055*Math.sin(i*Math.PI/16)+h,
                           .06-.431*Math.sin(i*Math.PI/16));
    for(let i=0;i<16;i++){
      quad(band(i,0),band(i+1,0),band(i+1,.086),band(i,.086),black);
      strap(band(i,.079),band(i+1,.079),.009,edgeLeather);
      strap(band(i,0),band(i+1,0),.012,leather);
    }
    // The hip strap divides above the quarters. The crupper runs back from the pad.
    run([body(0,1.57,.63),body(0,1.534,.34),body(0,1.601,.015),body(0,1.54,-.19),body(0,1.45,-.29)],.051,black);
    stud(body(0,1.603,.018),.022);
    for(const hand of [-1,1]) {
      const B=(x,y,z)=>body(hand*x,y,z),H=(x,y,z)=>head(hand*x,y,z);
      // A cut strap has its width along the spine as it wraps down the flank.
      const wrap=(path,width)=>{
        const edge=([x,y,z],d)=>[x,y,z+d];
        for(let j=1;j<path.length;j++){
          const a=path[j-1],b=path[j];
          quad(edge(a,-width),edge(a,width),edge(b,width),edge(b,-width),black);
          strap(edge(a,width),edge(b,width),.005,edgeLeather);
        }
      };
      const hip=[B(0,1.601,.015),B(.094,1.593,.019),B(.18,1.554,.02),
        B(.258,1.48,.026),B(.317,1.386,.034),B(.35,1.263,.045),B(.36,1.145,.06)];
      wrap(hip,.022);
      wrap([hip[2],B(.228,1.487,-.092),B(.255,1.396,-.16),
        B(.287,1.282,-.186),B(.294,1.102,-.192)],.017);
      loop(B(.355,1.145,.057),.036);
      run([hip[6],B(.37,1.12,.67),B(.36,1.09,1.03)],.04);
      // Harness pad, girth and raised rein guides.
      const pad=[B(0,1.567,.58),B(.174,1.522,.58),B(.31,1.382,.58),B(.364,1.17,.58)];
      wrap(pad,.073);
      wrap([pad[3],B(.323,.93,.58),B(.18,.785,.58),B(0,.74,.58)],.044);
      const guide=B(.208,1.604,.58);
      strap(B(.204,1.47,.58),B(.208,1.574,.58),.024,brass);
      loop(guide,.038,1);
      stud(B(.317,1.37,.58));
      // Padded collar follows the shoulder. Brass hames lie on the forward edge.
      const collar=[B(0,1.678,1.095),B(.17,1.61,1.125),B(.312,1.405,1.20),B(.35,1.12,1.27),
                    B(.252,.928,1.31),B(0,.89,1.325)];
      run(collar,.122,black);
      const hame=collar.map(([x,y,z])=>[x+.016*hand,y,z+.059]);
      run(hame,.026,brass);
      stud(hame[1],.031);
      const trace=[base+hand*.385,.809,.93];
      run([trace,B(.388,.975,.06),B(.382,1.033,.62),hame[3]],.046,black);
      stud(trace,.023);
      loop(hame[3],.039);
      if(hand===-side) run([hame[3],[side*.067,.82,3.54],[0,.755,3.54]],.046);
      // Crownpiece and cheek, blinkers with bound edges, cavesson and bit.
      const bit=H(.137,1.49,2.018);
      run([H(0,2.091,1.65),H(.128,2.018,1.666),H(.165,1.858,1.783),H(.158,1.746,1.87),bit],.029,black);
      run([H(.134,1.976,1.689),H(.153,1.97,1.807),H(.106,1.97,1.909),H(0,1.97,1.934)],.029);
      run([H(0,1.585,1.859),H(.107,1.585,1.957),H(.105,1.585,2.04),H(.073,1.585,2.108),H(0,1.585,2.135)],.034);
      const shield=[H(.158,1.942,1.77),H(.204,1.953,1.927),H(.207,1.819,1.932),H(.174,1.783,1.867),H(.16,1.797,1.777)];
      quad(shield[0],shield[1],shield[2],shield[3],black);
      quad(shield[0],shield[3],shield[4],H(.157,1.858,1.767),black);
      run([...shield,shield[0]],.011,edgeLeather);
      stud(H(.145,1.974,1.702),.024);
      loop(bit,.041);
      strap(bit,H(0,1.49,2.018),.015,brass);
      // Each hand takes the outside line of one horse and the inside of the other.
      // Stagger the two coupling reins vertically at the crossing.
      surface(13);
      const start=[hand*.22,1.69,.19];
      let prev=start;
      for(let i=1;i<=12;i++){
        const t=i/12,next=start.map((v,j)=>v+t*(guide[j]-v));
        next[1]-=(hand===side?.29:.22+.085*side)*t*(1-t);
        strap(prev,next,.019,0x553422);
        prev=next;
      }
      run([guide,H(.263,1.575,1.296),H(.192,1.545,1.81),bit],.018);
      surface(12);
    }
    // Tapered locks follow the same poll and dock transforms as the hair beneath.
    const shades=COATS[coat].mane;
    const lock=(point,width,col)=>{
      let l,r;
      for(let j=0;j<=6;j++){
        const t=j/6,w=width*(1-.975*t*t);
        const a=point(t,-w),b=point(t,w);
        if(j) quad(l,r,b,a,col);
        l=a;r=b;
      }
    };
    surface(2);
    for(let i=0;i<35;i++){
      const q=i/35,v=1.094+.581*q,y=1.615+.462*q;
      const length=.158+.042*Math.sin(13*i);
      lock((t,w)=>head(.006+(.22-.075*q)*Math.sin(1.88*t),
        y+.064*Math.sin(4*t)-length*t*t+w*.6,
        v-.083*t+.011*Math.sin(6*t+i)+w),i%2?.013:.029,shades[i%5]);
    }
    surface(8);
    for(let i=0;i<32;i++){
      const a=i*2.4,c=Math.cos(a),d=Math.sin(a),len=1.20+.091*Math.sin(i*7);
      lock((t,w)=>{
        const r=.058+.046*Math.sin(2.9*t);
        return body(.108*t*t+r*c+w*d+.009*Math.sin(10*t+i),
          1.468-len*t,-.285-.094*(1-Math.exp(-12*t))-.099*t+r*d-w*c);
      },i%3?.013:.022,shades[i%5]);
    }
    surface(0);
  }
}
const vertex=surveyDepthGLSL+`
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 paint;
uniform vec2 lens,angle,tilt,heading;
uniform float phase,slope,teamGrade,bob,wheel,motion,trot;
uniform vec3 origin;
uniform bool farmer;
uniform vec4 suspension; // steering angle, pitch, roll, rein tension
uniform float stride;
out vec3 colour,norm,view,local;
flat out float tag;
mat2 rotate2(float t){return mat2(cos(t),sin(t),-sin(t),cos(t));}
void main(){
  vec3 p=point,n=normal;
  float kind=paint.w,side=sign(p.x);
  tag=kind;
  local=p;
  float a=phase+side*(.265+.09*sin(phase));
  bool leg=kind==0. && p.z>1.6;
  bool horsePart=leg || (kind>0. && kind<16.);
  float spring=bob+suspension.y*p.z+suspension.z*p.x;
  if(kind>=16. && kind<=18.) {
    vec2 hub=kind==16.?vec2(.57,-.55):kind==17.?vec2(.64,-1.71):vec2(.48,.47);
    mat2 spin=rotate2(farmer?wheel:wheel/hub.x);
    p.yz=hub+spin*(p.yz-hub);
    n.yz=spin*n.yz;
  } else if(horsePart) {
    if(leg) {
      // Stance consumes distance at road speed. The shorter recovery
      // folds the fore knee forwards and the hock backwards.
      bool fore=p.z>2.9;
      float foot=sign(farmer?p.x:p.x-side*.57);
      float beat=a+(fore?0.:mix(1.570796,3.141593,trot))+(foot<0.?3.141593:0.);
      float t=fract(beat/6.2831853), stance=mix(.605,.405,trot);
      float f=clamp((t-stance)/(1.-stance),0.,1.);
      float lift=sin(3.141593*f);
      float sweep=stride*(stance*.5-t+smoothstep(0.,1.,f));
      float reach=1.-smoothstep(.105,1.12,p.y);
      p.z+=motion*(sweep*reach+(fore?.14:-.11)*lift*sin(3.141593*reach));
      // The hoof rolls off the toe, folds under the knee, then levels for contact.
      float fold=lift*lift;
      float toe=(p.z-(fore?3.46:2.37))*motion*lift*(.30-.47*f)
                *(1.-smoothstep(.085,.216,p.y));
      p.y+=motion*mix(.105,.185,trot)*reach*fold-toe*lift;
    }
    if(kind==8.) p.x+=motion*.085*sin(a-.8*p.y)*(1.6-p.y);
    if(kind==4.||kind==5.) {
      float flick=smoothstep(2.,2.21,p.y)*pow(max(0.,sin(a+side+kind*2.)),6.);
      p.x+=motion*(kind==4.?-.052:.052)*flick;
      p.z-=motion*.064*flick;
    }
    float nod=mix(.052,.021,trot)*sin(a+.6);
    float bounce=mix(.012,.032,trot)*sin(2.*a);
    p.y+=motion*(bounce*smoothstep(.84,2.1,p.z)*smoothstep(0.,.95,p.y)
         +nod*smoothstep(3.5,4.21,p.z));
    if(kind==13.) {
      float reach=smoothstep(.19,2.9,p.z);
      p.y+=spring*(1.-reach)+4.*reach*(1.-reach)*
        (.048*suspension.w+motion*.012*sin(a+p.z*3.));
    }
  } else if(!farmer && kind!=19.) p.y+=spring;
  if(!farmer && (horsePart || kind==18. || kind==19.)){
    float weight=kind==13.?smoothstep(.19,2.,point.z):1.;
    mat2 turn=rotate2(-suspension.x*weight);
    p.xz=vec2(0.,.47)+turn*(p.xz-vec2(0.,.47));
    n.xz=turn*n.xz;
  }
  // The pole pivots at the forecarriage as the team reaches a ramp.
  p.y+=slope*p.z-bob;
  if(horsePart || kind==19.) p.y+=teamGrade*max(0.,p.z-.47);
  n.z-=slope*n.y;
  p+=origin;
  float x=dot(p.xz,vec2(angle.x,-angle.y)),z=dot(p.xz,angle.yx);
  float y=p.y*tilt.x-z*tilt.y;
  z=z*tilt.x+p.y*tilt.y;
  norm=vec3(dot(n.xz,heading),n.y,n.x*heading.y-n.z*heading.x);
  view=vec3(dot(p.xz,heading),p.y,p.x*heading.y-p.z*heading.x);
  colour=paint.rgb/255.;
  gl_Position=vec4(vec2(x,y)*lens,cameraDepth(z,false),z);
}`;
const fragment=lightSpace+`
in vec3 colour,norm,view,local;
flat in float tag;
uniform vec3 ambientTint,beam,sun,eye;
uniform float dusk;
uniform highp sampler2DShadow shade;
uniform bool receiveShade,coachLamps;
out vec4 color;
float hair(vec2 uv){
  vec3 p=fract(uv.xyx*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
void main(){
  vec3 v=normalize(-view);
  vec3 n=norm*inversesqrt(max(dot(norm,norm),.0001));
  if(dot(n,v)<0.) n=-n;
  float direct=1.;
  if(receiveShade){
    vec3 uv=shadowPosition(eye+view+n*.069)*.5+.5;
    if(all(lessThan(abs(uv-.5),vec3(.497))))
      direct=texture(shade,uv-vec3(0.,0.,.00022));
  }
  float gloss=max(dot(n,normalize(sun+v)),0.);
  bool metal=tag==21., lacquer=tag==22.;
  float sheen=(metal?.62:lacquer?.28:.095)*pow(gloss,metal?56.:lacquer?35.:18.);
  float occlusion=mix(.62,1.,smoothstep(.0,.85,local.y));
  vec3 lit=colour*(ambientTint*(.64+.148*n.y)*occlusion+beam*direct*max(dot(n,sun),0.));
  if(tag==1. || tag==2. || tag==3. || tag==8.){
    // Grain stays in coat space when the pair rounds a bend.
    vec2 lay=vec2(local.x+.19*local.y,local.y+.41*local.z);
    if(tag==8.) lay=vec2(local.x+.14*local.z+.19*local.y-.067*local.y*local.y,local.y*.32);
    float fine=1.-smoothstep(.004,.018,length(fwidth(lay)));
    float fibres=hair(floor(lay*vec2(320.,63.)))-.5;
    float sweep=hair(floor(lay*vec2(57.,14.)))-.5;
    lit*=1.+fine*(.16*fibres+.068*sweep);
    sheen+=.065*pow(1.-clamp(dot(n,v),0.,1.),3.);
  }
  if(tag==23. || tag==25.){
    // Broadcloth and grained leather. Fade the grain beyond close viewing.
    vec2 uv=vec2(local.x+.63*local.z,local.y-.47*local.z);
    float fine=1.-smoothstep(.002,.009,length(fwidth(uv)));
    lit*=1.+fine*.16*(hair(floor(uv*vec2(370.,255.)))-.5);
    sheen*=tag==23.?.26:1.45;
  }
  lit+=beam*direct*sheen;
  if(coachLamps && dusk>.05){
    vec3 delta=vec3(abs(local.x)-.76,local.y-1.67,local.z-.72);
    float lamp=tag==20.?1.:.31/(.55+dot(delta,delta));
    lit+=smoothstep(.05,.82,dusk)*vec3(1.,.626,.24)*lamp*(tag==20.?vec3(1.):colour);
  }
  color=vec4(lit,1.);
}`;
// The driver occupies the viewer’s place on the box while the coach
// is waiting or approaching. Append once and omit this range from the seat.
function coachman() {
  const cloth=0x243a34, facing=0x385248, seam=0x182925, oxblood=0x783c31;
  const boot=0x241e1c, silk=0x191a1d, buff=0xc7a279, skin=0xbe8868, hair=0x49352c;
  // Horizontal oval sections, with the centre shifting forward at the neck.
  function form(x,rows,col,n=12){
    const point=([y,z,w,d],i)=>[x+w*Math.cos(i*2*Math.PI/n),y,z+d*Math.sin(i*2*Math.PI/n)];
    for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
      const a=rows[j-1],b=rows[j];
      if(!b[2]) tri(point(a,i),point(a,i+1),point(b,i),col);
      else quad(point(a,i),point(a,i+1),point(b,i+1),point(b,i),b[4]??col);
    }
  }
  // Round sections normal to the limb, including the bend of the wrist.
  function limb(a,b,r,t,col,n=9){
    const [u,v,w]=b.map((k,i)=>k-a[i]),h=Math.hypot(v,w),l=Math.hypot(u,h);
    const pt=([x,y,z],radius,i)=>{
      const c=radius*Math.cos(i*2*Math.PI/n),s=radius*Math.sin(i*2*Math.PI/n);
      return [x+c*h/l,y-(c*u*v/l+s*w)/h,z+(s*v-c*u*w/l)/h];
    };
    for(let i=0;i<n;i++){
      quad(pt(a,r,i),pt(a,r,i+1),pt(b,t,i+1),pt(b,t,i),col);
      tri(pt(b,t,i),pt(b,t,i+1),b,col);
    }
  }
  surface(23);
  form(0,[[1.414,-.08,.232,.17],[1.52,-.094,.22,.168],[1.667,-.087,.177,.139],
    [1.842,-.078,.216,.155],[1.954,-.071,.237,.134],[2.015,-.061,.148,.11],
    [2.029,-.06,.103,.096]],cloth,16);
  ring(0,2.016,-.06,.11,.054,.098,facing,16,.93);
  ring(0,2.069,-.06,.099,.006,.099,oxblood,16,.93);
  ring(0,2.075,-.06,.086,.03,.083,0xe3d9be,12);
  surface(24);
  form(0,[[2.081,-.012,.035,.052],[2.102,-.023,.067,.084],[2.163,-.038,.091,.105],
    [2.193,-.043,.088,.099],[2.22,-.048,.094,.108],[2.268,-.058,.091,.105]],skin,16);
  form(0,[[2.146,.069,.018,.019],[2.16,.072,.019,.026],[2.201,.05,.009,.011]],0xc38b69,8);
  strap([-.026,2.121,.063],[.026,2.121,.063],.005,0x734437);
  ring(0,2.103,-.104,.058,.09,.1,hair,12,.72);
  ring(0,2.193,-.104,.1,.073,.094,hair,12,.76);
  surface(22);
  ring(0,2.248,-.063,.148,.001,.148,silk,20,1.14);
  form(0,[[2.249,-.063,.148,.169],[2.261,-.063,.15,.17],[2.264,-.063,.112,.126],
    [2.294,-.063,.109,.123,0x403737],[2.35,-.063,.106,.12],[2.415,-.063,.117,.129],
    [2.42,-.063,.114,.126],[2.42,-.063,0,0]],silk,20);
  for(const s of [-1,1]){
    surface(24);
    ring(.09*s,2.14,-.06,.016,.052,.017,skin,8,1.36);
    strap([.088*s,2.214,-.04],[.093*s,2.143,-.035],.022,hair);
    strap([.025*s,2.181,.058],[.049*s,2.183,.047],.007,0x362820);
    strap([.018*s,2.196,.059],[.058*s,2.201,.041],.009,hair);
    limb([0,2.14,.074],[.05*s,2.122,.045],.012,.004,hair,7);
    surface(23);
    const x=s*.133;
    limb([x,1.492,-.105],[x,1.478,.275],.095,.076,cloth);
    ring(x,1.387,.296,.071,.13,.087,cloth,10);
    ring(x,1.517,.296,.087,.055,.024,cloth,10);
    form(x,[[1.41,.099,.125,.22],[1.473,.125,.126,.247],[1.586,.061,.103,.235],[1.585,.061,0,0]],cloth);
    const lapel=[[s*.091,2.023,.011],[s*.159,1.958,.035],[s*.118,1.947,.056],[s*.145,1.924,.047],[s*.036,1.759,.073]];
    quad(lapel[0],lapel[1],lapel[2],lapel[4],facing);
    tri(lapel[2],lapel[3],lapel[4],facing);
    strap(lapel[2],lapel[3],.012,facing);
    strap(lapel[3],lapel[4],.011,facing);
    strap([s*.081,1.661,-.216],[s*.157,1.95,-.172],.007,seam);
    const shoulder=[s*.19,1.936,-.068],elbow=[s*.249,1.672,-.064],wrist=[s*.222,1.69,.144];
    ring(...shoulder,.083,.055,.031,cloth,10);
    limb(shoulder,elbow,.083,.063,cloth);
    ring(s*.249,1.611,-.064,.036,.07,.067,cloth,9);
    limb(elbow,wrist,.068,.047,cloth);
    limb([s*.228,1.685,.083],wrist,.059,.053,facing);
    limb([s*.224,1.688,.124],[s*.223,1.689,.132],.056,.056,oxblood);
    surface(25);
    limb(wrist,[s*.22,1.692,.19],.046,.031,buff);
    ring(s*.22,1.649,.196,.038,.084,.039,buff,8,1.07);
    limb([s*.19,1.72,.176],[s*.199,1.707,.225],.018,.014,buff,7);
    for(let i=0;i<3;i++)strap([s*.197,1.668+i*.016,.228],[s*.239,1.668+i*.016,.228],.003,0x906c50);
    surface(22);
    form(x,[[1.052,.399,.063,.145],[1.083,.399,.066,.143],[1.117,.385,.061,.139],
      [1.161,.32,.054,.071],[1.308,.304,.071,.086],[1.405,.3,.079,.085]],boot);
    ring(x,1.377,.30,.084,.037,.083,0x47312a,12,1.07);
    box(x,1.034,.31,.109,.024,.095,boot);
    surface(21);
    for(const [y,z] of [[1.663,.045],[1.743,.06],[1.823,.073],[1.903,.065]])
      ring(s*.063,y,z,.01,.016,.01,brass,7);
    ring(s*.228,1.738,.108,.008,.008,.007,brass,7);
  }
  surface(0);
}
export function carriageView(gl,program,commands,build=buildCoach) {
  const {p,u}=program(vertex,fragment);
  let seatedCount;
  const {data}=localMesh(build,vertices=>{
    seatedCount=vertices.count;
    if(build===buildCoach)coachman();
  }),count=data.count;
  // Share normals along the rounded sections of each horse while
  // keeping the edges of leather, ironwork and painted panels sharp.
  const {bytes,xyz}=data, normals=new Int8Array(bytes.buffer);
  const groups=new Map();
  for(let i=0;i<seatedCount;i++){
    const offset=i*20,kind=bytes[offset+19];
    if((kind>3 && kind!==8) || (kind===0 && xyz[i*5+2]<=1.6)) continue;
    const key=[kind,xyz[i*5],xyz[i*5+1],xyz[i*5+2]].join(',');
    let group=groups.get(key);
    if(!group) groups.set(key,group=[]);
    group.push(offset+12);
  }
  for(const group of groups.values()){
    let x=0,y=0,z=0;
    for(const j of group){x+=normals[j];y+=normals[j+1];z+=normals[j+2];}
    const length=Math.hypot(x,y,z);
    if(length<1) continue;
    for(const j of group){
      normals[j]=Math.round(127*x/length);
      normals[j+1]=Math.round(127*y/length);
      normals[j+2]=Math.round(127*z/length);
    }
  }
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,data.bytes.subarray(0,count*20),gl.STATIC_DRAW);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
  gl.vertexAttribPointer(1,3,gl.BYTE,true,20,12);
  gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,false,20,16);
  for(let i=0;i<3;i++) gl.enableVertexAttribArray(i);
  return (camera,fx,fy,lighting,cart,shadowOrigin)=>{
    const {carriage,waitingCoach,yaw,pitch,x,y,z}=camera;
    const c=cart??carriage??waitingCoach;
    const a=yaw-c.heading;
    gl.useProgram(p);
    lighting(u);
    gl.uniform1f(u.surveyHeight,surveyHeight(camera));
    gl.uniform1i(u.coachLamps,!cart);
    gl.uniform1i(u.receiveShade,!!shadowOrigin);
    if(shadowOrigin) gl.uniform3fv(u.shadowOrigin,shadowOrigin);
    gl.uniform3f(u.eye,x,y,z);
    gl.uniform4f(u.suspension,c.steer??0,c.rock??0,c.roll??0,c.pull??0);
    gl.uniform1f(u.stride,c.stride??2.55);
    gl.uniform2f(u.angle,Math.cos(a),Math.sin(a));
    gl.uniform2f(u.tilt,Math.cos(pitch),Math.sin(pitch));
    gl.uniform2f(u.heading,Math.cos(c.heading),Math.sin(c.heading));
    gl.uniform2f(u.lens,fx,fy);
    gl.uniform1i(u.farmer,!!cart);
    gl.uniform1f(u.wheel,c.wheel??0);
    gl.uniform1f(u.motion,cart?1:c.motion);
    gl.uniform1f(u.trot,cart?1:Math.max(0,Math.min(1,(c.velocity-1.7)/1.4)));
    if(cart||!carriage){
      const dx=c.x-x,dz=c.z-z,cs=Math.cos(c.heading),sn=Math.sin(c.heading);
      gl.uniform3f(u.origin,dx*cs+dz*sn,c.y-y,dx*sn-dz*cs);
    } else gl.uniform3f(u.origin,0,-2.34,0);
    gl.uniform1f(u.phase,c.phase);
    gl.uniform1f(u.slope,c.slope);
    gl.uniform1f(u.teamGrade,(c.teamSlope??c.slope)-c.slope);
    gl.uniform1f(u.bob,c.bob);
    gl.bindVertexArray(vao);
    commands.drawArrays(gl.TRIANGLES,0,carriage&&!cart?seatedCount:count);
    gl.bindVertexArray(null);
  };
}
// Reuse the carriage geometry and motion tags. Project directly into the
// existing depth buffer so reins, horses and scenery occlude one another.
export function softwareCoach(){
  let seatCount;
  const {data}=localMesh(buildCoach,v=>{seatCount=v.count;coachman();});
  const {xyz,bytes,count}=data,norm=new Int8Array(bytes.buffer);
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  return (camera,p,buffer,rgb,ambient,meter)=>{
    const seated=!!camera.carriage,c=camera.carriage||camera.waitingCoach;
    const a=camera.yaw-c.heading,ca=Math.cos(a),sa=Math.sin(a);
    const cp=Math.cos(camera.pitch),sp=Math.sin(camera.pitch);
    const dx=seated?0:c.x-camera.x,dz=seated?0:c.z-camera.z;
    const ox=dx*Math.cos(camera.yaw)+dz*Math.sin(camera.yaw);
    const oz=dx*Math.sin(camera.yaw)-dz*Math.cos(camera.yaw);
    const oy=seated?-2.34:c.y-camera.y;
    const trot=Math.min(1,Math.max(0,(c.velocity-1.7)/1.4)),m=c.motion;
    const steer=c.steer||0,cs=Math.cos(steer),sn=Math.sin(steer);
    const limit=seated?seatCount:count;
    const offset=.265+.09*Math.sin(c.phase);
    const left=c.phase-offset,right=c.phase+offset;
    const up=(.012+.02*trot)*m,nod=(.052-.031*trot)*m;
    const upL=up*Math.sin(2*left),upR=up*Math.sin(2*right);
    const nodL=nod*Math.sin(left+.6),nodR=nod*Math.sin(right+.6);
    const rear=(c.wheel||0)/.64,front=(c.wheel||0)/.48;
    const cr=Math.cos(rear),sr=Math.sin(rear),cf=Math.cos(front),sf=Math.sin(front);
    let painted=0;
    for(let i=0;i<limit;i+=3){
      const off=i*20,tag=bytes[off+19],v=i*5;

      for(let k=v,j=0;j<9;k+=5,j+=3){
        let x=xyz[k],y=xyz[k+1],z=xyz[k+2];
        const leg=tag===0 && z>1.6,horse=leg || (tag>0 && tag<16);
        const spring=c.bob+(c.rock||0)*z+(c.roll||0)*x;
        if(tag===17||tag===18){
          const back=tag===17,r=back?.64:.48,h=back?-1.71:.47;
          const co=back?cr:cf,si=back?sr:sf,dy=y-r,dz=z-h;
          y=r+co*dy-si*dz;
          z=h+si*dy+co*dz;
        }else if(horse){
          const side=Math.sign(x),phase=side<0?left:right;
          if(leg && m){
            const fore=z>2.9,foot=x<side*.57;
            const beat=phase/(2*Math.PI)+(fore?0:.25+.25*trot)+(foot?.5:0);
            const t=beat-Math.floor(beat),stance=.605-.2*trot;
            const f=Math.max(0,(t-stance)/(1-stance)),lift=Math.sin(Math.PI*f);
            const reach=1-smooth((y-.105)/1.015);
            z+=m*((c.stride??2.55)*(.5*stance-t+smooth(f))*reach+(fore?.14:-.11)*lift*Math.sin(Math.PI*reach));
            y+=m*(.105+.08*trot)*reach*lift*lift;
          }
          if(tag===8)x+=m*.085*Math.sin(phase-.8*y)*(1.6-y);
          y+=(side<0?upL:upR)*smooth((z-.84)/1.26)*smooth(y/.95)
            +(side<0?nodL:nodR)*smooth((z-3.5)/.71);
          if(tag===13){
            const reach=smooth((z-.19)/2.71);
            y+=spring*(1-reach)+4*reach*(1-reach)*(.048*(c.pull||0)+m*.012*Math.sin(phase+z*3));
          }
        }
        if(horse || tag===18 || tag===19){
          const weight=tag===13?smooth((z-.19)/1.81):1;
          const u=x,w=z-.47;
          x+=weight*((cs-1)*u+sn*w);
          z+=weight*((cs-1)*w-sn*u);
        }
        y+=c.slope*z-c.bob+oy;
        if(horse||tag===19)y+=((c.teamSlope??c.slope)-c.slope)*Math.max(0,z-.47);
        if(!horse&&tag!==17&&tag!==18&&tag!==19)y+=spring;
        const d=oz+sa*x+ca*z;
        p[j]=ox+ca*x-sa*z;p[j+1]=cp*y-sp*d;p[j+2]=sp*y+cp*d;
      }
      if(p[2]<.12 && p[5]<.12 && p[8]<.12)continue;
      const shade=.68+.32*Math.abs(.42*norm[off+12]+.84*norm[off+13]-.34*norm[off+14])/127;
      buffer.draw(p,rgb(bytes[off+16]*ambient[0]*shade,bytes[off+17]*ambient[1]*shade,bytes[off+18]*ambient[2]*shade));
      painted+=3;
    }
    if(meter.enabled)meter.count(painted);
    return limit;
  };
}
