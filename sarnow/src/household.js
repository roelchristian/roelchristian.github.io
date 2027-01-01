// Working hours use local solar time. A moving hand uses real seconds,
// so that advancing the calendar never makes a rake swing faster.
import {box,ring,tri,quad,surface,localMesh,tint,TAU} from './mesh.js';
import {ground} from './estate.js';
import {court} from './palaceThresholds.js';

const {sin,cos}=Math;
const linen=0xe9e1cb,skin=0xc38f6c,boot=0x34271f,oak=0x996437,iron=0x393a35,gold=0xc09d54;
// x,z, facing from west towards south, hours on duty, coat, hat, task.
// Keep the door swings, wheel tracks, central garden axis and ferry clear.
export const duties=[
  ['porter',-462.9,-30.5,-2.36,6,22,0x293834,'cap','keys'],
  ['footman',4.7,court.z-2.5,-2.63,9,21,0x303e3b,'bare','cards'],
  ['groom',240,-271,-1.3,6,17,0x685744,'cap','bridle'],
  ['coachman',255,-306,-.78,10,19,0x292f34,'hat','whip'],
  ['gardener',-32,90.6,-.48,7,17,0x747451,'straw','rake'],
  ['kitchen',87.5,-23.3,2.25,6,20,0x56504a,'linen','basket'],
  ['keeper',371,1454,-2.35,6,18,0x3e5136,'felt','staff'],
  ['boatman',-1,331,-1.55,10,18,0x404a54,'cap','rope'],
  ['chaplain',82.5,153.5,-2.6,6,19,0x282526,'bare','book']
].map(([name,x,z,yaw,start,end,coat,hat,task])=>({name,x,z,yaw,start,end,coat,hat,task}));

export function onDuty(d,hour,w){
  if(hour<d.start||hour>=d.end)return false;
  const wet=w.sky[1]+w.sky[2]>.19;
  switch(d.task){
    case 'rake':return !wet && w.day>72 && w.day<318 && (hour<12||hour>=14);
    case 'rope':return !wet && !w.frozen && w.temp>5 && w.windSpeed<10;
    case 'staff':return hour<9 || hour>=15;
    case 'book':return !wet && (hour<8 || hour>=17);
    case 'basket':return hour<9 || (hour>=11 && hour<14) || hour>=17;
    case 'bridle':return hour<10 || hour>=14;
    case 'whip':return !wet && (hour<11.5 || hour>=15);
    case 'cards':return !wet && (hour<12 || hour>=14);
    default:return w.storm<.75;
  }
}

// A tapered sleeve or the wooden shaft of a tool, between two joints.
function rod(a,b,r,t,col,n=5){
  const [x,y,z]=a,u=b[0]-x,v=b[1]-y,w=b[2]-z;
  const m=Math.hypot(u,v,w),l=Math.hypot(u,v);
  const A=l?v/l:1,B=l?-u/l:0,C=-w*B/m,D=w*A/m,E=(u*B-v*A)/m;
  const point=(p,h,k)=>[p[0]+A*h+C*k,p[1]+B*h+D*k,p[2]+E*k];
  let i=point(a,r,0),j=point(b,t,0);
  for(let k=1;k<=n;k++){
    const s=sin(k*TAU/n),c=cos(k*TAU/n);
    const p=point(a,r*c,r*s),q=point(b,t*c,t*s);
    quad(i,j,q,p,col);i=p;j=q;
  }
}
function loop(x,y,z,r,h,w,col,n=12){
  const p=(j,f)=>[x+(r-f)*sin(j*TAU/n),y+(h-f)*cos(j*TAU/n),z];
  for(let j=0;j<n;j++)quad(p(j,0),p(j,w),p(j+1,w),p(j+1,0),col);
}

function body({coat,task,hat}){
  surface(0);
  const servant=task==='cards'||task==='keys'||task==='whip',priest=task==='book';
  const trousers=servant?0x514d49:tint(coat,.66);
  for(const s of [-1,1]){
    const x=s*.104,z=.046*s;
    ring(x,.003,z+.046,.069,.081,.065,boot,7,1.97);
    if(!priest){
      const knee=[x,.506,z+.016];
      rod([x,.055,z],knee,.054,.077,boot);
      rod(knee,[s*.088,.948,0],.077,.098,trousers);
    }
  }
  ring(0,priest?.103:servant?.64:.799,0,priest?.30:.205,priest?.939:servant?.402:.243,.16,coat,9,.72,false);
  ring(0,1.042,0,.16,.329,.225,coat,9,.73,false);
  ring(0,1.371,0,.225,.087,.094,coat,9,.73);
  ring(0,1.447,0,.079,.09,.069,skin,7);
  ring(0,1.45,0,.083,.029,.08,linen,8);
  if(servant||priest){
    if(servant)tri([-.07,1.446,.085],[.07,1.446,.085],[0,1.28,.168],linen);
    for(let j=0;j<5;j++)box(0,1.017+.061*j,.123+.008*j,.015,.016,.009,priest?boot:gold);
  } else if(hat==='linen'||task==='rake'){
    const c=hat==='linen'?linen:0x978565;
    quad([-.167,1.088,.117],[.167,1.088,.117],[.188,.57,.193],[-.188,.57,.185],c);
  }
}

function head({hat,task}){
  surface(0);
  const hair=task==='keys'?0x72685c:0x493325;
  ring(0,1.493,.021,.07,.08,.102,skin,9,.9,false);
  ring(0,1.573,.021,.102,.111,.093,skin,9,.94);
  ring(0,1.586,-.017,.108,.113,.095,hair,9,.91);
  ring(0,1.698,-.013,.095,.034,.05,hair,8,.92);
  for(const s of [-1,1]){
    tri([0,1.625,.118],[.019*s,1.564,.118],[0,1.562,.149],skin);
    box(s*.044,1.604,.107,.022,.006,.006,boot);
  }
  if(task!=='basket')box(0,1.543,.113,.086,.014,.01,hair);
  if(hat==='bare')return;
  const c=hat==='straw'?0xc2a16c:hat==='linen'?linen:hat==='felt'?0x484131:0x282824;
  if(hat!=='linen')ring(0,1.666,.022,hat==='straw'?.215:hat==='cap'?.129:.164,.013,hat==='straw'?.21:hat==='cap'?.135:.163,c,10);
  ring(0,1.677,0,.122,hat==='hat'?.149:.08,hat==='cap'?.144:.107,c,9);
  if(hat==='hat'||hat==='felt'||hat==='straw')ring(0,1.692,0,.122,.025,.12,boot,9,1,false);
}

function arms({coat,task}){
  surface(0);
  const rake=task==='rake',book=task==='book';
  const hands=[];
  for(const s of [-1,1]){
    const shoulder=[.197*s,1.362,0],elbow=[s*.226,1.074,.057];
    const hand=rake?[s>0?.079:-.004,s>0?.953:1.194,s>0?.41:.335]:
      [s*.143,book?1.235:1.045,.318];
    hands.push(hand);
    rod(shoulder,elbow,.079,.06,coat);
    rod(elbow,hand,.062,.044,coat);
    ring(...[hand[0],hand[1]-.034,hand[2]],.045,.077,.043,skin,6);
  }
  const [x,y,z]=hands[1];
  if(rake){
    rod([-.09,1.46,.25],[.405,.048,.697],.016,.019,oak);
    box(.405,.041,.697,.47,.037,.044,iron);
    for(let i=-4;i<=4;i++)box(.405+i*.05,-.011,.697,.009,.058,.011,iron);
  }else if(book||task==='cards'){
    box(0,y+.024,z,.343,.035,.22,book?0x642d25:0x968e7d);
    box(0,y+.059,z,.23,.018,.15,linen);
    if(book)box(0,y+.075,z,.006,.003,.15,boot);
  }else if(task==='basket'){
    ring(0,.912,.33,.148,.181,.209,oak,9,.74);
    for(let j=0;j<3;j++)ring(0,.948+j*.053,.33,.166+.018*j,.014,.17+.018*j,0x664427,9,.74,false);
    ring(0,1.092,.33,.18,.051,.123,linen,8,.74);
  }else if(task==='bridle'||task==='rope'){
    for(let i=-1;i<=1;i++)loop(.018*i,.831,z+i*.015,.158,.235,.016,task==='rope'?0xad8953:boot);
    if(task==='bridle')loop(0,.608,z,.032,.041,.009,gold);
  }else if(task==='staff'||task==='whip'){
    rod([x,.027,z+.083],[x,1.45,z-.029],.015,.019,task==='staff'?oak:boot);
    if(task==='whip')rod([x,1.45,z-.029],[x+.175,1.067,z+.09],.005,.003,boot,3);
  }else{
    loop(x,.992,z,.037,.05,.008,gold);
    for(let j=0;j<3;j++)box(x-.021+.019*j,.872+j*.014,z,.01,.094,.011,gold);
  }
}

// Work in a vertical plane about the shoulder. Parts are local to one
// person's feet. Translation compensates for the moving pivot.
function pose(m,x,y,z,yaw,a=0){
  const c=cos(yaw),s=sin(yaw),f=cos(a),t=sin(a);
  m[0]=c;m[2]=-s;m[4]=s*t;m[5]=f;m[6]=c*t;
  m[8]=s*f;m[9]=-t;m[10]=c*f;
  m[12]=x-1.362*s*t;m[13]=y+1.362*(1-f);m[14]=z-1.362*c*t;m[15]=1;
  return m;
}
export function household(prepare){
  const cache=new Map(),m=new Float32Array(16);
  let last=-Infinity,active=[];
  return {
    update(camera,seconds,minutes,weather,still,seen){
      const previous=active.length;
      active.length=0;
      if(seen && !camera.aerial && !camera.inSee && !camera.parish && !camera.service){
        for(const duty of duties){
          const {x,z}=duty,r=(camera.x-x)**2+(camera.z-z)**2;
          if(r>52*52||r<.43||!onDuty(duty,minutes/60,weather))continue;
          const y=ground(x,z);
          if(!seen({l:x-1,r:x+1,b:y-.1,t:y+2,n:z-1,f:z+1}))continue;
          active.push(duty);
        }
      }
      const due=previous!==active.length||active.length&&!still&&seconds-last>=1/12;
      if(due)last=seconds;
      return !!due;
    },
    draw(seconds,still,paint){
      for(const duty of active){
        let parts=cache.get(duty);
        if(!parts){
          parts=[body,head,arms].map(build=>prepare(localMesh(()=>build(duty))));
          cache.set(duty,parts);
        }
        const {x,z,yaw,task}=duty,y=ground(x,z),t=seconds+x;
        const turn=still?0:.29*sin(t*.77)*(.54+.46*cos(.38*t));
        const lift=still?0:task==='rake'?-.126*(1+sin(2.43*t)):
          task==='cards'||task==='book'?.018*sin(t):task==='staff'?0:.065*sin(t*1.44);
        paint(parts[0],pose(m,x,y,z,yaw));
        paint(parts[1],pose(m,x,y,z,yaw+turn));
        paint(parts[2],pose(m,x,y,z,yaw,lift));
      }
    }
  };
}
