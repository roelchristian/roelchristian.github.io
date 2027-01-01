import {openShell,yardShell} from './serviceLeaves.js';
import {casement as casementTrim,thresholdTrim,villageRoof} from './exteriorDetail.js';
import {elevation,casement,doorHood,roofTrim,gardenRoof,stack} from './estateJoinery.js';
import {palaceFloor} from './palaceThresholds.js';
import {hearth} from './hearths.js';
import {kitchen,lower,upper,flight} from './servicePlan.js';
import {roomAt,lantern} from './illumination.js';
import {box,quad,tri,ring,tint,surface} from './mesh.js';
import {buildings,walls,crossings} from './grounds.js';
import {buildSeehaus} from './seehaus.js';
import {palette as C} from './palacePalette.js';
import {dripCourse,serviceRange,annexeDetails,annexeCasement} from './serviceExterior.js';
import {lakeGarden} from './lakeGarden.js';
import {yardKinds} from './glassPlan.js';
import {buildOrangery} from './orangery-detail.js';
import {buildChapel} from './chapel-detail.js';
import {buildRoseWall} from './roseWall.js';
import {buildRoseGarden} from './rose-detail.js';
import {rectory} from './chapelPlan.js';
import {terrain,trees} from './estate.js';

const cream=0xf2dfb6, trim=0xfff0cd, plinth=0xb6a48c, slate=0x525e60;
const iron=0x304b48,shutter=0x3e5844,glass=0x39515b,wood=0x765035,brick=0xac6547;

// Local coordinates keep the two fronts of the lake house on the same axis.
export function frame(x,y,z,angle=0) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(u,h,v)=>[x+c*u-s*v,y+h,z+s*u+c*v];
  function block(u,h,v,w,height,d,col) {
    box(...p(u,h,v),w,height,d,col,angle);
  }
  function roof(u,h,v,w,d,rise,topW,topD,col,hole=false,material=4,soffit=true) {
    const corners=(a,b,r)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p(u+i*a/2,h+r,v+j*b/2));
    if((material===42 || material===54) && topW>.5)
      villageRoof((x,y,z)=>p(u+x,y,v+z),w,d,h,rise,topW/2,.18,false,col);
    const a=corners(w,d,0),b=corners(topW,topD,rise);
    surface(material);
    for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      quad(a[i],a[j],b[j],b[i],col);
    }
    if(!hole) quad(...b,col);
    surface(0);
    if(soffit) block(u,h-.18,v,w,.17,d,tint(col,.8));
  }
  function bay(u,h,v,w,height,side,style='window') {
    const door=style==='door',barn=style==='barn';
    const opening=(x,y,t)=>p(u+x,h+y,v+side*t);
    if(door||barn) thresholdTrim(opening,w,height,.13,wood,barn);
    else casementTrim(opening,w,height,trim,.122);
    const flat=(a,b,t,r,l,color)=>{
      const pt=(du,dy)=>p(u+a+du,h+b+dy,v+side*t);
      quad(pt(-r/2,0),pt(r/2,0),pt(r/2,l),pt(-r/2,l),color);
    };
    flat(0,-.11,.035,w+.35,height+.29,trim);
    flat(0,-.03,.055,w+.13,height+.1,0x493729);
    if(door||barn) {
      if(barn) surface(25);
      flat(0,0,.07,w,height,barn?0x67503a:wood);
      if(barn) surface(0);
      for(let i=1;i<10;i++) flat(w*(i/10-.5),0,.085,.025,height,0x423527);
      flat(0,0,.092,.055,height,0x362918);
      for(const b of [.18,height-.28]) flat(0,b,.106,w,.105,0x372e23);
      if(barn) for(const a of [-1,1]) {
        const t=v+side*.123;
        quad(p(u,h+.25,t),p(u+a*w*.46,h+height-.29,t),
             p(u+a*w*.46,h+height-.12,t),p(u,h+.42,t),0x987550);
      }
    }else{
      // Leave the stores and farm buildings largely dark.
      surface(2,roomAt(p(u,h,v),style==='shutter' ? .41 : .14));
      flat(0,0,.08,w,height,glass);
      surface(0);
      for(const k of [-1,0,1]) flat(k*w*.25,0,.11,k?.03:.06,height,trim);
      for(let i=1;i<4;i++) flat(0,height*i/4,.115,w,.04,trim);
      if(style==='shutter') for(const a of [-1,1]) {
        flat(a*(w*.5+.255),-.025,.129,.37,height+.05,shutter);
        for(let j=1;j<8;j++) flat(a*(w*.5+.255),height*j/8,.133,.33,.033,0x698365);
      }
      block(u,h-.15,v+side*.14,w+.43,.125,.29,plinth);
    }
    block(u,h+height+.08,v+side*.12,w+.44,.13,.27,trim);
  }
  return {p,block,roof,bay};
}

// Service court. Cut the openings out of the plaster face so the windows
// have real reveals when seen obliquely along either covered way.
function kitchenFront(x,y,z,w,d,h) {
  const {block,roof}=frame(x,y,z);
  const lime=0xe6cfa5, sash=0xf3e7ca, zinc=0x49605c, shadow=0x51493c;
  const openings=[...kitchen.windows,...kitchen.doors.filter(b=>b.side)];
  const sill=1.15, head=sill+2.42, doorHead=.29+2.21;
  for(const [side,dx,dz] of [['N',-1,0],['S',1,0],['W',0,1],['E',0,-1]]) {
    const face=frame(x+dx*w/2,y,z+dz*d/2,Math.atan2(-dx,dz));
    const {block:piece,p}=face;
    const span=dx?d:w-.48, along=b=>(b.x-x)*dz-(b.z-z)*dx;
    // Set back the joinery 16 cm. Use single faces for shallow mouldings.
    const panel=(u,a,v,r,b,col)=>quad(p(u-r/2,a,v),p(u+r/2,a,v),
      p(u+r/2,a+b,v),p(u-r/2,a+b,v),col);
    function wall(a,b,top) {
      const mid=(a+b)/2;
      surface(13);
      piece(mid,-.3,-.09,b-a,.84,.3,plinth);
      surface(16);
      piece(mid,.54,-.072,b-a,.07,.336,0xcfbfa1);
      surface(30);
      piece(mid,.61,-.12,b-a,top-.61,.24,lime);
    }
    let start=-span/2;
    const bays=openings.filter(b=>b.side===side).sort((a,b)=>along(a)-along(b));
    for(const b of bays) {
      const u=along(b), r=b.width, door=kitchen.doors.includes(b);
      const top=door?doorHead:head, low=door?.29:sill;
      wall(start,u-r/2,head);
      start=u+r/2;
      if(door) piece(u,top,-.12,r,head-top,.24,lime);
      else wall(u-r/2,u+r/2,sill);
      surface(16);
      for(const k of [-1,1]) piece(u+k*(r/2+.06),low,.017,.12,top-low,.045,cream);
      piece(u,top,.017,r+.24,.154,.048,cream);
      piece(u,top+.154,.053,r+.38,.069,.124,trim);
      piece(u,top+.02,.061,.193,.222,.081,0xdac7a9);
      if(door) {
        piece(u,-.06,.344,r+.4,.204,.68,plinth);
        piece(u,.144,.083,r+.31,.146,.55,0xcdbea5);
        piece(u,.249,.09,r+.36,.041,.592,0xe3d5bb);
        surface(17);
        panel(u,low,-.16,r,2.21,0x70472c);
        for(const k of [-1,1]) {
          const mid=u+k*r*.23;
          piece(u+k*(r/2-.037),low,-.113,.074,2.21,.13,shadow);
          for(const [a,t] of [[.46,.68],[1.325,1.03]]) {
            panel(mid,a,-.149,r*.39,t,0x412d20);
            panel(mid,a+.022,-.141,r*.39-.044,t-.044,0xb68054);
            piece(mid,a+.049,-.128,r*.39-.098,t-.098,.036,0x895835);
          }
          for(const a of [.61,2.15]) piece(u+k*(r/2-.087),a,-.075,.036,.14,.042,iron);
        }
        piece(u,low,-.125,.044,2.21,.087,0x513826);
        surface(18);
        piece(u+.092,1.18,-.098,.06,.19,.034,0xa67640);
        piece(u+.09,1.283,-.06,.034,.034,.077,0xd3a15c);
        piece(u+.151,1.273,-.021,.157,.051,.042,0xc99957);
        surface(0);
        panel(u+.092,1.212,-.078,.014,.036,0x34281f);
        for(const k of [-1,1]) panel(u+k*r*.238,.32,-.136,r*.425,.104,0x80633e);
        // Bracket lamps at the two covered ways and the delivery steps.
        if(side==='S'||side==='E'||side==='N'&&b.e>14) {
          const a=u+r/2+.39;
          piece(a,2.51,.045,.115,.35,.096,iron);
          piece(a,2.772,.218,.044,.042,.442,iron);
          ring(...p(a,2.664,.363),.042,.116,.026,iron,8);
          ring(...p(a,2.57,.363),.193,.106,.066,zinc,8);
          surface(2,lantern(p(a,2.428,.363),.171));
          piece(a,2.274,.363,.213,.308,.213,0xe4d1a8);
          surface(0);
          for(const i of [-1,1]) for(const j of [-1,1])
            piece(a+i*.108,2.267,.363+j*.108,.022,.322,.022,iron);
          for(const t of [2.24,2.556]) piece(a,t,.363,.258,.041,.258,iron);
        }
        if(side==='W'||side==='S') {
          const a=u-r/2-.375;
          piece(a,0,.32,.376,.069,.32,plinth);
          for(const i of [-1,1]) piece(a+i*.13,.069,.32,.032,.173,.035,iron);
          piece(a,.17,.32,.281,.051,.023,iron);
        }
      } else {
        const room=kitchen.rooms.find(t=>b.e>=t.l&&b.e<=t.r&&b.s>=t.n&&b.s<=t.s);
        // The lamps within one room are extinguished together.
        surface(15,b.guarded?0:roomAt([room.l,room.n,room.r],1));
        panel(u,sill,-.16,r,head-sill,glass);
        surface(17);
        for(const k of [-1,1]) piece(u+k*(r/2-.035),sill,-.127,.07,2.42,.087,sash);
        for(let i=0;i<=3;i++) panel(u,sill+2.36*i/3,-.107,r,.06,sash);
        piece(u,sill,-.102,.076,2.42,.096,sash);
        surface(16);
        piece(u,sill-.104,-.031,r+.39,.104,.378,0xd4c3a7);
        piece(u,sill-.14,.055,r+.22,.036,.083,0x9f886d);
        if(b.guarded) {
          // Iron guards and a high air grille on the two larder windows.
          surface(0);
          for(let i=-3;i<=3;i++) piece(u+i*r/8,sill,.003,.021,2.42,.027,iron);
          for(const a of [1.44,3.26]) piece(u,a,.019,r+.1,.037,.038,iron);
        }
        if(b.vent) {
          surface(0);
          panel(u,3.86,.014,.82,.24,0x34352e);
          for(let i=0;i<4;i++) piece(u,3.875+i*.06,.04,.79,.035,.08,zinc);
        }
      }
    }
    wall(start,span/2,head);
    piece(0,head,-.12,span,h-head,.24,lime);
    // Zinc eaves, collector heads and iron rainwater pipes beside the quoins.
    surface(0);
    piece(0,h-.15,.5,span+(dx?1.14:1.36),.135,.146,zinc);
    if(dx) for(const k of [-1,1]) {
      const u=k*(span/2-.79);
      ring(...p(u,.09,.176),.068,h-.56,.062,zinc,8);
      for(const a of [.15,1.42,3.02,h-.53]) ring(...p(u,a,.176),.081,.057,.081,iron,8);
      piece(u,h-.48,.178,.23,.258,.24,zinc);
      piece(u,h-.263,.299,.295,.121,.49,iron);
      piece(u,.026,.246,.14,.112,.27,zinc);
    }
  }
  surface(16);
  for(const i of [-1,1]) for(const j of [-1,1]) {
    for(let n=0;n<10;n++) {
      const a=n%2?.36:.53;
      block(i*(w/2-a/2+.046),.61+n*.396,j*(d/2-a/2+.046),a,.374,a,cream);
    }
    block(i*(w/2-.24),-.28,j*(d/2-.24),.692,.89,.692,plinth);
  }
  block(0,h-.48,0,w+.19,.103,d+.19,0xc7b28f);
  block(0,h-.377,0,w+.34,.153,d+.34,cream);
  block(0,h-.224,0,w+.57,.071,d+.57,trim);
  const ridge=h+3.9;
  roof(0,h,0,w+1,d+1,3.9,.12,d-w*.79,slate);
  block(0,ridge-.04,0,.23,.104,d-w*.79,0x424f52);
  // Separate stacks over the range hood and the shorter bakehouse flue.
  for(const [e,s,top,r,n] of [[6.84,6.25,ridge+1.2,1.54,3],[1.28,11.83,ridge-.36,.93,2]]) {
    const u=kitchen.north+s-x,v=kitchen.west-e-z;
    surface(37);
    block(u,h,v,.81,top-h,r,brick);
    block(u,top-.36,v,.92,.09,r+.11,0x934d37);
    block(u,top-.155,v,.99,.155,r+.18,0xa65d3f);
    surface(16);
    block(u,top,v,1.07,.1,r+.26,0xb3a692);
    surface(0);
    for(let i=0;i<n;i++) {
      const a=v+r*((i+.5)/n-.5);
      ring(x+u,y+top+.1,z+a,.202,.43,.157,0x965335,10);
      ring(x+u,y+top+.53,z+a,.181,.065,.185,0xae6342,10);
      ring(x+u,y+top+.595,z+a,.143,.005,.143,0x382f2b,10);
      if(i===1) hearth([x+u,y+top+.6,z+a],n===3?'range':'bake');
    }
  }
  // Slatted timber ridge ventilator over the long preparation table.
  block(0,ridge-.4,0,1.24,1.05,4.5,0x302d28);
  for(let i=0;i<6;i++) block(0,ridge+.103*i,0,1.36,.062,4.62,zinc);
  for(const k of [-1,1]) for(let i=-2;i<=2;i++)
    block(k*.664,ridge-.05,i*1.119,.091,.75,.096,0x8d947e);
  roof(0,ridge+.79,0,1.75,5.03,.48,.11,3.68,slate);
  surface(0);
}

// Both principal floors follow the same eleven axes as the room plans.
function serviceFront(p) {
  const y=.29+(p.upper?flight:0);
  for(const b of [...p.windows,...p.doors]) {
    if(!b.side) continue;
    const door=p.doors.includes(b);
    const face=elevation(b.x,palaceFloor,b.z,b.vertical?'z':'x',b.dx||b.dz);
    if(!door) {
      annexeCasement(face,y+.79,b.width);
      if(p.upper || b.width<1) {
        // Holland shades sit between the panes and the outer glazing bars.
        const drop=b.width<1?1.68:.29+.075*(Math.floor(b.x*3)%7);
        for(const k of [-1,1]) {
          const u=k*b.width*.25;
          face.panel(u,y+2.51-drop,.046,b.width/2-.064,drop,0xb3ab94);
          face.panel(u,y+2.51-drop,.048,b.width/2-.064,.046,0x887c60);
        }
      }
      continue;
    }
    // Recessed oak panels and a glazed transom above the service door.
    const {block,panel}=face;
    surface(17);
    block(0,y,.044,b.width,2.21,.089,0x684b35);
    for(const k of [-1,1]) for(const [a,h] of [[.155,.709],[1.017,1.078]]) {
      panel(k*b.width/4,y+a,.094,b.width*.408,h,0x443123);
      block(k*b.width/4,y+a+.045,.107,b.width*.408-.087,h-.09,.044,0x846247);
    }
    block(0,y,.109,.058,2.21,.046,wood);
    surface(18);
    block(.104,y+1.042,.145,.163,.038,.095,0x977343);
    doorHood(face,b.width,y+(b.side==='W'?2.21:2.85),b.side!=='W',true);
    surface(15,roomAt([b.x,y,b.z]));
    block(0,y+2.464,.024,b.width,.313,.04,glass);
    surface(17);
    for(const k of [-2,-1,0,1,2]) block(k*b.width*.244,y+2.45,.077,.042,.346,.071,trim);
    block(0,y+2.78,.072,b.width+.092,.064,.08,trim);
    if(b.side!=='W') block(0,y+2.21,.097,b.width+.078,.243,.128,wood);
    surface(16);
    for(let i=0;i<2;i++) {
      const a=.52-i*.26;
      box(b.x+b.dx*a,palaceFloor,b.z+b.dz*a,b.vertical?b.width+.36:.32,
        (i+1)*.142,b.vertical?.32:b.width+.36,plinth);
    }
  }
}
export function outbuilding(lot) {
  const [id,x,z]=lot, build=()=>shell(lot);
  return id==='kitchen'||id==='annexe'?openShell(id,terrain,build):yardShell(x,z,terrain,build);
}
function shell([kind,x,z,w,d,h]) {
  const long=w>d, W=long?w:d,D=long?d:w;
  const base=terrain(x,z), angle=long?0:Math.PI/2;
  const {block,roof}=frame(x,base,z,angle);
  const yard=['shed','stable','carriage','coach','harness'].includes(kind);
  const two=kind==='annexe';
  if(yardKinds.includes(kind)) return gardenRoof(kind,x,base,z,w,d,h,roof);
  dripCourse(x,base,z,w,d);
  if(kind==='kitchen') return kitchenFront(x,base,z,w,d,h);
  surface(30);
  block(0,-.52,0,W,h+.52,D,yard?0xd2b188:two?C.plaster:0xe5c9a6);
  surface(13);
  const foot=yard?.108:.15;
  block(0,-1.24,0,W+foot,1.65,D+foot,plinth);
  if(two) {
    block(0,3.32,0,W+.216,.126,D+.216,0xbeb29b);
    block(0,3.446,0,W+.296,.067,D+.296,trim);
    block(0,.412,0,W+.24,.073,D+.24,0xc8bba1);
  }else if(yard && kind!=='shed'){
    surface(16);
    block(0,h-.43,0,W+.46,.33,D+.46,trim);
  }
  const rise=two?(D/2+.5)*1.06:Math.min(3.9,D*.34);
  const ridge=two?W-D:Math.max(.5,W-D*.79);
  roof(0,h,0,W+1,D+1,rise,ridge,.12,two?C.slate:yard?0x625a50:slate,false,two?11:4);
  if(!two) {
    block(0,h+rise-.065,0,W-D*.79+.35,.135,.23,yard?0x453e33:0x434f50);
    serviceRange(kind,x,base,z,w,d,h,rise,frame,trees);
    surface(0);
    return;
  }
  roofTrim(x,base,z,w,d,h);
  block(0,h+rise-.05,0,ridge+.2,.123,.23,tint(C.slate,.78));
  for(const k of [-1,1]) {
    stack(x+k*W*.24,base+h+rise-1.08,z+.37,1.99,true,true);
    for(const j of [-1,1]) {
      surface(16);
      block(k*(W/2-.216),.45,j*(D/2-.184),.51,h-.89,.487,0xeae0c9);
    }
  }
  serviceFront(lower);
  serviceFront(upper);
  annexeDetails(x,base,z,w,d,h,rise,frame);
  surface(0);
}

// The inner court is an open screen. The two high piers carry stone
// urns, while the stocks at the rose wickets finish in smaller balls.
export function finial(x,y,z,urn) {
  const profile=urn?[[.34,0],[.34,.08],[.22,.13],[.18,.25],[.26,.32],
    [.39,.39],[.51,.53],[.535,.68],[.495,.71],[.407,.9],[.355,.99],
    [.46,1.03],[.47,1.1],[.34,1.15],[.225,1.25],[.084,1.29],[.097,1.38],[.024,1.46]]:
    [[.18,0],[.18,.05],[.105,.09],[.142,.14],[.19,.24],[.168,.34],[.092,.41],[.012,.43]];
  for(let i=1;i<profile.length;i++) {
    const [r,h]=profile[i-1],[rt,top]=profile[i];
    ring(x,y+h,z,r,top-h,rt,i===3||i===11?0xb6a589:0xdccaab,urn?16:10);
  }
}
function courtPiers() {
  surface(16);
  for(const side of [-1,1]) {
    const x=side*5.15,y=terrain(x,-99.5);
    const {block}=frame(x,y,-99.5);
    block(0,-.2,0,1.36,4.06,1.36,0xab987e);
    for(const [base,h,w] of [[-.22,.35,1.79],[.13,.29,1.64],[.42,.093,1.73],
      [.513,.081,1.56],[3.18,.087,1.57],[3.267,.24,1.47],[3.507,.085,1.58],
      [3.592,.085,1.69],[3.677,.116,1.84],[3.793,.116,1.73],[3.909,.105,1.3]])
      block(0,base,0,w,h,w,h>.19?0xcabd9f:0xe2d3b6);
    for(let k=0;k<7;k++) block(0,.594+k*.37,0,1.44,.354,1.44,k%3?0xdacaad:0xd4c4a6);
    for(const s of [-1,1]) {
      block(0,.923,s*.739,1.12,1.983,.068,0xb9a687);
      block(0,1.006,s*.785,.983,1.816,.04,0xe1d3b7);
      block(0,1.087,s*.808,.826,1.654,.032,0xcab89a);
      for(const a of [-1,1]) block(a*.49,.982,s*.784,.062,1.877,.089,0xeee0c6);
      for(const h of [.96,2.824]) block(0,h,s*.79,1.07,.069,.101,0xecdbbd);
    }
    finial(x,y+4.014,-99.5,true);
    trees.push([x,-99.5,1.24]);
  }
  surface(0);
}

function enclosures() {
  for(const side of [-1,1]) for(let i=0;i<5;i++)
    box(side*(66.2+i*.4),21.13,4.7,.41,.83-i*.093,4,plinth);
  buildRoseWall(frame,finial);
  for(const [a,b,c,d,h,kind] of walls) {
    if(kind==='rose' || kind==='churchyard') continue;
    // Step the coping bay by bay so the base remains bedded on the slope.
    const len=Math.hypot(c-a,d-b),angle=Math.atan2(d-b,c-a);
    const rail=kind==='iron',bays=Math.ceil(len/6.4),width=len/bays;
    const screen=rail && h===1.55;
    const kitchenWall=!rail && Math.min(a,c)>=65 && Math.max(a,c)<=142 && Math.min(b,d)>=-69.5 && Math.max(b,d)<=-16;
    const point=t=>[a+(c-a)*t/bays,b+(d-b)*t/bays];
    const levels=Array.from({length:bays},(_,i)=>terrain(...point(i+.5)));
    for(let j=0;j<bays;j++) {
      surface(screen?16:kitchenWall?30:0);
      const [x,z]=point(j+.5), {block,p}=frame(x,levels[j],z,angle);
      block(0,-.74,0,width,.74+(rail?.42:h),.35,rail?plinth:kitchenWall?0xcdbea2:0xb87958);
      if(screen) {
        block(0,.36,0,width,.093,.435,0xdaccaf);
        surface(0);
        for(const k of [.52,h-.27,h-.104]) block(0,k,0,width,.05,.066,0x303a36);
        const n=Math.ceil(width/.204);
        for(let i=2;i<=n-2;i++) {
          const u=width*(i/n-.5);
          block(u,.44,0,.033,h-.432,.033,0x263833);
          ring(...p(u,h-.063,0),.047,.039,.038,iron,4);
          ring(...p(u,h-.024,0),.042,.066,.065,iron,4);
          ring(...p(u,h+.042,0),.065,.139,.004,0x384844,4);
        }
      }else if(rail) {
        for(const y of [.42,h-.17]) block(0,y,0,width,.075,.09,iron);
        for(let i=-width/2+.25;i<width/2-.2;i+=.265) {
          block(i,.39,0,.046,h-.34,.046,iron);
          block(i,h,0,.081,.087,.081,iron);
        }
      }else{
        if(kitchenWall) surface(16);
        block(0,-.56,0,width,.86,.42,kitchenWall?0xa79b87:0x92644c);
        block(0,h-.14,0,width,.14,.43,kitchenWall?0xbaa98e:0x985d41);
        if(kitchenWall) block(0,h-.033,0,width,.065,.473,trim);
        block(0,h,0,width,.115,.52,plinth);
      }
    }
    for(let j=0;j<=bays;j++) {
      const [x,z]=point(j), y=Math.max(levels[j-1]??-Infinity,levels[j]??-Infinity);
      const {block}=frame(x,y,z,angle);
      if(screen && Math.abs(x)<5.2) continue;
      surface(screen?16:kitchenWall?30:0);
      block(0,-.81,0,.55,h+.95,.55,rail?cream:kitchenWall?0xdfd2b6:0xa06647);
      if(screen) {
        surface(16);
        block(0,-.15,0,.65,.46,.65,plinth);
        block(0,.31,0,.695,.101,.695,0xd4c1a3);
        block(0,h-.073,0,.574,.13,.574,0xc8b496);
      }
      block(0,h+.04,0,.61,.1,.61,rail||kitchenWall?plinth:0x874d38);
      block(0,h+.14,0,.69,.15,.69,plinth);
      if(screen) {
        block(0,h+.29,0,.572,.075,.572,0xd5c6a7);
      }
    }
    surface(0);
  }
  courtPiers();
  for(const [x,z,w,d] of crossings) {
    const {block,roof}=frame(x,palaceFloor,z);
    const long=w>d || z===-37.5;
    surface(14);
    // A dry walk through both passages, with a narrow dark border.
    block(0,-.065,0,w,.124,d,0x837a69);
    const n=long?Math.ceil(w):9,m=long?6:3;
    for(let i=0;i<n;i++) for(let j=0;j<m;j++) {
      const a=(i+.5)/n-.5,b=(j+.5)/m-.5;
      block(long?w*a:w*b,.058,long?d*b:d*a,w/(long?n:m)-.016,.012,d/(long?m:n)-.016,
        tint(0xbeb19b,.92+.035*((i*7+j*3)%5)));
    }
    surface(17);
    block(0,2.95,0,w,.2,d,0x5e543f);
    for(const k of [-1,1]) {
      block(long?0:k*w/2,3.047,long?k*d/2:0,long?w+.24:.135,.104,long?.135:d+.24,0x57655f);
      block(long?0:k*w/2,2.875,long?k*d/2:0,long?w+.08:.093,.084,long?.093:d+.08,0xc1b094);
    }
    roof(0,3.2,0,w+.31,d+.39,.93,long?w-1:.1,long?.1:d-1,slate);
    // The pantry walk now continues straight through the elbow.
    const posts=w>10?[-1,-.6,.2,1]:d>10?[-1,-.5,0,.5,1]:[-1,1];
    for(const i of (long?posts:[-1,1])) for(const j of (long?[-1,1]:posts)) {
      // Leave the inside of the pavilion elbow open for the turn.
      if(!long && d>10 && j===-1 && i===1) continue;
      const u=i*(long?w/2-(d>3?1.5:.35):w/2-(d>10?.04:.15)),v=j*(long?d/2-.21:d/2-.5);
      surface(17);
      block(u,-.12,v,.23,3.24,.23,0x65513e);
      block(u,2.81,v,.336,.139,.336,0x715c40);
      surface(16);
      block(u,-.096,v,.37,.486,.37,plinth);
      block(u,.39,v,.418,.079,.418,0xd2c1a3);
      surface(17);
      trees.push([x+u,z+v,.44]);
      const pt=(r,h)=>[x+u-(long?Math.sign(i)*r:0),palaceFloor+h,z+v-(long?0:j*r)];
      quad(pt(0,2.03),pt(0,2.31),pt(.71,3),pt(.94,3),wood);
    }
  }
  surface(0);
  // Trough, cast-iron pump and the turned lip of the spout.
  const basin=terrain(149,-94),pump=terrain(149,-89);
  box(149,basin-.24,-94,1.63,.87,7.7,plinth);
  for(const s of [-1,1]) {
    box(149+s*.74,basin+.62,-94,.19,.18,7.77,trim);
    box(149,basin+.62,-94+s*3.79,1.3,.18,.19,trim);
  }
  box(149,basin+.63,-94,1.3,.055,7.43,0x659499);
  ring(149,pump-.15,-89,.26,2.42,.21,iron,10);
  for(const h of [.14,.48,1.71,2.19]) ring(149,pump+h,-89,.29,.074,.29,iron,10);
  ring(149,pump+2.26,-89,.3,.21,.045,iron,10);
  box(149,pump+1.86,-89.76,.18,.17,1.5,iron);
  ring(149,pump+1.69,-90.44,.13,.34,.096,iron,8);
  box(149,pump+1.49,-88.49,.095,.66,.09,iron);
  box(149,pump+2.12,-88.7,.098,.1,.55,iron);
  box(149,pump+1.44,-88.35,.13,.115,.39,wood);
  // Two outlets share the cast-iron riser. The lower brass tap feeds
  // a small drinking bowl on the stable side, clear of passing wheels.
  const brass=0xc29d52;
  box(148.64,pump+1.47,-89,.47,.074,.074,brass);
  ring(148.42,pump+1.35,-89,.052,.19,.046,brass,8);
  box(148.62,pump+.79,-89,.56,.097,.13,iron);
  ring(148.42,pump+.87,-89,.13,.19,.35,iron,14);
  ring(148.42,pump+1.06,-89,.36,.05,.36,brass,14);
  ring(148.42,pump+1.11,-89,.305,.005,.305,0x659499,14);
  trees.push([149,-89,.97]);
}

function chaplainsHouse() {
  const [north,west]=rectory[0], [south,east]=rectory[2];
  const x=(north+south)/2, z=(west+east)/2, y=terrain(x,z);
  const w=south-north, d=west-east;
  const {block,roof,bay}=frame(x,y,z);
  surface(30);
  block(0,-.36,0,w,4.39,d,0xe3d3b0);
  surface(16);
  block(0,.49,0,w+.27,.088,d+.27,0xcbb99b);
  block(0,3.55,0,w+.21,.132,d+.21,0xcebc9f);
  block(0,3.86,0,w+.56,.137,d+.56,0xe6d9bf);
  block(0,-.4,0,w+.17,.91,d+.17,plinth);
  block(0,3.66,0,w+.35,.24,d+.35,trim);
  roof(0,4.03,0,w+.8,d+.8,3.24,.14,6.3,slate);
  roofTrim(x,y,z,w,d,4.03,.4);
  // The chaplain's larger windows take a second removable sash on
  // the outer sill. Leave the little service lights single.
  const light=(face,u,sill,width,height,shutters)=>{
    casement(face,u,sill,width,height,shutters);
    if(width<1) return;
    surface(245);
    const rail=(x,h,w,t)=>face.block(u+x,sill+h,.164,w,t,.048,0xebe2cc);
    for(const k of [-1,1]) {
      face.block(u+k*(width/2-.039),sill,.119,.072,height,.144,0xded3b6);
      if(width>1.19) rail(k*width/4,.057,.026,height-.114);
    }
    rail(0,.057,.052,height-.114);
    for(const t of [0,height-.057]) rail(0,t,width-.143,.057);
    for(const t of [1,2]) rail(0,height*t/3,width-.143,.031);
    surface(0);
  };
  for(const side of [-1,1]) {
    const front=side>0;
    const end=elevation(x,y,z+side*d/2,'z',side);
    doorHood(end,front?1.27:1.06,2.64,front,front);
    bay(0,.22,side*(d/2+.065),front?1.27:1.06,2.42,side,'door');
    block(0,-.25,side*(d/2+.28),1.68,.32,.56,plinth);
    block(0,.07,side*(d/2+.14),1.68,.15,.28,trim);
    for(const u of [-1,1]) {
      light(end,u*(front?3.03:1.8),front?.95:1.52,front?1.27:.71,front?1.84:1.11,front);
      block(u*(w/2-.2),.51,side*(d/2-.2),.57,3.15,.57,trim);
    }
    if(!front) light(end,3.94,1.09,1.11,1.62);
    const flank=elevation(x+side*w/2,y,z,'x',side);
    const openings=front?[[4.4,1.26],[-.2,1.27],[-4.6,1.26]]:
      [[4.6,1.4],[-.2,1.35],[-3.27,.9],[-5.66,.82]];
    for(const [u,width] of openings)
      light(flank,u,width<1?1.52:.95,width,width<1?1.11:1.84,width>=1);
    surface(17);
    for(const u of [-1,1]) for(const [h,l] of [[.521,.639],[1.431,.791]]) {
      end.panel(u*.237,h,.201,.401,l,0x452e23);
      end.panel(u*.237,h+.033,.212,.346,l-.074,0x735337);
    }
    surface(18);
    ring(x+.336,y+1.36,z+side*(d/2+.244),.046,.22,.042,0x96753e,8);
    surface(37);
    block(.9*side,5.7,2.68*side,.72,2.52,.79,brick);
    surface(16);
    block(.9*side,8.15,2.68*side,.88,.19,.97,plinth);
    for(const u of [-.18,.18]) {
      ring(x+.9*side+u,y+8.34,z+2.68*side,.154,.36,.132,0x965537,10);
      ring(x+.9*side+u,y+8.7,z+2.68*side,.156,.066,.161,0xb56e4c,10);
      ring(x+.9*side+u,y+8.766,z+2.68*side,.109,.004,.109,0x534237,10);
    }
    surface(0);
  }
}

function hillside(crown) {
  for(const points of [
    // The flowering screen shelters the tea table below the lime walk.
    [[-125,124],[-130,125],[-136,126],[-136,129]],
    [[-125,131],[-123,129],[-122,125],[-125,124]]
  ]) {
    for(let i=1;i<points.length;i++) {
      const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(x-u,z-v)/1.48);
      for(let j=0;j<n;j++) {
        const a=x+(u-x)*j/n,b=z+(v-z)*j/n;
        crown(a,terrain(a,b)+1,b,1.7,1.58,0x4d6c36,7);
        trees.push([a,b,.85]);
      }
    }
  }
  lakeGarden(terrain,trees);
}

export function buildCourts(crown) {
  buildings.forEach(outbuilding);
  buildSeehaus();
  buildOrangery();
  enclosures();
  buildRoseGarden();
  buildChapel();
  chaplainsHouse();
  hillside(crown);
}
