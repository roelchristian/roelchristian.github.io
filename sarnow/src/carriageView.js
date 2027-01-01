import {lift} from './gradeField.js';
import {surveyDepthGLSL,surveyHeight} from './airVisibility.js';
import {lightSpace} from './shaders.js';
import {localMesh,box,quad,ring,surface,randomStream} from './mesh.js';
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
  const dash=(x,y)=>[x,y,.745+.16*(y-1)-.102*x*x];
  for(let i=-8;i<8;i++){
    const x=i*.095,u=x+.095;
    quad(dash(x,.81),dash(x,1.45),dash(u,1.45),dash(u,.81),i%2?0x382722:0x412e26);
    strap(dash(x,.97),dash(x,1.435),.012,leather);
    strap(dash(x,1.451),dash(u,1.451),.043,enamel);
    surface(21);
    strap(dash(x,1.411),dash(u,1.411),.009,brass);
    if(i%2===0) box(x,1.374,dash(x,1.374)[2]-.009,.012,.012,.012,gilt);
    surface(0);
  }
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
      lathe(32,[[r-.065,-.026],[r,-.026,green],[r,.026,iron],[r-.014,.026,enamel],[r-.065,.026,0x365343],[r-.065,-.026,green]]);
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
    horse({P,motion:i=>surface(1+i),tack:(b,h)=>{head=h;body=b;}},side===1?0:2,false,rng);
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
    const band=(i,h)=>body(.351*Math.cos(i*Math.PI/16),1.10-.055*Math.sin(i*Math.PI/16)+h,
                           .06-.399*Math.sin(i*Math.PI/16));
    for(let i=0;i<16;i++){
      quad(band(i,0),band(i+1,0),band(i+1,.086),band(i,.086),black);
      strap(band(i,.079),band(i+1,.079),.009,edgeLeather);
      strap(band(i,0),band(i+1,0),.012,leather);
    }
    // The hip strap divides above the quarters. The crupper runs back from the pad.
    run([body(0,1.57,.63),body(0,1.534,.34),body(0,1.59,.015),body(0,1.524,-.19),body(0,1.41,-.29)],.051,black);
    stud(body(0,1.603,.018),.022);
    for(const hand of [-1,1]) {
      const B=(x,y,z)=>body(hand*x,y,z),H=(x,y,z)=>head(hand*x,y,z);
      const hip=[B(0,1.59,.015),B(.18,1.532,.02),B(.30,1.395,.02),B(.352,1.22,.04),B(.352,1.145,.06)];
      run(hip,.041,black);
      run([hip[1],B(.24,1.39,-.179),B(.262,1.23,-.204),B(.263,1.102,-.206)],.032);
      loop(B(.355,1.145,.057),.036);
      run([hip[4],B(.37,1.12,.67),B(.36,1.09,1.03)],.04);
      // Harness pad, girth and raised rein guides.
      const pad=[B(0,1.567,.58),B(.174,1.52,.58),B(.31,1.36,.58),B(.35,1.17,.58)];
      run(pad,.147,black);
      run([pad[3],B(.31,.93,.58),B(.17,.80,.58),B(0,.766,.58)],.087);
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
    // Thin overlapping bundles break up the straight edge of the mane and switch.
    surface(2);
    for(let i=0;i<16;i++){
      const t=i/16,v=1.07+.59*t,y=1.606+.46*t,l=.14+.064*Math.sin(13*i);
      quad(head(.015,y,v-.03),head(.02,y+.045,v+.032),head(.174,y-l,v-.033),head(.161,y-l+.028,v-.065),i%3?0x261e19:0x3b2c22);
    }
    surface(8);
    for(let i=0;i<11;i++){
      const u=(i-5)*.015,k=.042*Math.cos(i*2.7);
      run([body(u*.5,1.465,-.27),body(u,1.132,-.44+k*.32),body(.029+u,.701,-.471+k*.4),
           body(.091+u*.8,.224+k,-.508+k)],.016,i%3?0x231b17:0x3c2e25);
    }
    surface(0);
  }
}
const vertex=surveyDepthGLSL+`
layout(location=0) in vec3 point;
layout(location=1) in vec3 normal;
layout(location=2) in vec4 paint;
uniform vec2 lens,angle,tilt,heading;
uniform float phase,slope,bob,wheel,motion,trot;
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
      float reach=1.-smoothstep(.10,1.19,p.y);
      p.z+=motion*(sweep*reach+(fore?.14:-.11)*lift*sin(3.141593*reach));
      p.y+=motion*mix(.105,.185,trot)*reach*lift*lift;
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
  p.y+=slope*p.z-bob;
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
  if(tag==1. || tag==2. || tag==8.){
    // Grain stays in coat space when the pair rounds a bend.
    vec2 lay=vec2(local.x+.19*local.y,local.y+.41*local.z);
    float fine=1.-smoothstep(.004,.018,length(fwidth(lay)));
    float fibres=hair(floor(lay*vec2(320.,63.)))-.5;
    float sweep=hair(floor(lay*vec2(57.,14.)))-.5;
    lit*=1.+fine*(.16*fibres+.068*sweep);
    sheen+=.065*pow(1.-clamp(dot(n,v),0.,1.),3.);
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
  const coat=0x243331,boots=0x251e1c,hat=0x242525,skin=0xb17e59;
  surface(0);
  ring(0,1.405,-.105,.228,.24,.175,coat,14,.73);
  ring(0,1.645,-.105,.175,.335,.241,coat,14,.72);
  ring(0,1.98,-.105,.24,.09,.094,coat,14,.72);
  ring(0,2.04,-.105,.102,.058,.095,0xd5ccba);
  ring(0,2.085,-.09,.074,.13,.108,skin,12,1.13);
  ring(0,2.215,-.09,.108,.078,.085,skin,12,1.13);
  ring(0,2.205,-.115,.112,.069,.104,0x463328,12,1.02);
  ring(0,2.149,.025,.019,.051,.011,skin,7);
  for(const side of [-1,1]){
    ring(side*.041,2.182,.013,.009,.008,.009,boots,6);
    ring(side*.102,2.143,-.091,.019,.053,.014,skin,7);
    strap([0,2.14,.032],[side*.05,2.129,.016],.013,0x4c3225);
    strap([side*.083,2.03,.056],[0,1.906,.075],.024,0x384a44);
    for(let i=0;i<4;i++)ring(side*.061,1.73+.07*i,.049,.009,.013,.009,brass,6);
  }
  ring(0,2.263,-.105,.166,.017,.165,hat,16,1.13);
  ring(0,2.28,-.105,.114,.126,.12,hat,16,1.1);
  ring(0,2.282,-.105,.116,.026,.118,0x413d38,16,1.1);
  for(const side of [-1,1]){
    const x=side*.14;
    strap([x,1.49,-.12],[x,1.43,.31],.155,coat);
    ring(x,1.025,.32,.067,.415,.082,boots,10);
    box(x,1,.39,.145,.09,.282,boots);
    const elbow=[side*.265,1.704,-.05],hand=[side*.22,1.69,.19];
    strap([side*.184,1.967,-.10],elbow,.135,coat);
    strap(elbow,hand,.104,coat);
    ring(...hand,.056,.065,.047,leather,8);
  }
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
    if(kind<1||kind>3) continue;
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
      gl.uniform3f(u.origin,dx*cs+dz*sn,c.y-y+lift(c.x,c.z)-lift(x,z),dx*sn-dz*cs);
    } else gl.uniform3f(u.origin,0,-2.34,0);
    gl.uniform1f(u.phase,c.phase);
    gl.uniform1f(u.slope,c.slope);
    gl.uniform1f(u.bob,c.bob);
    gl.bindVertexArray(vao);
    commands.drawArrays(gl.TRIANGLES,0,carriage&&!cart?seatedCount:count);
    gl.bindVertexArray(null);
  };
}
