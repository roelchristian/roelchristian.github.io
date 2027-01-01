import {inscription} from './lettering.js';
import {gardenSurface} from './gardenYear.js';
import {carveBasRelief} from './sarnRelief.js';
import {register} from './exteriorDetail.js';
import {reedWind,sedgeWind} from './herbs.js';
import {box,ring,tri,quad,unit,cross,tint,randomStream,surface,TAU} from './mesh.js';

export const islandPier={x:-99,z:395};
export const islandWalk=[[-99,406],[-99,408],[-99.6,410],[-101.4,413],
  [-101.9,415],[-101.7,417],[-100.3,420],[-100,422],[-100.4,424],[-101,425.5],
  [-102.8,425.8],[-103.62,427],[-103.4,429],[-101.5,432],[-99,435],
  [-98,438],[-98,442.1],
  // Turn outside the Belvedere steps and follow the ridge to the point.
  [-94,442.5],[-90.5,444],[-88.4,448],[-87,454],[-83.5,460],
  [-77,465],[-73,471],[-71,477],[-67,482],[-60,486],[-54,490.1],
  [-47,493.7],[-41,495.2],[-35,494.8],[-28,493],[-21,490.8],
  [-16,491.1],[-12,491.6],[-8,491.3],[-5,491.05],
  [-2.25,491],[-2.1,489.6],[-2.03,488.94],[-1.5,488.92],[0,488.75],[1.5,488.92],[2.02,488.94],
  [2.14,490.25],[2.14,491.4],[1.4,492.65],[0,493.16],[-1.6,493],
  [-2.25,492.3],[-2.25,491]];
const seat={x:-101.4,z:427,angle:.36};
const c=Math.cos(seat.angle),s=Math.sin(seat.angle);
const floor=.62;

export function islandDeck(x,z) {
  if(Math.abs(x)<1.76 && Math.abs(z-491)<1.76) {
    const r=Math.max(Math.abs(x),Math.abs(z-491));
    return r>1.48?.36:r>1.23?.48:.60;
  }
  const u=Math.abs(x-islandPier.x),v=z-islandPier.z;
  // Set the walking edge just inside the timber curb and the mooring posts.
  if((u<=2.39 && Math.abs(v)<=.87) || (u<=.75 && v>=0 && v<=11.5)) return floor;
  return null;
}
export function islandAccess(x,z) {
  if(Math.max(Math.abs(x),Math.abs(z-491))<1.21) return false;
  if(Math.abs(Math.abs(x)-1.53)<.37 && Math.abs(z-489.47)<.37) return false;
  if(islandDeck(x,z)!==null) return true;
  const u=x-seat.x,v=z-seat.z;
  if(Math.abs(u*c+v*s)<1.34 && Math.abs(v*c-u*s)<.59) return false;
  return null;
}

function stage(rnd) {
  const {x,z}=islandPier, oak=0x644938, iron=0x393831;
  const plank=()=>tint(0xa58a6b,.85+.25*rnd());
  // Head planks run fore and aft. Stringers bear on pairs of driven piles.
  surface(24);
  for(let i=0;i<24;i++) box(x-2.875+.25*i,floor-.08,z,.24,.08,2,plank());
  for(const side of [-1,1]) {
    box(x+side*.73,.32,z+6.25,.14,.22,10.5,oak);
    box(x+side*.94,floor,z+6,.085,.085,10,oak);
  }
  surface(23);
  for(let i=0;i<42;i++) box(x,floor-.08,z+1.125+.25*i,2,.08,.24,plank());
  for(const side of [-1,1]) {
    surface(23);
    box(x,.32,z+side*.8,6,.22,.17,oak);
    for(const v of [-.8,.8,1.5,4.4,7.3,10.2]) {
      const head=v<1,u=x+side*(head?2.8:.91),h=head?1.25:.77;
      surface(25);
      ring(u,-2.7,z+v,.135,h+2.7,.113,oak,7);
      if(head) {
        surface(0);
        ring(u,h-.17,z+v,.119,.052,.119,iron,7);
        ring(u,h-.115,z+v,.118,.115,.113,0xe7dfc4,7);
        ring(u,h,z+v,.122,.06,.017,0x777970,7);
        box(u,.12,z,.17,.2,2,oak);
      } else if(side===1) {
        surface(23);
        box(x,.17,z+v,2.09,.15,.16,oak);
      }
    }
    // Oak rubbing pieces at the berth, tarred below the waterline.
    surface(25);
    box(x+side*1.65,-.16,z-1.04,.13,.76,.11,oak);
  }
  surface(16);
  for(let i=0;i<4;i++) box(x-.78+i*.52,.09,z+11.33,.513,.45,.45,0xad997f);
  surface(0);
}

function bench(terrain) {
  const {x,z,angle}=seat,y=terrain(x,z);
  const paint=0x335148,wood=0x9f7143;
  const part=(u,v,b,w,h,d,col)=>box(x+u*c-v*s,y+b,z+u*s+v*c,w,h,d,col,angle);
  for(const u of [-.83,.83]) {
    for(const v of [-.2,.2]) {
      part(u,v,-.19,.085,.6,.085,paint);
      part(u,v,.02,.114,.068,.114,paint);
    }
    part(u,0,.34,.1,.07,.55,paint);
    part(u,.225,.39,.083,.578,.072,paint);
    part(u,-.17,.43,.063,.24,.063,paint);
    part(u,0,.66,.095,.047,.54,wood);
  }
  part(0,.2,.16,1.65,.084,.067,paint);
  surface(23);
  for(let i=0;i<4;i++) part(0,-.21+.116*i,.41,2.03,.046,.102,wood);
  for(let i=0;i<3;i++) part(0,.164,.58+.131*i,2.03,.1,.05,paint);
  part(0,.21,.96,2.08,.048,.112,wood);
  surface(0);
}

function undergrowth(terrain,rnd) {
  // Broken stretches of rushes leave the water at the pier clear. Lower,
  // spreading clumps of sedge and woodruff follow the shaded walk uphill.
  for(const [a,b] of [[-109,406.8],[-104,405.3],[-94.5,402.3],[-89,405],
      [-84.4,417],[-83.6,421],[-69,441],[-59,461],[-86,489],
      [-97,475],[-115,451],[-123,437],[-132,431],[-120,411],
      [-96,411],[-106,414],[-97,418],[-104,422],[-104,427],[-99,429],
      // Broken reed beds in the lee, with the tip and crest left open.
      [-52,480],[-47,485],[-42,487.6],[-38,489.1],[-26,487.3],
      [-22,487],[-34,499.7],[-15,494.3],[-7,488.1]]) {
    for(let j=0;j<13;j++) {
      const x=a+4*rnd()-2,z=b+2*rnd()-1,y=terrain(x,z);
      if(y<-.36) continue;
      const wet=y<.59,h=wet?.7+.68*rnd():.21+.27*rnd();
      if(wet) reedWind(3,y); else sedgeWind(3,y);
      const base=[x,y-.36,z],colour=tint(wet?0x88944b:0x537637,.74+.34*rnd());
      for(let i=0;i<8;i++) {
        const angle=i*2.4+j,u=Math.cos(angle),v=Math.sin(angle),r=.15+.34*rnd();
        const leaf=[x+u*r,y+h*(.69+.4*rnd()),z+v*r];
        for(const sign of [-1,1]) {
          const w=sign*(wet?.041:.079);
          tri(base,[x+.38*u*r-v*w,y+.58*h,z+.38*v*r+u*w],leaf,tint(colour,1+.15*sign));
        }
      }
      if(!wet && j%3===0) {
        surface(249);
        tri([x-.012,y-.36,z],[x+.012,y-.36,z+.014],[x,y+h,z],colour);
        for(let i=0;i<5;i++) {
          const u=.049*Math.cos(i*TAU/5),v=.049*Math.sin(i*TAU/5);
          tri([x,y+h,z],[x+u-.43*v,y+h+.024,z+v+.43*u],[x+u+.43*v,y+h+.026,z+v-.43*u],0xf1ebcc);
        }
      }
    }
  }
  surface(0);
}

// Birch litter and the old cut ends either side of the jetty walk. Keep
// everything below ankle height so the gravel landings remain clear.
function woodFloor(terrain){
  const rand=randomStream(184960),{cos,sin}=Math;
  for(const [x,z] of [[-103.6,415],[-98,420],[-105.6,427],[-100.2,432]]){
    const y=terrain(x,z);
    if(y<.62)continue;
    surface(39);
    ring(x,y-.136,z,.209,.278,.144,0x554332,8);
    ring(x,y+.142,z,.129,.009,.119,0xa07d4e,8);
    for(let j=0;j<6;j++){
      const t=j*2.39,r=.36+.38*rand();
      const u=x+r*cos(t),v=z+r*sin(t),h=terrain(u,v);
      const a=[x+.12*cos(t),y+.104,z+.12*sin(t)];
      const b=[u,h-.034,v];
      for(const k of [-1,1])tri(a,b,[x+.26*cos(t)+k*.07*sin(t),y-.045,z+.26*sin(t)-k*.07*cos(t)],k===1?0x47392e:0x64513a);
    }
    gardenSurface(36,'autumn');
    for(let j=0;j<23;j++) {
      const t=j*2.4,r=.22+rand()*.68;
      const a=x+r*cos(t),b=z+r*sin(t),h=terrain(a,b);
      const c=tint(j%2?0xb27032:0x986433,.7+.44*rand());
      for(const k of [-1,1])tri([a,h-.02,b],[a+.126*cos(t),h+.029,b+.126*sin(t)],
        [a+.07*cos(t)+k*.049*sin(t),h+.006,b+.07*sin(t)-k*.049*cos(t)],c,tint(c,.82),c);
    }
    for(let j=0;j<4;j++){
      const a=x-.21-j*.041,b=z+.057*sin(j*2.4),h=terrain(a,b);
      ring(a,h-.04,b,.013,.116,.01,0xd4b980,4);
      ring(a,h+.072,b,.067-j*.007,.04,.017,0xb06532,6);
    }
  }
  surface(0);
}
// Measured from lake level. The square arrises continue without a break
// from the granite cornice to the bed joint under the pyramidion.
// The third labour. Local -Z faces the palace, with a turn towards the walk.
function heracles(y) {
  const copper=0x50796c,shadow=0x37584e,hind=0x688979,gilt=0xc99b52;
  const turn=.54, c=Math.cos(turn),s=Math.sin(turn);
  const world=([u,v,w])=>[c*u+s*w,y+v,491+c*w-s*u];
  // Sweep elliptical sections along each contour. Carry the transverse axis
  // through the bends so that the wrists and hocks do not twist.
  function cast(col,sections,n=7) {
    let axis=Math.abs(sections[1][0]-sections[0][0])>.1?[0,0,1]:[1,0,0],prev;
    sections.forEach(([x,h,z,r,d=r],i)=>{
      const a=sections[i-1]||sections[i],b=sections[i+1]||sections[i];
      const t=unit([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
      const side=unit(cross(axis,t));
      axis=cross(t,side);
      const row=Array.from({length:n},(_,k)=>{
        const u=r*Math.cos(k*TAU/n),v=d*Math.sin(k*TAU/n);
        return world([x,h,z].map((p,j)=>p+u*axis[j]+v*side[j]));
      });
      for(let k=0;k<n;k++) {
        const j=(k+1)%n;
        if(prev) quad(prev[k],prev[j],row[j],row[k],col);
        else tri(row[j],row[k],world([x,h,z]),col);
        if(i===sections.length-1) tri(row[k],row[j],world([x,h,z]),col);
      }
      prev=row;
    });
  }
  // Weight on the right leg, the other knee flexed beneath the pelt.
  for(const k of [-1,1]) {
    const z=k<0?.13:-.25;
    cast(copper,[[k*.36,0,z-.09,.135,.26],[k*.36,.10,z-.09,.14,.25],
      [k*.36,.23,z,.087],[k*.34,.55,z+.04,.15],[k*.31,.84,z-.06,.13],
      [k*.26,1.18,z*.45,.208],[k*.17,1.53,0,.19]]);
    cast(copper,[[k*.46,2.27,0,.17],[k*.58,2.21,-.07,.19],
      [k*.73,2.04,-.18,.155],[k*.86,1.99,-.28,.11],
      [k*.86,2.17,-.39,.128],[k*.76,2.43,-.42,.079],[k*.73,2.54,-.4,.103],
      [k*.72,2.62,-.38,.06]]);
  }
  cast(copper,[[0,1.35,0,.34,.23],[-.03,1.72,0,.299,.2],[0,2,-.04,.41,.24],
    [0,2.2,-.04,.51,.278],[0,2.35,-.02,.48,.19],[0,2.46,-.09,.18,.15],
    [-.04,2.6,-.16,.14]],10);
  cast(shadow,[[.05,1.04,.07,.43,.31],[0,1.35,0,.44,.31],
    [-.03,1.62,0,.336,.244],[-.03,1.68,0,.318,.222]],11);
  cast(copper,[[-.11,2.48,-.26,.1],[-.08,2.65,-.23,.196,.21],
    [-.06,2.82,-.21,.2,.225],[-.06,2.96,-.2,.12]]);
  cast(shadow,[[-.11,2.41,-.36,.06],[-.09,2.55,-.32,.16,.14],
    [-.08,2.66,-.34,.174,.095]]);
  cast(shadow,[[-.05,2.79,-.19,.22,.24],[-.05,2.94,-.19,.225,.23],
    [-.05,3.03,-.18,.113]]);
  cast(copper,[[-.145,2.67,-.47,.048],[-.12,2.8,-.401,.035]],5);
  // The live hind lies behind the neck, legs gathered in the hands.
  cast(hind,[[-1.09,2.75,.15,.105],[-.91,2.73,.16,.27,.33],
    [-.61,2.74,.19,.286,.325],[0,2.73,.24,.212,.26],
    [.59,2.75,.17,.27,.346],[.84,2.8,.11,.206,.266],
    [1.03,3.02,.04,.154],[1.15,3.29,0,.113]],9);
  cast(hind,[[1,3.32,.01,.086],[1.19,3.35,0,.156,.18],
    [1.4,3.28,-.035,.104],[1.58,3.23,-.06,.071]]);
  cast(hind,[[-.92,2.85,.16,.08],[-1.24,2.63,.19,.035]],5);
  for(const k of [-1,1]) {
    for(const offset of [-.065,.065]) {
      const u=k*.73+offset;
      cast(hind,[[u,2.72,.11,.12],[u+k*.09,2.59,-.18,.078],
        [u,2.54,-.4,.052],[u-k*.17,2.21+offset,-.51,.038],
        [u-k*.18,2.14+offset,-.51,.055]],5);
    }
    cast(hind,[[1.13,3.43,k*.07,.04],[1.03,3.52,k*.195,.071],[.95,3.59,k*.29,.014]],5);
    const z=k*.18;
    cast(gilt,[[1.17,3.46,z*.4,.042],[1.08,3.67,z,.038],
      [.87,3.82,z*1.45,.028],[.77,4.03,z*1.8,.009]],5);
    cast(gilt,[[1.09,3.65,z,.03],[1.29,3.88,z*1.4,.009]],5);
    cast(gilt,[[.88,3.81,z*1.45,.025],[.59,3.91,z*1.65,.008]],5);
  }
  // The folds of the lion skin, its muzzle and paws, and the fingers
  // enclosing the shanks are only needed for the near view.
  register(world([0,2.2,0]),2.5,()=>{
    surface(0);
    const high=0x668b79,dark=0x29483f;
    function boss(x,h,z,w,r,d,col) {
      cast(col,[[x,h-r,z,.25*w,.25*d],[x,h,z,w,d],[x,h+r,z,.32*w,.32*d]],6);
    }
    for(const k of [-1,1]) {
      boss(k*.211,2.199,-.27,.219,.136,.071,copper);
      boss(k*.52,2.26,-.15,.145,.148,.097,high);
      boss(-.11+k*.084,2.728,-.418-k*.022,.042,.023,.021,dark);
      cast(high,[[-.12,2.77,-.438,.023],[-.11+k*.079,2.79,-.426-k*.021,.029],
        [-.09+k*.151,2.77,-.374-k*.028,.018]],5);
      boss(-.064+k*.191,2.691,-.222,.034,.071,.045,copper);
      for(let i=0;i<4;i++) {
        const u=.684+.037*i;
        cast(high,[[k*u,2.53,-.46,.022],[k*u,2.6,-.457,.023],
          [k*u,2.633,-.389,.017]],5);
      }
      boss(1.24,3.374,k*.145-.01,.032,.028,.022,dark);
      boss(1.565,3.25,-.06+k*.059,.026,.015,.011,dark);
      cast(high,[[1.097,3.47,k*.119,.019],[.968,3.574,k*.267,.01]],5);
      // Split hooves.
      for(const j of [-1,1]) {
        const x=k*.56+j*.065;
        cast(dark,[[x,2.19+j*.065,-.51,.043],[x-k*.023,2.105+j*.065,-.52,.05]],5);
      }
      cast(high,[[k*.29,1.52,-.206,.057],[k*.32,1.31,-.241,.069],
        [k*.372,1.055,-.162,.038],[k*.4,.958,-.13,.067]],6);
      boss(k*.055,1.399,-.357,.04,.046,.03,dark);
      boss(k*.077,1.323,-.379,.083,.065,.057,high);
    }
    boss(0,1.378,-.297,.159,.156,.097,copper);
    boss(0,1.347,-.423,.045,.032,.023,dark);
    for(let i=-3;i<=3;i++) {
      const a=i*.396,x=Math.sin(a),z=-Math.cos(a);
      boss(-.054+.198*x,2.883+.019*(i%2),-.194+.224*z,.067,.084,.066,shadow);
      cast(shadow,[[-.102+.146*x,2.658,-.321+.099*z,.045],
        [-.103+.126*x,2.54,-.315+.145*z,.046],
        [-.109+.089*x,2.386+.034*Math.abs(i),-.356+.072*z,.013]],5);
      cast(0x456458,[[.321*x-.023,1.592,.25*z,.034],
        [.434*x,1.355,.292*z,.049],[.421*x+.044,1.035+.045*Math.cos(i*3),.072+.3*z,.032]],5);
    }
  });
}

function islandColumn() {
  const stone=0xe3d4b9,edge=0xc6b698;
  // Attic base, slight entasis and a broad Doric echinus.
  const profile=[[2.10,.78],[2.22,.84],[2.32,.76],[2.41,.69],[2.49,.74],
    [2.57,.676],[5.7,.646],[11.98,.527],[12.04,.572],[12.11,.54],
    [12.23,.55],[12.36,.696],[12.44,.74]];
  // Shallow twenty-channel fluting follows the entasis. The thin fillets
  // at each arris keep the outer edge continuous against the sky.
  const shaft=(y,r)=>Array.from({length:80},(_,j)=>{
    const a=j*TAU/80,d=r*(j%4===2?.954:j%2?.972:1);
    return [d*Math.cos(a),y,491+d*Math.sin(a)];
  });
  for(let i=1;i<profile.length;i++) {
    const [a,r]=profile[i-1],[b,t]=profile[i];
    if(i===6||i===7) {
      const lo=shaft(a,r),hi=shaft(b,t);
      for(let j=0;j<80;j++) {
        const k=(j+1)%80;
        quad(lo[j],lo[k],hi[k],hi[j],j%4===1||j%4===2?0xd8c8ab:stone);
      }
    } else ring(0,a,491,r,b-a,t,i===3||i===9?edge:stone,24,1,true);
  }
  register([0,7.46,491],5.6,()=>{
    surface(0);
    for(const [h,r] of [[2.27,.816],[2.52,.73],[12.018,.564],[12.145,.56],[12.2,.566],[12.405,.73]]) {
      ring(0,h,491,r,.024,r+.009,edge,28);
      ring(0,h+.024,491,r+.009,.019,r,stone,28);
    }
    for(let i=0;i<24;i++) {
      const a=i*TAU/24,x=.644*Math.cos(a),z=491+.644*Math.sin(a);
      ring(x,12.265,z,.014,.069,.055,stone,6);
      ring(x,12.334,z,.055,.042,.039,stone,6);
    }
    for(const k of [-1,1]) for(let i=-5;i<=5;i++) {
      box(i*.134,12.461,491+k*.775,.081,.077,.063,edge);
      box(k*.775,12.461,491+i*.134,.063,.077,.081,edge);
    }
    for(const k of [-1,1]) {
      box(k*.771,1.006,490.118,.032,.714,.025,0xc4b496);
      box(0,1.367+k*.357,490.118,1.574,.032,.025,0xc4b496);
    }
  });
  box(0,12.44,491,1.58,.19,1.58,stone);
  box(0,12.63,491,1.37,.13,1.37,edge);
  ring(0,12.76,491,.655,.12,.63,0x3d584f,16);
  heracles(12.88);
}

// The stone plinths sit on the lowest tread, leaving the west tablet clear.
// 122 is permanent glass, 123 removable metalwork, 124 festive glass or flame.
function islandLights(terrain) {
  const bronze=0x594635,brass=0xb99353;
  for(const x of [-1.53,1.53]) {
    const z=489.47;
    surface(0);
    box(x,.36,z,.43,.10,.43,0x91877b);
    box(x,.46,z,.32,.76,.32,0xb6a998);
    box(x,1.22,z,.42,.09,.42,0xd0bfa1);
    ring(x,1.31,z,.19,.14,.12,bronze,8);
    ring(x,1.45,z,.12,.06,.205,brass,8);
    surface(0,122);
    ring(x,1.51,z,.184,.48,.21,0xe9c692,8);
    surface(0);
    ring(x,1.99,z,.254,.15,.092,bronze,8);
    ring(x,2.14,z,.082,.085,.082,bronze,8);
    ring(x,2.225,z,.091,.12,.006,brass,8);
    register([x,1.8,z],.61,()=>{
      surface(0);
      for(let i=0;i<8;i++){
        const a=i*TAU/8;
        box(x+.192*Math.cos(a),1.50,z+.192*Math.sin(a),.022,.50,.022,bronze);
      }
      ring(x,1.93,z,.215,.018,.215,brass,8);
    });
  }
  for(const x of [-3.04,2.96]) for(const z of [489.12,492.74]) {
    const y=terrain(x,z);
    surface(0,123);
    ring(x,y-.18,z,.225,.32,.105,bronze,8);
    ring(x,y+.14,z,.079,1.94,.052,bronze,6);
    ring(x,y+2.08,z,.115,.19,.29,brass,8);
    ring(x,y+2.27,z,.29,.06,.29,bronze,8);
    surface(0,124);
    ring(x,y+2.33,z,.165,.46,.014,0xffb340,7);
  }
  // Low brass reflectors behind the projecting cornice. The rim screens
  // the wick from the walk while leaving the upper side open to the shaft.
  for(const x of [-.69,.69]) for(const z of [490.31,491.69]) {
    surface(0,123);
    ring(x,2.10,z,.091,.12,.151,bronze,8,1,false);
    ring(x,2.217,z,.153,.013,.153,brass,8);
    surface(0,124);
    ring(x,2.23,z,.045,.078,.01,0xffce89,6);
  }
  // Glass cups on the four pile caps and low stakes along the point.
  function cup(x,y,z) {
    surface(0,123);
    ring(x,y,z,.071,.23,.093,bronze,5,1,false);
    surface(0,124);
    ring(x,y+.23,z,.091,.17,.109,0xffce89,5);
  }
  for(const side of [-1,1]) for(const v of [-.8,.8])
    cup(islandPier.x+side*2.8,1.31,islandPier.z+v);
  for(const [x,z] of [[-12,490],[-9,490],[-6,490],[-4,489],[0,487.5],[2,488.6],
      [3.65,491],[2,493],[-1,493.8],[-4,493],[-7,492],[-10,492]])
    cup(x,terrain(x,z)-.04,z);
  surface(0);
}

function monument(terrain) {
  islandLights(terrain);
  const granite=0x887f74,light=0xb1a799,bronze=0x8d7346;
  const slab=(base,top,w,col)=>box(0,base,491,w,top-base,w,col);
  surface(16);
  slab(-.16,.36,3.52,0xaba08e);
  slab(.36,.48,2.96,0xbdb099);
  slab(.48,.60,2.46,0xd0c2aa);
  surface(0);
  slab(.60,.74,2.08,granite);
  slab(.74,.84,1.98,light);
  slab(.84,.91,1.84,granite);
  slab(.91,1.84,1.75,0x736f68);
  slab(1.84,1.91,1.87,light);
  slab(1.91,2.02,2.02,granite);
  slab(2.02,2.10,1.84,light);
  // The walker approaches from negative X. Read from left to right
  // towards increasing Z, leaving the lake front to the family arms.
  const tablet=(z,h,w,r,d,col)=>box(-.874-d/2,h,491+z,d,r,w,col);
  tablet(0,1.012,1.52,.722,.022,0xb7a991);
  tablet(0,1.046,1.454,.654,.032,0x554f49);
  for(const k of [-1,1]) {
    tablet(.698*k,1.078,.012,.59,.04,bronze);
    tablet(0,1.373+k*.295,1.406,.012,.04,bronze);
  }
  // Dark lip below the gold leaf in the incised Roman capitals.
  for(const [word,base] of [['HERCVLI',1.412],['INVICTO',1.155]]) {
    inscription(word,(u,v)=>[-.918,base+v*.019-.008,491+u*.019+.006],0x312d28);
    inscription(word,(u,v)=>[-.927,base+v*.019,491+u*.019],0xe6c887);
  }
  islandColumn();
  // Only upload the chased bronze arms and fixing studs at close range.
  register([0,1.38,490.12],.8,()=>{
    surface(0);
    carveBasRelief((u,v,d)=>[u*.00059,1.38+v*.00059,490.125-d*.001],bronze);
    for(const x of [-.67,.67]) for(const y of [1.06,1.68])
      box(x,y,490.114,.055,.055,.03,bronze,0);
  });

  // Small outcrops at the broken tips. Darker water-worn shingle
  // below the turf, with low sedge confined to the sheltered pockets.
  const rnd=randomStream(188519);
  for(const [x,z] of [[-14.3,488.5],[-7.7,489.12],[-4.66,487.94],
      [.42,486.68],[2.61,487.82],[4.87,488.72],[3.88,490.24],
      [6.14,492.2],[4.52,492.1],[3.37,493.46],[-2.16,495.05],
      [-4.76,493.65],[-7.4,492.96],[-11.88,494.46]]) {
    for(let j=0;j<6;j++) {
      const u=x+1.04*rnd()-.52,v=z+.64*rnd()-.32,r=j?.054+.14*rnd():.29;
      const h=terrain(u,v);
      ring(u,h-r*.44,v,r,r*.87,r*.46,tint(h<.04?0x676358:0x9b917c,.81+.33*rnd()),5,.68);
    }
    if(z<492.9 || x>3) continue;
    for(let j=0;j<9;j++) {
      const u=x+rnd()-.5,v=z+.59*rnd()-.4,h=terrain(u,v);
      if(h<-.06 || h>.17) continue;
      const a=TAU*rnd(),dx=.16*Math.cos(a),dz=.16*Math.sin(a);
      sedgeWind(3,h);
      tri([u-dz*.24,h-.06,v+dx*.24],[u+dz*.24,h-.06,v-dx*.24],
        [u+dx,h+.16+.24*rnd(),v+dz],tint(0x78804a,.79+.37*rnd()));
    }
    surface(0);
  }
}
export function buildIsland(terrain) {
  monument(terrain);
  const rnd=randomStream(1894);
  woodFloor(terrain);
  stage(rnd);
  bench(terrain);
  undergrowth(terrain,rnd);
}
