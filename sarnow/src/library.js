import {drop,binding} from './looms.js';
import {medalCabinet,seat,readersTools,instrumentTray,scroll,prismLamp,dispatch,lathe} from './libraryCraft.js';
import {glaze as ceramic,glass} from './jozefLight.js';
import {palaceFloor} from './palaceThresholds.js';
import {musicShelf} from './musicalia.js';
import {buildGallery,galleryHeight} from './libraryGallery.js';
import {atticRise} from './backStairPlan.js';
import {carveShield,paintedArms} from './sarnRelief.js';
// Plate XXXI, rooms 8 and 9. Metres east and south, as in palacePlan.
// Each case faces away from the wall. The atlas gives the cross-wall
// cases. The long runs, working furniture and fittings are interpretations.
import {box,quad,tri,ring,randomStream,tint,surface,TAU} from './mesh.js';

const dark=0x43291e, oak=0x78472a, edge=0x986039, inset=0x57311e;
const brass=0xd1a357, paper=0xf3dca8, baize=0x25574a, hide=0x6f2822;
// IDs 70–79 belong to seasonal foliage in the shared vertex shader.
const material=id=>surface(id,3);
const point=(e,s,h)=>[s,palaceFloor+h,-11-e];
const sides=[-1,1];
const mainCases=[
  // centre, width, number of bays, direction of front, contents
  [-7.625,-10.49,.83,1,'N'],[-3.59,-10.49,3.32,3,'N','music'],
  [-7.625,-20.31,.83,1,'S'],[-3.59,-20.31,3.32,3,'S'],
  [-1.57,-17.6,4.94,5,'W'],
];
const mapCases=[
  [-7.625,-21.29,.83,1,'N','folios'],[-3.59,-21.29,3.32,3,'N','folios'],
  [-1.76,-24.95,2.86,3,'W','plans'],[-3.39,-27.29,2.46,2,'S','plans']
];
const cases=[...mainCases,...mapCases];
const chairs=[[-4.07,-18.18,1],[-4.07,-13.76,-1],[-7.25,-18.86,1],[-7.24,-11.71,-1]];
const tables=[[-4.07,-15.97,1.40,3.26],[-3.52,-24.62,1.34,2.28]];
export const readingTables=tables;
const globe=[-7.26,-23.73],stand=[-7.16,-17.83];
const steps=[-2.58,-19.23,1.02,.56], stove=[-7.58,-13.68,.94,.92];
const rollRack=[-7.41,-24.43,1.09,.5];
const chairSizes=chairs.map(([e,s])=>[e,s,e< -7?.76:.64,e< -7?.78:.68]);
const loose=[
  steps, stove, rollRack,
  ...tables,...chairSizes,[...globe,.88,.88],[...stand,.56,.56]
];
const fixtures=cases.map(([e,s,w,,face,kind])=>{
  const d=kind==='plans'?(face==='W'?.57:.78):.53;
  return [e,s,...(face==='W'?[d,w]:[w,d])];
});
// Used for collisions, contact shade and the indoor plan.
export const furniture=[...fixtures,...loose].map(([e,s,w,d])=>[e-w/2,s-d/2,e+w/2,s+d/2]);

// Local x runs along the front, z points into the room.
function frame(e,s,face='S',rise=0) {
  const [a,b]=({N:[-1,0],S:[1,0],W:[0,-1],E:[0,1]})[face];
  const p=(x,z,h)=>point(e+x*a+z*b,s+z*a-x*b,h+rise);
  const block=(x,z,h,w,d,r,c)=>box(...p(x,z,h),a?d:w,r,a?w:d,c);
  const turn=(x,z,h,r,t,k,c,n=12)=>ring(...p(x,z,h),r,t,k,c,n);
  return {p,block,turn};
}

// Picture coordinates use the two colour bytes already carried by the mesh.
function rect(a,b,c,d,id) {
  material(id);
  tri(a,b,c,0x000000,0xff0000,0xffff00);
  tri(a,c,d,0x000000,0xffff00,0x00ff00);
  material(61);
}
// A single sheet for the carpet, school map, catalogue, hanging plans and type.
// The third byte selects a region or a drawer number.
function print(a,b,c,d,id,index=0,l=0,r=255,t=0,v=255) {
  material(id);
  const col=(x,y)=>(x<<16)|(y<<8)|index;
  tri(a,b,c,col(l,t),col(r,t),col(r,v));
  tri(a,c,d,col(l,t),col(r,v),col(l,v));
  material(61);
}
export const bindings=[0x903f2d,0x764334,0x422f26,0x364b40,0x334958,0x824a27,0x5d2722,
  0xb7874e,0xb49965,0x46302d,0x5d3923,0x6b5232,0x2d3631,0x643539];
export function books(p,left,w,y,space,random,folio,layout) {
  let x=left, colour,height,thick,stamp,number,series=0;
  // The additional random stream belongs to the library alone. Leave the
  // book presses elsewhere in the house in their original order.
  const gap=layout && layout()<.31?left+w*(.32+.46*layout()):Infinity;
  while(x<left+w-.035) {
    if(series--<=0) {
      colour=bindings[Math.floor(random()*bindings.length)];
      height=(space-.015)*(.69+.30*random());
      thick=(folio?.065:.031)+random()*(folio?.048:.041);
      series=random()<.22?Math.floor(2+random()*10):0;
      stamp=folio?12+Math.floor(random()*4):Math.floor(random()*16);
      number=series?1:0;
    }
    const end=Math.min(left+w,x+thick);
    const withdrawn=x<=gap && gap<end && end<left+w-.1;
    const lean=withdrawn?Math.min(.074,.24*height):0;
    const top=y+Math.sqrt(height*height-lean*lean);
    const z=.143+.056*random(),c=tint(colour,.86+.25*random());
    const l=x+.0015,r=end-.0015;
    const marker=layout && layout()<.025 && space-height>.039;
    // A replaced shelf advances both streams without redrawing its books.
    // The remaining presses and the loose volumes keep their arrangements.
    x=end+lean+(withdrawn?.015:0);
    if(!p) continue;
    const a=p(l,z,y),b=p(r,z,y),u=p(l+lean,z,top),v=p(r+lean,z,top);
    const L=p(l+lean,-.112,top),R=p(r+lean,-.112,top);
    quad(L,u,v,R,tint(paper,.77));
    quad(a,u,L,p(l,-.112,y),tint(c,.68));
    quad(b,v,R,p(r,-.112,y),tint(c,.68));
    // The face has rounded edges, bands and a lettering piece in the shader.
    material(67);
    // Encode the same volume at either edge, independent of which
    // corner the graphics driver uses to shade the triangle.
    const spine=(t,k)=>(((t?255-number:number)<<16)|(k<<8)|(stamp*16+bindings.indexOf(colour)));
    tri(u,v,b,spine(0,0),spine(1,0),spine(1,255));
    tri(a,u,b,spine(0,255),spine(0,0),spine(1,255));
    if(marker) {
      material(0);
      const m=(l+r)/2+lean;
      quad(p(m-.008,z-.038,top),p(m+.008,z-.038,top),
        p(m+.013,z-.021,top+.034),p(m-.003,z-.021,top+.032),0xe6d3a8);
    }
    if(number) number++;
    material(61);
  }
}

// Matching sets share the top and boards of the closed text block. Each
// spine keeps its own plate and numeral in both room meshes. A displaced
// volume ends the run so its shoulders remain visible from the aisle.
function packedRow(p,left,right,y,front,space,rand,folio) {
  let x=left;
  while(right-x>.019) {
    const width=folio?.042+.028*rand():.021+.024*rand();
    const count=Math.max(1,Math.min(Math.floor((right-x)/width),
      rand()<.36?1:2+Math.floor(rand()*10)));
    const end=right-x-width*count<.019?right:x+width*count;
    const size=(end-x)/count;
    const top=y+space*(.75+.22*rand());
    const z=front-.024-.035*rand(),back=z-(folio?.31:.20);
    const leather=Math.floor(rand()*bindings.length);
    const plate=(folio?12+Math.floor(rand()*4):Math.floor(rand()*16))*16+leather;
    material(0);
    quad(p(x,back,top),p(x,z,top),p(end,z,top),p(end,back,top),tint(paper,.65+.23*rand()));
    // Only the end boards face an aisle. The adjacent volumes cover
    // the intervening boards. Keep the page heads visible from above.
    for(const u of [x,end])if(u===left || u===right)
      quad(p(u,z,y),p(u,z,top),p(u,back,top),p(u,back,y),tint(bindings[leather],.67));
    material(67);
    for(let i=0;i<count;i++) {
      const n=count===1?0:i+1, l=x+i*size,r=l+size;
      const a=p(l,z,top),b=p(r,z,top),c=p(r,z,y),d=p(l,z,y);
      const start=(n<<16)|plate,finish=((255-n)<<16)|plate;
      tri(a,b,c,start,finish,finish|0xff00);
      tri(d,a,c,start|0xff00,start,finish|0xff00);
    }
    x=end;
  }
  material(61);
}

// The second campaign of building retained the original cornice and
// placed four shallow shelves for small editions above the ladder bar.
const barHeight=3.876, projection=.131;
function upperPress({p,B},w,d,bays,pitch,stile) {
  const f=d/2,rand=randomStream(Math.round(6553*p(0,0,0)[0]));
  const walnut=0x543320,base=3.93,cap=4.94;
  material(61);
  B(0,-f+.02,base,w,.04,cap-base,0x261914);
  for(let i=0;i<=bays;i++) {
    const x=(i-bays/2)*pitch;
    B(x,0,base,stile,d,cap-base,walnut);
    B(x,f+.008,base,.031,.016,cap-base,0x916344);
    B(x,f+.069,barHeight,stile,.138,.033,walnut);
    if(i===bays)continue;
    const a=x+stile/2,b=x+pitch-stile/2;
    for(let j=0;j<4;j++) {
      const y=base+(cap-base)*j/4;
      board(p,a,b,f,y,.023);
      packedRow(p,a+.002,b-.002,y+.023,f,(cap-base)/4-.023,rand,false);
    }
  }
  B(0,0,cap,w,d,.082,walnut);
  B(0,0,5.022,w+.024,d+.04,.036,edge);
  B(0,0,5.058,w+.048,d+.072,.042,dark);
  material(69);
  B(0,f+.005,cap+.042,w,.011,.009,0xb88c53);
  B(0,f+projection,barHeight,w,.035,.035,brass);
  material(61);
}

// Tall wall presses, lower double stacks and the gallery use the same
// graduated joinery. The bottom shelves take folios, the upper ones octavos.
// Continuous shelf between two stiles, let into the back. The front
// and two horizontal faces are the only visible planes.
function board(p,l,r,f,y,t) {
  const z=-f+.044,h=y+t;
  for(const a of [y,h])quad(p(l,z,a),p(r,z,a),p(r,f,a),p(l,f,a),oak);
  quad(p(l,f,y),p(r,f,y),p(r,f,h),p(l,f,h),oak);
  quad(p(l,f+.001,h-.013),p(r,f+.001,h-.013),p(r,f+.001,h),p(l,f+.001,h),edge);
}
export function libraryPress({p,B},w,d,rows) {
  const [s,,z]=p(0,0,0),rand=randomStream(Math.round(987*s+7913*z));
  const bays=Math.round(w), pitch=(w-.064)/bays, f=d/2;
  const h=rows>=12?3.93:rows===8?2.62:rows===7?2.30:2.11;
  const base=.14, crown=h-.16,tiers=Math.min(12,rows);
  const spacing=(crown-base-.1)/tiers;
  material(61);
  B(0,-f+.022,base,w,.044,crown-base,0x321f16);
  B(0,0,0,w,d,base-.025,dark);
  B(0,0,base-.025,w,d+.024,.025,edge);
  B(0,0,crown,w,d,.085,oak);
  B(0,0,crown+.085,w+.024,d+.026,.034,dark);
  B(0,0,crown+.119,w+.048,d+.044,.041,edge);
  for(let j=0;j<=bays;j++){
    const u=(j-bays/2)*pitch;
    B(u,0,base,.064,d,crown-base,oak);
    B(u,f+.012,base,.037,.024,crown-base,edge);
    B(u,f+.025,base+.078,.013,.005,crown-base-.156,inset);
    for(const y of [base,crown-.074])B(u,f+.014,y,.072,.034,.074,oak);
  }
  for(let j=0;j<bays;j++) {
    const u=(j-(bays-1)/2)*pitch,span=pitch-.064;
    material(69);
    B(u,f+.006,crown+.004,.154,.014,.077,brass);
    print(p(u-.063,f+.014,crown+.072),p(u+.063,f+.014,crown+.072),
      p(u+.063,f+.014,crown+.013),p(u-.063,f+.014,crown+.013),106,j);
    let y=base;
    for(let k=0;k<tiers;k++){
      const rise=rows===16?[.45,.39,.32,.32,.31,.31,.28,.27,.25,.25,.24,.24][k]:spacing+(k<2?.05:0);
      board(p,u-span/2,u+span/2,f,y,.028);
      packedRow(p,u-span/2+.002,u+span/2-.002,y+.028,f,rise-.028,rand,k===0);
      y+=rise;
    }
  }
  if(rows===16)upperPress({p,B},w,d,bays,pitch,.064);
}

// Mitred stringing, a quartered veneer and a small turned brass pull.
// Only the exposed faces need modelling on the cupboard fronts.
function pressDoor(p,u,z,w,hand) {
  const at=(a,b,t)=>p(u+a*w,z+t,.466+b*.378);
  material(61);
  for(const i of sides) for(const j of sides) {
    quad(at(0,0,.001),at(i*.46,0,.001),at(i*.46,j*.46,.001),at(0,j*.46,.001),
      i===j?0x754227:0x814c2f);
    const edge=(a,b)=>at(i*a,j*b,.002);
    quad(edge(0,.455),edge(.455,.455),edge(.44,.44),edge(0,.44),0xc59458);
    quad(edge(.455,0),edge(.455,.455),edge(.44,.44),edge(.44,0),0xc59458);
    quad(edge(0,.31),edge(.31,0),edge(.295,0),edge(0,.295),0x4a281b);
  }
  const eye=(a,r,d)=>p(hand+r*Math.cos(a),z+d,.531+r*Math.sin(a));
  material(69);
  for(let k=0;k<10;k++) {
    const a=k*TAU/10,b=(k+1)*TAU/10;
    tri(eye(a,.026,.004),eye(b,.026,.004),eye(0,0,.017),0x947041);
    quad(eye(a,.009,.012),eye(b,.009,.012),eye(b,.017,.033),eye(a,.017,.033),0x785129);
    tri(eye(a,.017,.033),eye(b,.017,.033),eye(0,0,.041),k<5?brass:0x976532);
  }
  material(61);
}

function cabinet([e,s,w,n,face,kind],random) {
  const {p,block:B}=frame(e,s,face,kind==='upper'?galleryHeight:0);
  const plans=kind==='plans', folio=kind==='folios';
  const h=plans?1.04:folio?2.89:3.93, d=plans?(face==='W'?.51:.71):.46, f=d/2;
  const bay=(w-.08)/n;
  const layout=randomStream(Math.round(23*e+496*s+212*w));
  material(61);
  B(0,-f+.032,.04,w,.055,h-.09,0x281911);
  B(0,0,0,w+.06,d+.04,.14,dark);
  B(0,0,.14,w+.03,d+.02,.042,edge);
  for(const [dy,extra,t,c] of [[-.17,.03,.09,dark],[-.08,.082,.04,edge],[-.04,.12,.04,oak]])
    B(0,0,h+dy,w+extra,d+extra,t,c);
  B(0,f+.017,h-.129,w+.034,.014,.014,brass);
  if(!plans) {
    B(0,f+.025,h-.211,w+.03,.08,.042,edge);
    for(let k=.05;k<w;k+=.086) B(k-w/2,f+.032,h-.244,.046,.047,.039,oak);
    // The ladder hooks onto the rail, clear of the book spines.
    if(!folio && kind!=='extended') {
      for(let j=0;j<=n;j++) B((j-n/2)*bay,f+.064,3.064,.042,.127,.032,brass);
      material(69);
      B(0,f+.131,3.064,w,.035,.035,brass);
      material(61);
    }
  }
  for(let j=0;j<=n;j++) {
    const x=(j-n/2)*bay;
    B(x,0,.18,.081,d,h-.35,oak);
    B(x,f+.01,.18,.056,.028,h-.35,edge);
    for(const y of [.18,h-.31]) B(x,f+.024,y,.112,.062,.136,oak);
    if(!plans) for(const a of [-.014,.014]) B(x+a,f+.026,.36,.008,.009,h-.73,inset);
  }
  for(let j=0;j<n;j++) {
    const x=(j-(n-1)/2)*bay,width=bay-.084;
    if(plans) {
      for(let k=0;k<7;k++) {
        const y=.19+.097*k;
        B(x,0,y,width,d,.088,k%2?oak:0x885436);
        // Lip and matching label holder on the graduated flat files.
        material(61);
        B(x,f+.005,y+.077,width-.027,.012,.006,edge);
        material(69);
        B(x,f+.009,y+.019,.117,.024,.055,0x987449);
        print(p(x-.047,f+.028,y+.064),p(x+.047,f+.028,y+.064),
          p(x+.047,f+.028,y+.026),p(x-.047,f+.028,y+.026),106,k);
        material(69);
        for(const side of sides) {
          const u=x+side*width*.31;
          const bail=(a,r)=>p(u+.062*r*Math.cos(a),f+.012+.047*Math.sin(a),y+.055-.031*r*Math.sin(a));
          for(let i=0;i<7;i++) {
            const a=i*Math.PI/7,b=a+Math.PI/7;
            quad(bail(a,.88),bail(a,1.12),bail(b,1.12),bail(b,.88),i<4?0xb79860:0x826339);
          }
          for(const i of sides) B(u+.061*i,f+.009,y+.042,.021,.02,.023,0x9e7b45);
        }
      }
      material(61);
      continue;
    }
    for(const sign of sides) {
      const u=x+sign*width/4;
      B(u,0,.18,width/2-.008,d,.58,oak);
      B(u,f+.006,.232,width/2-.084,.017,.468,edge);
      B(u,f+.017,.254,width/2-.119,.018,.424,inset);
      B(u,f+.028,.277,width/2-.16,.015,.378,oak);
      pressDoor(p,u,f+.0355,width/2-.16,x+sign*.051);
    }
    // The lower rail carries the press number in an aged brass frame.
    material(69);
    B(x,f+.029,.719,.148,.019,.073,0x99703a);
    print(p(x-.062,f+.041,.781),p(x+.062,f+.041,.781),
      p(x+.062,f+.041,.73),p(x-.062,f+.041,.73),106,j);
    const rows=folio?4:9,step=(h-.94)/rows;
    for(let k=0;k<rows;k++) {
      const y=.76+k*step;
      B(x,0,y,width,d+.024,.034,oak);
      B(x,f+.015,y+.023,width,.014,.011,edge);
      // A fine half-round bead below the shelf lip, darker at its return.
      const leftEdge=x-width/2,rightEdge=x+width/2;
      for(const [a,b,end,h,c] of [[.012,.023,.019,.017,edge],[.019,.017,.019,.009,oak],[.019,.009,.012,0,dark]]) {
        quad(p(leftEdge,f+a,y+b),p(rightEdge,f+a,y+b),p(rightEdge,f+end,y+h),p(leftEdge,f+end,y+h),c);
      }
      // The bay beside the entrance retains its original doors and upper
      // shelves of reference books. Only its three lowest shelves change.
      const music=kind==='music' && j===n-1 && k<3;
      const flat=layout()<.10;
      const left=x-width/2+.006;
      if(music) musicShelf(p,B,x,y+.034,k);
      else if(flat) {
        // Small quartos are sometimes laid on their sides in a short bay.
        for(let a=0;a<3;a++) {
          const m=left+.148+.007*Math.cos(k+a),t=y+.035+a*.057;
          const cover=[0x4d2c29,0x344e45,0x64432f][a];
          material(107);
          B(m,.054,t,.266,.248,.054,cover);
          material(0);
          B(m,.178,t+.006,.249,.005,.041,0xceba94);
          B(m,.181,t+.019,.247,.002,.002,0x92785b);
          material(61);
        }
      }
      const skip=flat?.293:0;
      books(music?null:p,left+skip,width-.012-skip,y+.034,step-.034,random,folio,layout);
    }
  }
  if(kind==='extended')upperPress({p,B},w,d,n,bay,.08);
}

function light(x,s,h,small=false) {
  prismLamp(frame(x,s),h,small);
}

function chair([e,s,dir]) {
  seat(frame(e,s,dir>0?'S':'N'),e< -7);
}

const readingDrop=.074;
function table([e,s,w,d]) {
  const drop=s> -20?readingDrop:0;
  const {block:B,p}=frame(e,s,'S',-drop);
  material(61);
  for(const side of sides) {
    const x=side*(w/2-.145);
    for(const a of sides) {
      const z=a*(d/2-.145);
      lathe(p,x,z,drop,[[0,.081],[.032,.089,dark],[.055,.102,edge],
        [.083,.106,inset],[.109,.092,oak],[.137,.063,edge],
        [.16,.059,inset],[.347-drop,.081,oak],[.389-drop,.096,edge],
        [.427-drop,.094,oak],[.458-drop,.067,inset],[.476-drop,.063,edge],
        [.499-drop,.068,oak],[.526-drop,.093,edge],[.572-drop,.095,oak]],14);
      B(x,z,.569,.19,.19,.14,oak);
    }
    B(x,0,.62,.114,d-.28,.13,inset);
    for(let k=-1;k<=1;k++) {
      B(x+side*.059,k*(d-.48)/3,.619,.027,(d-.48)/3-.013,.117,oak);
      const centre=k*(d-.48)/3;
      material(69);
      for(const i of sides) B(x+side*.083,centre+i*.069,.678,.03,.021,.018,brass);
      const pull=(a,r)=>p(x+side*(.09+.036*Math.sin(a)),centre+.069*r*Math.cos(a),.686-.049*r*Math.sin(a));
      for(let i=0;i<10;i++) {
        const a=i*Math.PI/10,b=a+Math.PI/10;
        quad(pull(a,.89),pull(a,1.11),pull(b,1.11),pull(b,.89),0xab884d);
      }
      material(61);
    }
    B(0,side*(d/2-.14),.6,w-.27,.105,.137,inset);
  }
  B(0,0,.715,w-.04,d-.04,.055,dark);
  B(0,0,.77,w,d,.052,edge);
  B(0,0,.822,w-.032,d-.032,.024,oak);
  B(0,0,.846,w-.154,d-.154,.004,brass);
  material(109);
  B(0,0,.85,w-.18,d-.18,.003,baize);
  material(61);
  // A narrow inner fillet turns round a stamped leaf at each corner.
  material(69);
  for(const i of sides) for(const j of sides) {
    const corner=(u,v)=>p(i*(w/2-.114-u),j*(d/2-.114-v),.855);
    const line=(a,b,c,e)=>quad(corner(a,b),corner(c,b),corner(c,e),corner(a,e),0xb38641);
    line(.018,.091,.021,d/2-.114);
    line(.091,.018,w/2-.114,.021);
    for(let k=0;k<8;k++) {
      const arc=(n,r)=>corner(.091-r*Math.cos(n*TAU/32),.091-r*Math.sin(n*TAU/32));
      quad(arc(k,.07),arc(k,.073),arc(k+1,.073),arc(k+1,.07),0xb38641);
    }
    for(const a of [.32,.785,1.25]) {
      const leaf=(t,r)=>corner(.007+t*Math.cos(a)-r*Math.sin(a),.007+t*Math.sin(a)+r*Math.cos(a));
      quad(leaf(.004,0),leaf(.028,.006),leaf(.049,0),leaf(.028,-.006),brass);
    }
  }
  for(const sign of sides) {
    B(sign*(w/2-.114),0,.853,.005,d-.224,.001,brass);
    B(0,sign*(d/2-.114),.853,w-.224,.005,.001,brass);
  }
}

function volume(e,s,h,colour,angle=0) {
  const [x,y,z]=point(e,s,h);
  const part=(u,v,t,w,d,r,c)=>box(x+u*Math.cos(angle)-v*Math.sin(angle),y+t,
    z+v*Math.cos(angle)+u*Math.sin(angle),w,r,d,c,angle);
  material(107);
  for(const t of [0,.071]) part(0,0,t,.33,.236,.007,colour);
  part(0,0,.007,.312,.22,.064,0xdbc493);
  // Uneven gatherings beneath the boards, visible on the three cut edges.
  material(0);
  for(const t of [.013,.021,.032,.038,.051,.063]) {
    part(0,-.11,t,.31,.002,.0014,0xaf905e);
    for(const i of sides) part(i*.156,0,t,.002,.217,.0014,0xb79a65);
  }
  material(107);
  part(0,.112,.002,.329,.017,.074,colour);
  for(const u of [-.142,-.086,.086,.142]) part(u,.121,.005,.005,.006,.069,brass);
  for(const i of sides) {
    part(.144*i,0,.078,.004,.192,.001,brass);
    part(0,.096*i,.078,.292,.004,.001,brass);
  }
  material(61);
}
function openBook(e,s) {
  const {p,block:B}=frame(e,s,'S',-readingDrop);
  material(107);
  B(0,0,.854,.684,.4,.012,hide);
  material(0);
  B(0,0,.866,.659,.371,.008,0xd9ba87);
  for(const i of sides) {
    const leaf=(x,z)=>p(x*i,z,.899+.029*Math.sin(9.6*x));
    for(let j=0;j<15;j++) {
      const a=j*.022,b=a+.022;
      const uv=k=>Math.round(127.5+i*8.5*k);
      // Leave the title leaf undated. The source sheet prints MDCCCXCV
      // below the ornament. Reuse the blank margin in both renderers.
      if(i>0 && j>=4 && j<11) {
        const band=(t,v,top=t,bottom=v)=>{
          const z=k=>.372*k/255-.186;
          print(leaf(a,z(t)),leaf(b,z(t)),leaf(b,z(v)),leaf(a,z(v)),105,0,uv(j),uv(j+1),top,bottom);
        };
        band(0,208);
        band(208,234,202,208);
        band(234,255);
      } else print(leaf(a,-.186),leaf(b,-.186),leaf(b,.186),leaf(a,.186),105,0,uv(j),uv(j+1));
      for(const side of sides) {
        const z=side*.186;
        quad(leaf(a,z),leaf(b,z),p(b*i,z,.865),p(a*i,z,.865),0xdcbf88);
      }
    }
    material(0);
    for(let j=1;j<=5;j++) {
      const h=.865+.005*j;
      for(const side of sides) {
        const z=.1865*side;
        quad(p(0,z,h),p(.33*i,z,h),p(.33*i,z,h+.0014),p(0,z,h+.0014),0xaf8a55);
      }
      const x=.3305*i;
      quad(p(x,-.186,h),p(x,.186,h),p(x,.186,h+.0014),p(x,-.186,h+.0014),0xb69360);
    }
    quad(leaf(.33,-.186),leaf(.33,.186),p(.33*i,.186,.865),p(.33*i,-.186,.865),paper);
  }
  material(122);
  B(0,.143,.899,.011,.115,.003,hide);
  quad(p(-.006,.199,.902),p(.006,.199,.902),p(.021,.253,.854),p(.008,.253,.854),hide);
  material(61);
}

// A brass meridian, a graduated horizon and hand-coloured gores.
function globeStand(site=globe) {
  const {turn:T,p}=frame(...site);
  material(61);
  lathe(p,0,0,0,[[0,.365],[.013,.378,dark],[.028,.379,edge],[.04,.37,oak],
    [.046,.372,brass],[.05,.372,inset],[.066,.362,oak]],48);
  T(0,0,.066,.362,.024,.351,dark,24);
  lathe(p,0,0,.09,[[0,.153],[.021,.156,edge],[.029,.129,inset],[.043,.119,oak],
    [.105,.073,dark],[.121,.078,edge],[.127,.077,brass],[.147,.059,dark],
    [.211,.064,oak],[.272,.095,oak],[.297,.123,edge],[.33,.134,oak],
    [.362,.126,inset],[.37,.135,edge],[.381,.135,oak]],28);
  material(69);
  lathe(p,0,0,.471,[[0,.135],[.007,.137,brass],[.014,.128,0x7c5830],
    [.023,.122,brass],[.037,.084,0xa77c40],[.065,.05,0x94703a],[.079,.052,brass],
    [.092,.041,0x715033],[.123,.029,brass],[.13,.029,0x855834]],28);
  material(61);
  for(let j=0;j<4;j++) {
    const a=j*TAU/4,x=.343*Math.sin(a),z=.343*Math.cos(a);
    lathe(p,x,z,.075,[[0,.042],[.059,.036,oak],[.08,.029,edge],[.118,.035,dark],
      [.161,.021,oak],[.53,.016,oak],[.633,.025,edge],[.69,.023,oak],
      [.717,.032,dark],[.748,.026,edge],[.775,.042,oak],[.841,.046,dark]],10);
  }
  const polar=(a,r,y)=>p(Math.cos(a)*r,Math.sin(a)*r,y);
  for(let i=0;i<64;i++) {
    const a=i*TAU/64,b=(i+1)*TAU/64;
    // Opposite mortises give the vertical meridian room to pass.
    const slot=i===6 || i===38;
    material(61);
    quad(polar(a,.39,.96),polar(b,.39,.96),polar(b,.39,.958),polar(a,.39,.958),edge);
    if(slot) {
      for(const u of [a,b]) quad(polar(u,.334,.91),polar(u,.354,.91),polar(u,.354,.96),polar(u,.334,.96),inset);
    }
    const inner=slot?.354:.334;
    quad(polar(a,.39,.958),polar(b,.39,.958),polar(b,.39,.91),polar(a,.39,.91),oak);
    quad(polar(a,.39,.96),polar(b,.39,.96),polar(b,inner,.96),polar(a,inner,.96),i%16<8?0xe7cd98:0xd7b87e);
    quad(polar(a,.39,.91),polar(b,.39,.91),polar(b,inner,.91),polar(a,inner,.91),dark);
    quad(polar(a,inner,.91),polar(b,inner,.91),polar(b,inner,.96),polar(a,inner,.96),edge);
    material(69);
    for(const y of [.916,.951]) quad(polar(a,.391,y),polar(b,.391,y),
      polar(b,.391,y+.003),polar(a,.391,y+.003),brass);
    for(const r of [.358,.385]) quad(polar(a,r,.9606),polar(b,r,.9606),
      polar(b,r+.0014,.9606),polar(a,r+.0014,.9606),0x64442a);
    const m=(u,r,k)=>p(r*Math.cos(u)*.81-.006*k,r*Math.cos(u)*.586+.008*k,.96+Math.sin(u)*r);
    for(const k of sides) {
      quad(m(a,.328,k),m(a,.347,k),m(b,.347,k),m(b,.328,k),brass);
      const r=k>0?.347:.328;
      quad(m(a,r,1),m(a,r,-1),m(b,r,-1),m(b,r,1),0xa97939);
    }
  }
  // Brass pivots follow the tilt printed into the gores. Scribe the
  // meridian in five-degree divisions along both edges of the ring.
  material(69);
  for(const sign of sides) {
    const pivot=(h,r,a)=>{
      const x=.392*h+.92*r*Math.cos(a),z=r*Math.sin(a);
      return p(.81*x-.586*z,.586*x+.81*z,.96+.92*h-.392*r*Math.cos(a));
    };
    for(let j=0;j<12;j++) {
      const a=j*TAU/12,b=a+TAU/12;
      quad(pivot(.313*sign,.009,a),pivot(.313*sign,.009,b),
        pivot(.361*sign,.009,b),pivot(.361*sign,.009,a),brass);
      tri(pivot(.36*sign,.014,a),pivot(.36*sign,.014,b),pivot(.373*sign,0,0),0xb8924e);
    }
    const mark=(a,r)=>p(.81*r*Math.cos(a)-.0065*sign,.586*r*Math.cos(a)+.0086*sign,.96+Math.sin(a)*r);
    for(let j=0;j<72;j++) {
      const a=j*TAU/72,r=j%3?.34:.332;
      quad(mark(a,r),mark(a,.346),mark(a+.005,.346),mark(a+.005,r),dark);
    }
  }
  // The poles sit in the meridian, with central Europe facing the inspection position.
  const sphere=(u,v)=>{
    const a=(u-109)*TAU/255,b=(127.5-v)*Math.PI/255;
    const r=.318*Math.cos(b),latitude=.318*Math.sin(b);
    const along=r*Math.sin(a), across=r*Math.cos(a);
    const east=.92*along+.392*latitude;
    return p(.81*east-.586*across,.586*east+.81*across,.96+.92*latitude-.392*along);
  };
  for(let x=0;x<255;x+=5) for(let y=0;y<255;y+=5) {
    // Each cap closes with a single fan. A rectangular last row would
    // collapse two corners onto the same pole and lose the face normal.
    if(y===0 || y===250) {
      material(103);
      const pole=y===0?0:255, row=y===0?5:250;
      const uv=(i,j)=>(i<<16)|(j<<8);
      tri(sphere(x,pole),sphere(x,row),sphere(x+5,row),uv(x+2,pole),uv(x,row),uv(x+5,row));
    } else print(sphere(x,y),sphere(x+5,y),sphere(x+5,y+5),sphere(x,y+5),103,0,x,x+5,y,y+5);
  }
  material(69);
  for(let i=0;i<360;i++) {
    const a=i*TAU/360, r=i%10===0?.36:i%5===0?.367:.378;
    quad(polar(a,r,.961),polar(a,.388,.961),polar(a+.003,.388,.961),polar(a+.003,r,.961),dark);
  }
  material(61);
}

// Boxed brass pocket compass. The blued end of the needle points
// towards decreasing survey south, independently of the turned bezel.
function compass({p},x,z,y) {
  material(69);
  lathe(p,x,z,y,[[0,.083],[.005,.091,0x916028],[.019,.091,brass],
    [.022,.088,dark],[.031,.089,brass],[.035,.084,0xe1bc72],[.035,.079,brass],
    [.027,.078,0x714c24],[.027,0,0xeee1bb]],40);
  const at=(a,r,h)=>p(x+r*Math.sin(a),z-r*Math.cos(a),y+h);
  material(0);
  for(let i=0;i<80;i++) {
    const a=TAU*i/80,l=i%5?.069:.063;
    quad(at(a,l,.028),at(a,.077,.028),at(a+.016,.077,.028),at(a+.016,l,.028),dark);
    if(i%5) continue;
    const tip=at(a,i%20?.041:.061,.0285),root=at(a,0,.0285);
    for(const k of sides) tri(root,at(a+k*.19,.021,.0285),tip,k<0?0x343b41:0xb17b40);
  }
  for(const i of sides) for(const k of sides)
    tri(p(x,z,y+.038),p(x+k*.009,z,y+.032),p(x,z+i*.062,y+.033),
      i<0?(k<0?0x162b43:0x426288):(k<0?0x928e80:0xdad7c5));
  material(69);
  lathe(p,x,z,y+.037,[[0,.008],[.005,.008,brass],[.009,0,0x98632d]]);
  for(let i=0;i<20;i++) {
    const loop=(j,r)=>p(x+r*Math.cos(j*TAU/20),z-.105+r*Math.sin(j*TAU/20),y+.012);
    quad(loop(i,.015),loop(i,.02),loop(i+1,.02),loop(i+1,.015),brass);
  }
}

// Laid paper under a narrow gilded slip and a coved walnut frame.
function mapFrame({p},w,h,y,z) {
  let last;
  for(const [d,t,c] of [[0,0],[.008,.012,brass],[.016,.009,dark],[.026,.018,edge],
    [.042,.03,oak],[.05,.029,inset],[.055,.036,brass],[.067,.033,oak],[.067,-.016,dark]]) {
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p(i*(w+d),z+t,y+j*(h+d)));
    material(c===brass?69:61);
    if(last) for(let i=0;i<4;i++) {
      const j=(i+1)%4;
      quad(last[i],last[j],corners[j],corners[i],c);
    }
    last=corners;
  }
}

// Both north walls share the centre line of the lower door. The opening
// off the upper return is further east, leaving three bays for the family.
function northJoinery(upper) {
  const {p,block:B}=frame(-5.25,-47.91,'S',upper?atticRise-galleryHeight:0);
  const door=upper?2.19:0,head=upper?2.35:2.85,H=upper?2.86:5.6;
  const walnut=0x52311f,bronze=0xab8044;
  material(61);
  // Fielded panels with mitred mouldings and a shadow around the raised field.
  function field(x,y,w,h) {
    let last;
    for(const [r,z,c] of [[0,.053],[.02,.078,edge],[.036,.066,oak],
      [.051,.054,0x342016],[.082,.069,oak]]) {
      const rim=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>p(x+i*(w/2-r),z,y+j*(h/2-r)));
      if(last)for(let i=0;i<4;i++)quad(last[i],last[(i+1)%4],rim[(i+1)%4],rim[i],c);
      last=rim;
    }
    quad(...last,0x603b25);
  }
  for(const side of sides) {
    const jamb=door+side*.76,width=5.655-side*jamb,x=jamb+side*width/2;
    B(x,.026,0,width,.054,head,walnut);
    B(x,.045,0,width,.083,.16,dark);
    B(x,.05,.16,width,.094,.043,edge);
    // Stepped bases, fluted pilasters and capitals outside the leaf sweep.
    const u=jamb+side*.228;
    B(u,.081,0,.192,.094,head,oak);
    for(let i=-1;i<=1;i++)B(u+i*.048,.13,.38,.018,.01,head-.63,inset);
    for(const [y,w,h,c] of [[0,.277,.24,dark],[.24,.258,.067,edge],
      [.307,.226,.05,oak],[head-.205,.216,.04,edge],[head-.165,.248,.12,dark],
      [head-.045,.284,.045,edge]])B(u,.096,y,w,.117,h,c);
    if(upper) {
      B(x,.065,.874,width,.067,.058,dark);
      B(x,.093,.932,width,.038,.016,bronze);
    }
  }
  B(0,.026,head,11.31,.054,H-head,walnut);
  B(door,.094,head,2.34,.13,.12,dark);
  B(door,.13,head+.12,2.41,.106,.052,edge);
  B(door,.164,head+.076,2.30,.012,.011,bronze);
  // Project the crown beyond the room cornice. Alternating lozenges
  // are flush inlays across the frieze, sharing its timber backing.
  B(0,.055,H-.37,11.31,.098,.226,walnut);
  B(0,.088,H-.388,11.31,.094,.039,edge);
  B(0,.08,H-.18,11.31,.22,.097,dark);
  B(0,.105,H-.083,11.31,.213,.083,oak);
  for(let i=-17;i<=17;i++) {
    if(upper && Math.abs(i*.318-door)<1.26)continue;
    const x=i*.318,y=H-.266;
    quad(p(x-.117,.106,y),p(x,.106,y+.058),p(x+.117,.106,y),p(x,.106,y-.058),bronze);
    quad(p(x-.084,.108,y),p(x,.108,y+.039),p(x+.084,.108,y),p(x,.108,y-.039),dark);
  }
  if(!upper) {
    // Same fielding, mouldings and bronze line as the north doorway.
    // The marble shelf tops out at 1.40 m. The two presses leave 2.76 m.
    const centre=2.58-5.75;
    for(const i of sides){
      field(centre+i*.506,2.661,.917,1.974);
      B(centre+i*1.068,.091,1.486,.104,.126,2.315,oak);
      B(centre+i*1.068,.159,1.559,.017,.014,2.17,edge);
    }
    B(centre,.24,1.4,2.238,.48,.079,dark);
    B(centre,.24,1.479,2.274,.493,.038,oak);
    B(centre,.251,1.517,2.296,.506,.027,edge);
    B(centre,.081,3.79,2.287,.156,.062,dark);
    B(centre,.105,3.852,2.322,.211,.065,oak);
    B(centre,.172,3.821,2.27,.027,.015,bronze);
    // The old presses stop below a band of carved panels. The central
    // panel carries the Sarnowski arms above the engraved elevation.
    for(const sign of sides) {
      field(sign*5.29,2.04,.57,3.52);
      field(sign*1.27,2.04,.265,3.52);
      for(let i=0;i<4;i++)field(sign*(1.89+i*1.055),4.58,.99,1.13);
      B(sign*3.44,.066,3.94,4.40,.048,.045,edge);
    }
    field(0,4.58,2.54,1.15);
    material(0);
    carveShield((x,y,d)=>p(x*.000704,.071+d*.00047,4.59+y*.000704),paintedArms);
    material(61);
    return;
  }
  // West to east: Franciszek Antoni, Stanisław (1662), Franciszek
  // Ksawery. The centre canvas is slightly larger, on the same eye line.
  for(const [x,w] of [[-5,.99],[-3.85,1.18],[-2.4,1.32],[-1,1.32],[.4,1.32],[3.87,1.05],[5,1.05]]) {
    field(x,.532,w,.57);
    field(x,1.73,w,1.47);
  }
  for(const [i,x] of [-2.4,-1,.4].entries()) {
    const w=i===1?1.032:.884,h=w*1.25,y=1.73;
    B(x,.083,y-h/2-.075,w+.15,.035,h+.15,0x312018);
    mapFrame({p:(u,z,v)=>p(x+u,z,v)},w/2,h/2,y,.105);
    print(p(x-w/2,.105,y+h/2),p(x+w/2,.105,y+h/2),
      p(x+w/2,.105,y-h/2),p(x-w/2,.105,y-h/2),185+i);
    material(69);
    B(x,.141,y-h/2-.053,.235,.018,.043,brass);
    material(61);
  }
}

function elevationPrint(e,s) {
  const elevation=frame(e,s,'S');
  elevation.block(0,0,2.901,1.512,.082,.796,dark);
  elevation.block(0,.043,2.938,1.44,.022,.722,brass);
  print(elevation.p(-.7,.056,3.64),elevation.p(.7,.056,3.64),
    elevation.p(.7,.056,2.957),elevation.p(-.7,.056,2.957),108);
}

function maps(surveyed=false) {
  // Plate II hung on the north wall. Plate III lies open on the baize.
  const {p,block:B}=surveyed?frame(northFile[0],-65.864):frame(-3.33,-27.68);
  material(61);
  B(0,0,1.25,2.73,.096,2.73,dark);
  B(0,.056,1.29,2.65,.038,2.65,brass);
  B(0,.079,1.33,2.57,.036,2.57,oak);
  B(0,.103,1.352,2.526,.026,2.526,paper);
  rect(p(-1.19,.119,3.805),p(1.19,.119,3.805),p(1.19,.119,1.425),p(-1.19,.119,1.425),68);
  mapFrame({p},1.258,1.258,2.615,.12);
  // The park and the west elevation, taken from plates XVI and XIX.
  const park=surveyed?frame(southFile[0],-59.124,'N'):frame(-1.50,-24.94,'W');
  park.block(0,0,1.59,2.09,.071,1.99,dark);
  park.block(0,.036,1.623,2.025,.036,1.924,edge);
  park.block(0,.058,1.657,1.959,.021,1.856,brass);
  print(park.p(-.961,.071,3.49),park.p(.961,.071,3.49),
    park.p(.961,.071,1.68),park.p(-.961,.071,1.68),104);
  mapFrame(park,.967,.91,2.585,.072);
  if(!surveyed) elevationPrint(-6.129,-20.545);
  // A folded survey, with a slight cockle in the two unweighted margins.
  // Preserve the same UV rectangle and keep the four weights in contact.
  const table=surveyed?frame(planTable[0],planTable[1]):frame(-3.52,-24.62);
  material(0);
  table.block(0,0,.854,1.16,1.09,.006,paper);
  const sheet=(u,v)=>{
    const x=u/255-.5,z=v/255-.5;
    const curl=Math.max(0,Math.abs(z)-.382)*Math.max(0,1-5*x*x);
    const ridge=t=>t===64||t===191?.0016:t===128?-.0013:0;
    return table.p(x*1.10,z*1.006,.863+ridge(u)+ridge(v)+.061*curl*(1+.45*Math.cos(24*x)));
  };
  const folds=[0,32,60,64,68,123,128,132,187,191,195,223,255];
  for(let j=1;j<folds.length;j++) for(let i=1;i<folds.length;i++) {
    const a=folds[j-1],b=folds[j],x=folds[i-1],u=folds[i];
    print(sheet(x,a),sheet(u,a),sheet(u,b),sheet(x,b),102,0,x,u,a,b);
  }
  compass(table,-.292,-.251,.865);
  scroll(table,-.885,-.019,.047,.047,hide);
  scroll(table,-.688,.025,.054,-.058,baize);
  scroll(table,.751,.038,.051,.122,hide);
  material(69);
  // A hinged pair of dividers with steel points, and four paperweights.
  for(const i of sides) {
    const arm=(t,w,l,c)=>box(...table.p(i*Math.sin(.31)*t,.079+Math.cos(.31)*t,.864),l,.011,w,c,-i*.31);
    arm(.118,.015,.236,brass);
    arm(.049,.021,.049,0xa47b3c);
    arm(.219,.018,.027,0xd7b968);
    arm(.234,.019,.006,dark);
    arm(.257,.009,.042,0x535154);
    arm(.299,.005,.046,0x878879);
    for(const j of sides) {
      table.turn(i*.497,j*.466,.862,.034,.019,.034,0x524037);
      table.turn(i*.497,j*.466,.881,.034,.014,.017,brass);
    }
  }
  table.block(0,.209,.875,.114,.004,.004,0x504943);
  for(let j=-3;j<=3;j++) table.block(.003*j,.209,.871,.002,.017,.013,j%2?brass:inset);
  table.turn(0,.079,.863,.023,.018,.023,brass);
  table.turn(0,.079,.881,.01,.004,.01,dark);
  // Graduated semicircle with a pierced centre.
  const arc=(a,r)=>table.p(.285+r*Math.cos(a),-.223-r*Math.sin(a),.866);
  for(let i=0;i<60;i++) {
    const a=i*Math.PI/60,b=(i+1)*Math.PI/60;
    for(const r of [.097,.123]) {
      const low=u=>{const pt=arc(u,r);pt[1]-=.004;return pt;};
      quad(low(a),low(b),arc(b,r),arc(a,r),inset);
    }
    quad(arc(a,.123),arc(b,.123),arc(b,.097),arc(a,.097),brass);
    const mark=(u,r)=>{const v=arc(u,r);v[1]+=.002;return v;};
    const r=i%5?.114:.103;
    quad(mark(a,r),mark(a,.122),mark(a+.012,.122),mark(a+.012,r),dark);
  }
  for(const sign of sides) table.block(.285+sign*.067,-.223,.863,.119,.016,.006,brass);
  for(let i=0;i<24;i++) {
    const a=i*TAU/24,b=(i+1)*TAU/24;
    quad(arc(a,.012),arc(b,.012),arc(b,.006),arc(a,.006),brass);
  }
  table.block(.285,-.278,.864,.006,.089,.003,brass);
  material(61);
  table.block(-.555,0,.864,.045,1.20,.019,edge);
  for(let i=0;i<48;i++) table.block(-.547,i*.025-.59,.884,i%4?.01:.026,.003,.002,dark);
  for(const sign of sides) {
    material(69);
    table.block(-.555,sign*.596,.863,.046,.015,.023,0xa37a42);
    table.turn(-.565,sign*.596,.886,.003,.001,.003,dark,8);
  }
  material(61);
}

// Gathered curtains are made up in strips. The brass tie pinches the
// folds to one side, leaving the casement and its sill exposed.
function curtains(s,mapRoom) {
  const {p,block:B}=frame(s> -13?-10.887:-7.887,s,'E');
  material(69);
  B(0,.01,4.418,2.38,.046,.048,brass);
  for(const side of sides) {
    B(side*1.2,.01,4.4,.086,.083,.083,brass);
    B(side*1.04,-.116,4.392,.059,.294,.074,oak);
    drop(p,material,side,.106,[[.11,.81,.54,.052],[.305,.823,.479,.051],
      [1.57,.955,.21,.019],[2.68,.88,.455,.048],[4.406,.791,.605,.056]],
      mapRoom?0x716353:0x36554f,mapRoom?'rep':'velvet',0xaa9470,20);
    B(side*.955,.144,1.53,.224,.053,.062,0xaa9470);
    material(69);
    B(side*.862,.175,1.295,.018,.018,.29,brass);
    material(122);
    lathe(p,side*.862,.175,1.12,[[0,.044],[.032,.049,0x967d50],
      [.137,.018,0xb59b67],[.149,.026,0x765b42],[.169,.028,0xb9a16f],
      [.195,.017,0x967549],[.208,0,0xab9161]],10);
    material(69);
    for(let j=0;j<6;j++) B(side*(.528+j*.106),.066,4.365,.022,.109,.078,brass);
  }
  material(61);
}

// Keep the ladder foot, collision rectangle and the two bent hooks
// registered to the rail on both the old and the newer presses.
export const tallLadderSite=(e,s,d=.54)=>[e-d/2-projection-.525,s,1.24,.56];
export const tallLadder=site=>ladder(site,true);
function ladder([e,s]=steps,tall=false) {
  const {p,block:B}=frame(e,s,'W');
  const top=tall?barHeight+.09:3.19,foot=tall?.55:.455;
  const depth=h=>foot-h*(tall?(foot+.456)/top:.283);
  material(61);
  for(const side of sides) {
    const x=.245*side;
    // Raked side rails with square feet and hooks over the fixed bar.
    const end=(i,j,h)=>p(x+i*.024,depth(h)+.043*j,h);
    for(const i of sides) {
      quad(end(i,1,0),end(i,-1,0),end(i,-1,top),end(i,1,top),oak);
      quad(end(1,i,0),end(-1,i,0),end(-1,i,top),end(1,i,top),edge);
    }
    B(x,foot-.011,0,.058,.098,.071,dark);
    material(69);
    B(x,tall?-.49:-.467,tall?barHeight+.035:3.133,.058,.163,.062,brass);
    B(x,tall?-.562:-.536,tall?barHeight-.06:3.039,.057,.029,.125,brass);
    material(61);
  }
  for(let j=1;j<=(tall?13:10);j++) {
    const h=j*.277;
    B(0,depth(h),h,.458,.119,.034,oak);
    B(0,depth(h)+.06,h+.018,.457,.009,.016,edge);
  }
}

// A flued tiled stove on the masonry pier between the library windows.
function tiledStove([e,s]=stove,amber=false) {
  const {block:B,turn:T}=frame(e,s,'E');
  const glaze=amber?0x865332:0x6f9380, lip=amber?0xad7648:0xa4b39a, deep=amber?0x543020:0x375547;
  material(ceramic);
  B(0,0,0,.932,.92,.097,0x65574c);
  B(0,0,.097,.867,.86,.094,0xcabfa6);
  B(0,0,.191,.792,.766,.125,deep);
  B(0,-.445,2.44,.18,.288,.17,0x393027);
  for(let j=0;j<10;j++) {
    const top=j>=4, y=.316+j*.246+(top?.11:0), w=top?.688:.788;
    B(0,0,y,w-.019,w-.019,.246,deep);
    for(let i=-1;i<=1;i++) for(const side of sides) {
      const u=i*w/3, z=side*(w/2-.009);
      for(const front of [false,true]) {
        const tile=(offset,width,h,r,col)=>B(front?u:z+side*offset,front?z+side*offset:u,y+h,
          front?width:.016,front?.016:width,r,col);
        tile(0,w/3-.005,.003,.239,glaze);
        tile(.009,w/3-.04,.019,.207,lip);
        tile(.014,w/3-.055,.027,.19,glaze);
      }
    }
  }
  for(const [y,w] of [[1.3,.88],[2.886,.794]]) {
    B(0,0,y,w-.035,w-.035,.049,deep);
    B(0,0,y+.049,w,w,.038,lip);
    B(0,0,y+.087,w-.04,w-.04,.023,glaze);
  }
  for(const [y,h] of [[.361,.157],[.576,.408]]) {
    B(0,.422,y,.457,.049,h,brass);
    B(0,.45,y+.019,.411,.02,h-.038,0x271f1c);
    for(let i=-4;i<=4;i++) B(i*.04,.462,y+.037,.013,.012,h-.074,0x68543a);
    B(.185,.476,y+h*.42,.073,.056,.033,brass);
  }
  T(0,0,2.996,.192,.088,.127,glaze);
  T(0,0,3.084,.127,.139,.05,lip);
  T(0,0,3.223,.05,.052,.016,glaze);
  material(61);
}

function writingSet() {
  const {block:B,turn:T,p}=frame(-4.07,-17.028,'S',-readingDrop);
  // A blotting book, two sheets, a steel pen and the inkstand.
  material(107);
  B(.143,-.133,.854,.564,.377,.016,0x61291f);
  B(.143,-.133,.87,.518,.354,.005,0xbc8c72);
  material(0);
  box(...p(.152,-.126,.875),.31,.003,.229,paper,.081);
  for(let j=0;j<12;j++) {
    const x=.055+j*.016;
    for(let i=0;i<4;i++) {
      const z=-.222+i*.048;
      box(...p(x-.08*(z+.126),z,.879),.027+.019*Math.abs(Math.sin(i*7+j)),.001,.002,0x584833,.081);
    }
  }
  material(61);
  B(.28,.186,.854,.386,.194,.023,dark);
  B(.28,.186,.877,.367,.171,.012,edge);
  for(const x of [.174,.386]) {
    material(69);
    T(x,.192,.889,.06,.017,.056,brass);
    material(glass);
    T(x,.192,.906,.047,.067,.041,0x26312f,8);
    material(69);
    T(x,.192,.973,.043,.013,.044,brass);
    T(x,.192,.986,.044,.023,.012,brass);
  }
  material(61);
  box(...p(.342,-.129,.877),.167,.011,.012,dark,-.185);
  material(69);
  box(...p(.36,-.036,.877),.026,.009,.009,brass,-.185);
  // Slips left at the reader's right beside the catalogue.
  material(0);
  for(let i=0;i<3;i++) box(...point(-3.60+i*.018,-14.747+i*.013,.854-readingDrop+i*.002),
    .164,.002,.103,paper,.06+i*.08);
  material(61);
}

function portfolios(surveyed=false) {
  const site=surveyed?surveyRack:rollRack;
  const rack=frame(site[0],site[1]);
  const B=rack.block,T=rack.turn;
  material(61);
  B(0,0,0,1.08,.489,.142,dark);
  for(const a of sides) {
    for(const b of sides) B(a*.505,b*.209,.139,.054,.055,.65,oak);
    for(const y of [.203,.692]) {
      B(0,a*.208,y,1.059,.046,.083,edge);
      B(a*.506,0,y,.054,.402,.083,oak);
    }
  }
  for(let i=-2;i<=2;i++) {
    B(.193*i,0,.704,.022,.394,.056,oak);
    for(const j of sides) {
      const x=i*.193+j*.041,z=.093*j,r=.048+.013*Math.cos(i*17+j);
      const h=.958+.221*Math.sin(23*i+j);
      T(x,z,.142,r,h,r,j===1?paper:0xcdac79);
      T(x,z,h+.142,r*.65,.002,r*.65,inset);
      T(x,z,.825,r+.002,.029,r+.002,i%2?baize:hide);
    }
  }
  const {block:D}=surveyed?frame(southFile[0]-.32,southFile[1],'N'):frame(-1.79,-24.99,'W');
  for(let j=0;j<3;j++) {
    const x=.027*j,y=1.04+j*.057;
    D(x,0,y,.713,.451,.057,j%2?hide:baize);
    D(x,.222,y+.009,.674,.016,.039,paper);
    for(const a of sides) D(x+.232*a,.006,y+.001,.023,.468,.057,0xb9874e);
  }
  // An open case of drawing instruments, on the narrow chest.
  instrumentTray(surveyed?frame(southFile[0]+.74,southFile[1],'N'):frame(-1.803,-24.05,'W'));
  dispatch(surveyed?frame(northFile[0]+.82,northFile[1]):frame(-2.46,-27.285));
}

function pendant(e,s,h,rise=0) {
  const {turn:T,block:B}=frame(e,s);
  material(0);
  T(0,0,4.864+rise,.332,.083,.46,0xd2bfa1,32);
  T(0,0,4.926+rise,.531,.022,.544,0xe4d5b9,32);
  material(69);
  T(0,0,4.77+rise,.052,.102,.185,brass,20);
  T(0,0,h,.019,4.78-h+rise,.019,brass);
  for(const y of [h-.07,h+.28,h+.58]) {
    T(0,0,y,.039,.061,.092,brass);
    T(0,0,y+.061,.092,.058,.039,brass);
  }
  for(let i=0;i<4;i++) {
    const x=.43*Math.sin(i*TAU/4),z=.43*Math.cos(i*TAU/4);
    B(x/2,z/2,h+.012,Math.abs(x)+.033,Math.abs(z)+.033,.032,brass);
    T(x,z,h-.044,.023,.134,.048,brass);
    T(x,z,h+.09,.053,.045,.109,brass);
    material(100);
    T(x,z,h+.135,.087,.078,.141,0xffe3a5,16);
    T(x,z,h+.213,.141,.089,.126,0xffebbd,16);
    T(x,z,h+.302,.126,.071,.063,0xffefcb,16);
    material(69);
    T(x,z,h+.373,.072,.011,.069,brass);
  }
  material(61);
}

function chandelier(lift=2.14,e=-5.28,s=-15.64) {
  // Central oil font and opaline shade, with six small candle branches.
  const bronze=0x97662f, gilt=0xe1ba71;
  const turn=(x,z,h,r,d,t,col,n=12)=>ring(...point(x,z,h+lift),r,d,t,col,n);
  function rod(a,b,r,col,n=6) {
    const [x,y,h]=b.map((v,i)=>v-a[i]);
    const theta=Math.atan2(y,x), elevation=Math.atan2(h,Math.hypot(x,y));
    const u=Math.cos(theta),v=Math.sin(theta),m=Math.sin(elevation),l=Math.cos(elevation);
    function edge(p,i) {
      const c=r*Math.cos(i*TAU/n),s=r*Math.sin(i*TAU/n);
      return point(p[0]-v*c-u*m*s,p[1]+u*c-v*m*s,p[2]+l*s+lift);
    }
    for(let j=0;j<n;j++) quad(edge(a,j),edge(b,j),edge(b,j+1),edge(a,j+1),col);
  }
  const T=(h,r,d,t,c)=>turn(e,s,h,r,d,t,c,24);
  material(0);
  T(8.78,.5,.056,.565,0xd9c7a5);
  T(8.745,.39,.044,.43,0xf2e5cc);
  material(69);
  T(8.61,.057,.14,.213,bronze);
  T(8.567,.08,.052,.083,gilt);
  T(4.675,.025,3.925,.019,bronze);
  T(4.65,.18,.075,.034,gilt);
  // The three stays carry the font. Leave the flue clear below the smoke bell.
  material(glass);
  lathe(frame(e,s).p,0,0,lift,[[3.58,.066],[3.78,.048,0xb6b1a0],
    [3.795,.053,0xe6ddc8],[3.798,.047,0xc1baa9],[3.75,.043,0x857b68]],16);
  material(69);
  T(2.779,.012,.11,.079,gilt);
  T(2.88,.075,.162,.205,bronze);
  T(3.04,.208,.079,.174,gilt);
  T(3.119,.174,.071,.086,bronze);
  T(3.19,.093,.087,.093,gilt);
  material(100);
  T(3.27,.314,.053,.314,0xffe5a8);
  T(3.323,.314,.149,.218,0xffedbd);
  T(3.472,.218,.104,.101,0xfff3d3);
  material(69);
  T(3.255,.324,.026,.324,bronze);
  T(3.574,.109,.021,.11,gilt);
  for(let j=0;j<6;j++) {
    const a=j*TAU/6;
    const p=(r,h)=>[e+r*Math.cos(a),s+r*Math.sin(a),h];
    if(j%2===0) {
      rod(p(.025,4.71),p(.328,3.265),.011,bronze);
      rod(p(.328,3.265),p(.14,3.013),.012,gilt);
    }
    const scroll=[[.137,3.015],[.244,3.024],[.389,3.158],[.48,3.176],
      [.54,3.136],[.55,3.068],[.503,3.032],[.454,3.075],[.47,3.113]];
    for(let i=1;i<scroll.length;i++) rod(p(...scroll[i-1]),p(...scroll[i]),.021,bronze);
    const [u,v]=p(.482,0);
    turn(u,v,3.165,.022,.12,.032,gilt);
    turn(u,v,3.285,.029,.036,.092,bronze);
    turn(u,v,3.32,.092,.012,.09,gilt);
    turn(u,v,3.332,.041,.058,.037,bronze);
    material(0);turn(u,v,3.39,.023,.194,.022,0xffeaca);
    turn(u,v,3.584,.003,.012,.002,0x382820);
    material(69);
  }
}

function fittings() {
  for(const s of [-11.3,-14.7,-18.9,-23,-26.4]) curtains(s,s< -20);
  buildGallery();
  ladder();
  tiledStove();
  writingSet();
  portfolios();
  chandelier();
  pendant(-3.52,-24.62,2.84);
}

function rug(e,s,w,d) {
  const {p}=frame(e,s);
  binding(p,material,w,d,0x724538,false,.011);
  rect(p(-w/2,-d/2,.011),p(w/2,-d/2,.011),p(w/2,d/2,.011),p(-w/2,d/2,.011),101);
  const rand=randomStream(614);
  material(122);
  for(const sign of sides) for(let j=0;j<144;j++) {
    const x=w*(j/144-.5), z=d/2*sign, t=z+sign*(.04+.038*rand());
    quad(p(x,z,.01),p(x+.019,z,.01),p(x+.019,t,.003),p(x+.004,t,.003),
      tint(0xb29b78,.82+.23*rand()));
  }
  material(61);
}
function readingObjects(random) {
  const {p}=frame(...stand);
  material(61);
  lathe(p,0,0,0,[[0,.196],[.021,.215,dark],[.036,.21,edge],[.066,.158,oak],
    [.078,.105,dark],[.104,.068,edge],[.174,.091,oak],[.231,.062,oak],
    [.244,.065,edge],[.263,.043,dark],[.474,.031,oak],[.509,.052,edge],
    [.545,.044,oak],[.597,.106,oak],[.61,.131,dark],[.617,.253,oak],[.63,.27,edge],
    [.655,.27,oak],[.664,.248,dark],[.666,.216,oak],[.666,0,oak]],20);
  light(...stand,.666,true);
  light(-4.07,-16.09,.854-readingDrop);

  for(const [e,s,y] of [[-4.41,-16.97,.854-readingDrop],[-3.59,-15.31,.854-readingDrop]]) {
    for(let k=0;k<3;k++) volume(e,s,y+k*.078,[hide,baize,dark][k],random()*.37);
  }
  openBook(-4.1,-14.74);
  readersTools(frame(-4.07,-16.09,'S',-readingDrop));
}

function mapObjects(random,surveyed=false) {
  const [e,s]=surveyed?northFile:mapCases[3];
  light(e+.15,s-.03,1.04);
  for(let k=0;k<3;k++) volume(e-.48,s,1.04+k*.078,[hide,baize,dark][k],random()*.37);
  maps(surveyed);
  globeStand(surveyed?surveyGlobe:globe);
}

// The long room uses the residence survey directly. Only the loose groups
// retain their plate coordinates, each with one rigid translation.
const presses=[
  // Two narrow presses flank the hearth beneath the oak overmantel.
  [-10.24,-47.61,.72,1,'S'],[-6.64,-47.61,.72,1,'S'],
  [-2.06,-47.68,3.36,3,'S'],
  [-8.42,-21.12,3.36,3,'N','music'],[-2.06,-21.12,3.36,3,'N'],
  [.18,-38.66,4.94,5,'W','extended']
];
const ladderSite=tallLadderSite(.18,-39.5,.46), stoveSite=[-10.43,-32.457,.92,.94];
// Companion to the instrument cabinet. Shallow drawers in two banks,
// removable trays for small silver, copper and impressions of seals.
function coinChest({p,block:B,turn:R}) {
  // Flat wells and reliefs need only the visible face.
  function disc(x,z,h,r,c,n=10) {
    const edge=i=>p(x+r*Math.cos(TAU*i/n),z+r*Math.sin(TAU*i/n),h);
    for(let i=0;i<n;i++)tri(p(x,z,h),edge(i),edge(i+1),c);
  }
  material(61);
  B(0,0,0,1.66,.65,.112,dark);
  B(0,0,.112,1.68,.66,.036,edge);
  B(0,-.024,.148,1.60,.60,.702,0x593321);
  for(const side of sides)for(let j=0;j<8;j++){
    const x=side*.391,h=.16+j*.085;
    B(x,.293,h,.755,.04,.08,j%2?0x70412a:0x784930);
    material(69);
    for(const k of sides)B(x+k*.237,.33,h+.027,.036,.036,.026,brass);
    B(x,.32,h+.016,.123,.018,.049,brass);
    material(0);
    B(x,.33,h+.021,.107,.003,.038,paper);
    material(61);
  }
  B(0,0,.85,1.66,.66,.04,dark);
  B(0,0,.89,1.68,.68,.01,brass);
  B(0,0,.90,1.72,.70,.04,0x453b34);
  for(const side of sides){
    const u=side*.394;
    material(61);
    B(u,0,.94,.673,.438,.024,oak);
    material(0);
    B(u,0,.964,.65,.416,.005,side<0?baize:0x612a32);
    const cols=side<0?7:4;
    for(let i=0;i<cols;i++)for(let j=0;j<3;j++){
      const x=u+(i-(cols-1)/2)*.62/cols,z=(j-1)*.132;
      const r=side<0?.018-.003*((i+j)%3):.043;
      material(0);
      disc(x,z,.9695,side<0?.024:.05,0x281e19);
      if((i+5*j)%9===0)continue;
      const c=side<0?[0xb9b2a4,0xa05c36,0xbbb6a9,brass][(i+j)%4]:j===1?0xe3d2ae:0x98382a;
      if(side<0)material(69);
      R(x,z,.9695,r,side<0?.0035:.0095,r,c,12);
      disc(x,z,side<0?.974:.98,r*.76,tint(c,.75));
      disc(x,z,side<0?.975:.981,r*.42,c,8);
    }
  }
  material(0);
}

// Carved in horizontal sections. The head turns slightly away from
// the casement, independently of the folds across the shoulders.
function portraitTable({p,block:B,turn:R}) {
  material(61);
  for(const x of [-.34,.34])for(const z of [-.25,.25]){
    R(x,z,0,.047,.068,.052,dark);
    R(x,z,.068,.037,.68,.054,oak);
  }
  B(0,0,.748,.792,.612,.103,dark);
  B(0,0,.851,.88,.70,.03,edge);
  B(0,0,.881,.91,.73,.045,0x403731);
  material(69);
  B(0,.312,.773,.204,.012,.055,brass);
  material(0);
  const stone=0xe1d8c5,shade=0xc8bead;
  B(0,0,.926,.355,.285,.052,shade);
  lathe(p,0,0,.978,[[0,.135],[.019,.143,stone],[.042,.11,shade],
    [.107,.084,stone],[.146,.135,stone],[.15,0,shade]],20);
  function carve(rows,colour,n=20){
    let last;
    for(const [h,w,d,z,x=0,fold=0] of rows){
      const row=Array.from({length:n},(_,i)=>{
        const a=i*TAU/n,u=x+w*Math.cos(a),v=z+d*Math.sin(a);
        return p(.96*u+.28*v,.96*v-.28*u,1.11+h+fold*Math.cos(5*a+h*18));
      });
      if(last)for(let i=0;i<n;i++){
        const k=(i+1)%n;
        quad(last[i],last[k],row[k],row[i],colour);
      }
      last=row;
    }
  }
  carve([[0,.11,.10,0],[.064,.214,.128,0,0,.015],[.138,.268,.134,-.008,0,.012],
    [.194,.238,.113,-.018,0,.019],[.238,.122,.092,-.008,0,.013],
    [.255,.072,.063,-.01],[.336,.067,.063,-.017]],stone);
  carve([[.289,.041,.043,.056],[.31,.062,.081,.026],[.349,.085,.096,.003],
    [.393,.097,.104,0],[.414,.091,.094,0],[.432,.095,.106,0],
    [.486,.089,.103,-.008],[.537,.06,.071,-.015],[.555,.002,.002,-.02]],stone);
  carve([[.367,.014,.013,.106],[.378,.021,.022,.108],[.429,.011,.012,.098]],stone,8);
  carve([[.438,.101,.094,-.012],[.482,.104,.112,-.012,0,.009],
    [.534,.082,.086,-.014,0,.01],[.566,.029,.034,-.016],[.569,.001,.001,-.016]],shade);
  for(const k of sides){
    carve([[.35,.006,.009,0,k*.091],[.39,.014,.023,0,k*.095],[.412,.006,.012,0,k*.091]],stone,8);
    carve([[.404,.014,.009,.089,k*.038],[.41,.02,.013,.089,k*.038],[.417,.014,.008,.089,k*.038]],shade,8);
  }
  carve([[.339,.017,.004,.1],[.344,.029,.007,.101],[.35,.017,.005,.1]],shade,10);
}

const coinSite=[-9.8,-38.28,.70,1.72], bustSite=[-9.8,-36.16,.73,.91];
const medalSite=[-9.8,-28.63,.74,2.30];
const readingOffset=[-1.18,-18.43];
// The map room has four windows and a central east door. The low files
// face one another, with the two framed plates fixed to plaster above them.
const northFile=[-3.39,-65.55,2.46,2,'S','plans'];
const southFile=[-5.94,-59.45,2.86,3,'N','plans'];
const surveyCases=[northFile,southFile,...[-64.62,-60.38].map(s=>[.18,s,2.28,2,'W','folios'])];
const surveyRack=[-8.5,-65.65,1.09,.5], surveyGlobe=[-7.55,-61.1];
const planTable=[-5.12,-62.5,...tables[1].slice(2)];
const bounds=([e,s,w,d],[de,ds]=[0,0])=>[e+de-w/2,s+ds-d/2,e+de+w/2,s+ds+d/2];
// Close-up drawer hardware must move with the two surveyed tabletops.
export const surveyReadingTables=[
  [tables[0][0]+readingOffset[0],tables[0][1]+readingOffset[1],...tables[0].slice(2),readingDrop],
  [...planTable,0]
];
// Local easting and southing in the library survey. The chair fronts
// converge on the grate. Rotate the joinery with the upholstery.
const firesideSeats=[[-9.42,-44.83,.39],[-7.42,-44.73,-.43]];
const lampStand=[-8.42,-44.56],pile=.011;
function fireside() {
  rug(-8.42,-45.02,3.68,3.76);
  for(const [e,s,angle] of firesideSeats) {
    const u=Math.cos(angle),v=Math.sin(angle);
    const p=(x,z,h)=>point(e-u*x+v*z,s-v*x-u*z,h+pile);
    const block=(x,z,h,w,d,r,c)=>box(...p(x,z,h),d,r,w,c,angle);
    seat({p,block},true);
  }
  // A low walnut pedestal with a brass fillet and an inset baize top.
  const [e,s]=lampStand,{p}=frame(e,s,'S',pile);
  material(61);
  lathe(p,0,0,0,[[0,.236],[.028,.246,dark],[.047,.24,edge],
    [.066,.203,oak],[.092,.123,oak],[.119,.082,dark],[.136,.092,edge],
    [.173,.066,oak],[.244,.087,oak],[.282,.065,dark],[.298,.068,edge],
    [.493,.041,oak],[.52,.062,dark],[.535,.064,edge],[.568,.047,oak],
    [.601,.096,oak],[.625,.178,dark],[.625,.322,dark],[.664,.331,oak],
    [.674,.351,edge],[.69,.351,dark],[.69,.31,oak],[.69,.304,brass],
    [.69,0,0x2d493c]],20);
  const top=pile+.69;
  light(e,s-.147,top,true);
  volume(e+.008,s+.121,top,0x59312a,.06);
  volume(e-.006,s+.121,top+.078,0x344139,-.043);
  // Pierced brass return above the existing fender, inside the slab.
  const {block:B,turn:R}=frame(-8.42,-47.895);
  material(69);
  for(const i of sides) {
    B(i*.634,.488,.054,.014,.158,.105,brass);
    R(i*.634,.565,.054,.021,.125,.021,brass,8);
    R(i*.634,.565,.179,.033,.038,.012,edge,8);
  }
  for(let i=-8;i<=8;i++)B(i*.072,.565,.054,.009,.01,.094,brass);
  for(const h of [.054,.148])B(0,.565,h,1.27,.022,.014,brass);
}

export const longFurniture=[
  ...firesideSeats.map(([e,s,a])=>{
    const c=Math.cos(a),v=Math.abs(Math.sin(a));
    return bounds([e,s,.76*c+.78*v,.78*c+.76*v]);
  }),bounds([...lampStand,.702,.702]),
  bounds(medalSite),bounds(coinSite),bounds(bustSite),
  ...presses.map(([e,s,w,,face])=>bounds([e,s,...(face==='W'?[.58,w+.12]:[w+.12,.58])])),
  bounds(ladderSite),bounds(stoveSite),
  ...[tables[0],...chairSizes,[...stand,.56,.56]].map(item=>bounds(item,readingOffset)),
  ...[planTable,surveyRack,[...surveyGlobe,.88,.88]].map(item=>bounds(item)),
  ...surveyCases.map(([e,s,w,,face])=>bounds([e,s,...(face==='W'?[.58,w+.12]:[w+.12,.83])]))
];
export function buildLongRoom(relocate) {
  fireside();
  coinChest(frame(coinSite[0],coinSite[1],'E'));
  portraitTable(frame(bustSite[0],bustSite[1],'E'));
  medalCabinet(frame(medalSite[0],medalSite[1],'E'));
  const random=randomStream(1895);
  for(const item of presses) cabinet(item,random);
  tallLadder(ladderSite);
  tiledStove(stoveSite,true);
  northJoinery(false);
  northJoinery(true);
  // Hang the elevation above the new oak door head.
  relocate(([x,y,z])=>[x,y+.19,z],()=>elevationPrint(-5.25,-47.803));
  chandelier(.044,-5.25,-34.4);
  const group=([de,ds],draw)=>relocate(([x,y,z])=>[x+ds,y,z-de],draw);
  group(readingOffset,()=>{
    rug(-4.07,-15.97,3.78,6.48);
    table(tables[0]);
    chairs.forEach(chair);
    writingSet();
    readingObjects(random);
  });
  for(const item of surveyCases) cabinet(item,random);
  table(planTable);
  portfolios(true);
  pendant(planTable[0],planTable[1],2.84,.652);
  mapObjects(random,true);
  material(0);
}

export function buildLibrary() {
  const random=randomStream(1895);
  rug(-4.21,-15.61,3.67,6.97);
  for(const item of cases) cabinet(item,random);
  cabinet([-5.10,-20.34,5.96,6,'S','upper'],random);
  cabinet([-1.71,-18.21,3.79,4,'W','upper'],random);
  cabinet([-1.71,-14.2,1.12,1,'W','upper'],random);
  tables.forEach(table);
  fittings();
  chairs.forEach(chair);
  readingObjects(random);
  mapObjects(random);
  material(0);
}

// Gilt stamps and title rules give the bindings relief without modelling
// the tooling as thousands of separate strips.
export const libraryGLSL=`
  if(type==67.) {
    const vec3 leather[14]=vec3[14](${bindings.map(c=>'vec3('+[16,8,0].map(n=>((c>>n&255)/255).toFixed(3)).join(',')+')').join(',')});
    vec2 uv=pictureUV;
    float volume=round(255.*pigment.r);
    float y=uv.y,x=abs(uv.x-.5);
    int code=int(pigment.b*255.+.5);
    int label=code/16;
    base=leather[code%16];
    float count=4.+float(label%3);
    float band=abs(fract((y-.074)*count+.5)-.5);
    float aa=min(.46,fwidth(y)*count*.52);
    float gold=1.-smoothstep(.013-aa,.028+aa,band);
    // A raised cord between two fillets. Suppress the finer impressions
    // as soon as several compartments share a pixel.
    float closeDetail=1.-smoothstep(.06,.29,aa);
    float cord=fract((y-.074)*count+.5)-.5;
    base*=1.+closeDetail*(.24*exp(-850.*cord*cord)-.31*exp(-480.*(cord-.047)*(cord-.047)));
    float rules=1.-smoothstep(.006,.018+aa,abs(band-.074));
    gold+=closeDetail*.63*rules;
    float size=.78/count;
    vec2 cartouche=vec2(uv.x,(y-.092)/size);
    vec2 title=vec2(float(label%12),float(label/12));
    vec2 st=(vec2(512.,1792.)+(title+clamp(cartouche,0.,1.))*vec2(128.,80.))/2048.;
    float stamp=texture(collections,st).r;
    if(cartouche.y>0.&&cartouche.y<1.) {
      base=mix(base,label%2==0?vec3(.23,.076,.042):vec3(.083,.116,.09),.67);
      gold+=stamp;
    }
    vec2 numeral=vec2(uv.x,(y-.096-1./count)*count*1.65);
    vec2 numberUV=vec2(512.+128.*(volume-1.),1954.)+clamp(numeral,0.,1.)*vec2(128.,92.);
    float digit=texture(collections,numberUV/2048.).r;
    if(volume>0. && numeral.y>0. && numeral.y<1.) gold+=digit;
    // A blind lozenge or a small gilt fleuron in the lower panels.
    vec2 tool=vec2(x*2.,2.*abs(band-.5));
    float lozenge=1.-smoothstep(.026,.055+aa,abs(tool.x+tool.y-.57));
    float petal=1.-smoothstep(.07,.125+aa,length(vec2(max(tool.x,tool.y)-.20,min(tool.x,tool.y))));
    float die=closeDetail*step(2.1,(y-.074)*count)*step(y,.91);
    if(label%3==0) base*=1.-.36*die*lozenge;
    else gold+=die*(label%3==1?.66*petal:.45*lozenge);
    float curl=cos(3.14*x);
    base=mix(base,vec3(.99,.77,.39),clamp(gold*.85,0.,1.));
    base*=(.53+.57*curl+.13*tex)*(.72+.28*smoothstep(0.,.16,y));
    base+=.045*pow(max(0.,curl),9.);
  } else if(type==68.||type==102.) {
    vec2 uv=pictureUV*vec2(.495,type==68.?.966:.904)+vec2(type==68.?.0025:.5025,.004);
    base=texture(surveys,uv,-.57).rgb*vec3(1.,.965,.86)+tex*.042;
    base*=1.-.13*exp(-abs(pictureUV.x-.5)*210.);
  } else if(type==69.) {
    base+=vec3(.33,.26,.12)*pow(abs(dot(normalize(view),N)),14.);
  } else if(type==100.) {
    bool bookRoom=pos.x> -48. && pos.x< -20.8 && pos.z> -11.5 && pos.z<0. && pos.y>27.37 && pos.y<33.4;
    float glow=bookRoom?.59+.16*abs(dot(N,normalize(view)))+.37*dusk:.89+.19*max(0.,dot(N,normalize(view)))+.14*dusk;
    // Unlit opaline glass reflects the room, even when its wick is out.
    float flame=householdLamp(pos.xz,upper);
    color=vec4(base*mix(vec3(glow),.77*ambientTint,dusk*(1.-flame)),1.);
    return;
  } else if(type==109.) {
    base+=.068*(noise(pos.xz*235.)-.5);
    // The plan table receives the three roll shadows from planShade.
    vec2 lampOffset=pos.xz-vec2(-34.52,-5.75);
    base*=1.-.46*exp(-37.*dot(lampOffset,lampOffset));
  } else if(type==107.) {
    // Grained leather, with a restrained sheen at grazing angles.
    float tooth=noise((pos.xz+pos.y*vec2(.59,.81))*330.);
    base*=.94+.14*tooth;
    base+=vec3(.121,.087,.063)*pow(1.-abs(dot(N,normalize(view))),3.);
  } else if(type>=188. && type<=191.) {
    float leaf=type-188.;
    vec2 tile=vec2(mod(leaf,2.),floor(leaf*.5));
    vec2 uv=(tile+.006+pictureUV*.988)*.5;
    base=texture(folios,uv,-.5).rgb;
    base*=.76+.24*smoothstep(0.,.13,abs(mod(leaf,2.)+pictureUV.x-1.));
  } else if(type>=185. && type<=187.) {
    vec2 uv=(vec2(384.*(type-185.),0.)+vec2(2.)+pictureUV*vec2(380.,476.))/vec2(1152.,480.);
    base=texture(ancestors,uv,-.35).rgb+tex*.017;
  } else if(type==103.) {
    // Berghaus’ engraved grid is part of the scan. Longitude wraps, but
    // filtering at the poles must not bring the opposite cap into view.
    vec2 uv=vec2(pictureUV.x,clamp(pictureUV.y,.0005,.9995));
    base=texture(berghaus,uv,-.38).rgb+tex*.025;
    N=normalize(pos-vec3(-23.73,22.96,-3.74));
  } else if(type==101.||type==131.||(type>=104.&&type<=108.)) {
    vec2 uv=pictureUV;
    vec4 region=vec4(3.,1027.,506.,1018.);
    if(type==131.) region=vec4(1.,2.,2046.,1019.);
    if(type==104.) region=vec4(516.,1028.,760.,760.);
    if(type==105.) region=vec4(1284.,1412.,760.,376.);
    if(type==106.) region=vec4(512.+128.*round(pigment.b*255.),1954.,128.,92.);
    if(type==108.) region=vec4(1284.,1028.,760.,376.);
    base=texture(collections,(region.xy+uv*region.zw)/2048.,-.42).rgb;
    if(type==106.) base=mix(vec3(.9,.79,.55),vec3(.16,.081,.052),base.r);
    if(type==105.) base*=1.-.33*exp(-abs(uv.x-.5)*78.);
    if(type==101.) {
      float yarn=dot(base,vec3(.26,.61,.13));
      base=mix(base,vec3(yarn),.24)*.83+vec3(.083,.071,.054);
    }
    base+=tex*(type==101.?.075:.046);
  }
`;
