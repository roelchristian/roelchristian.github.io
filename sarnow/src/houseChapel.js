// The south pavilion chapel. Use the same local westings as the joinery.
// Keep the windows, side doors and the full width of the loggia walk clear.
import {box,quad,tri,ring,surface,TAU} from './mesh.js';
import {palaceFloor as Y} from './palaceThresholds.js';
import {buildChapelJoinery} from './chapelJoinery.js';
import {buildHouseAltar} from './familyChapel.js';

const axis=94.705,cream=0xf3e4c8,rose=0xba9370,gilt=0xc9a259,oak=0x65402a,
  deep=0x422e25,ash=0x46484b,red=0x742932,sky=0x688291;
const use=id=>surface(id,3);
const p=(x,y,b)=>[x,Y+y,b-11];
const block=(x,y,b,w,h,d,c)=>box(...p(x,y,b),w,h,d,c);
function field(x,y,b,w,d,c) {
  const a=x-w/2,l=b-d/2;
  quad(p(a,y,l),p(a+w,y,l),p(a+w,y,l+d),p(a,y,l+d),c);
}
function pavement(){
  use(14);
  field(axis,.008,42.045,8.31,14.81,0xdcccb1);
  field(axis,.008,32.25,8.31,4.22,0xb7ac9c);
  // Narrow dark stone border and a polychrome runner through the open gates.
  use(64);
  for(const k of [-1,1]){
    field(axis+3.78*k,.012,42.05,.115,14.23,ash);
    field(axis,.012,42.05+7.05*k,7.45,.115,ash);
  }
  use(160);
  field(axis,.018,42.95,1.19,11.05,red);
  for(const k of [-1,1]){
    field(axis+k*.526,.021,42.95,.037,11.05,gilt);
    field(axis+k*.47,.021,42.95,.019,11.05,rose);
  }
}
function walls(){
  use(61);
  for(const [l,r] of [[30.14,31.1],[32.9,34.36],[34.64,44.1],[45.9,49.45]])
    dado(98.86,l,r,-1);
  dado(90.55,30.14,49.45,1);
  for(const [x,b,w] of [[axis,49.45,8.31],[93.875,34.64,6.65],[axis,30.14,8.31]]){
    const sign=b===49.45?-1:1;
    block(x,0,b+sign*.042,w,.87,.084,oak);
    block(x,.87,b+sign*.068,w,.074,.136,deep);
  }
  // Bolection mouldings stop below the sills.
  function dado(x,l,r,k){
    const n=Math.ceil((r-l)/1.34),step=(r-l)/n;
    block(x+k*.031,0,(l+r)/2,.062,.88,r-l,deep);
    block(x+k*.067,.88,(l+r)/2,.134,.066,r-l,oak);
    for(let i=0;i<n;i++){
      const b=l+step*(i+.5),a=b-step*.428,t=b+step*.428;
      const q=(y,z)=>p(x+k*.065,y,z);
      quad(q(.14,a),q(.14,t),q(.775,t),q(.775,a),oak);
    }
  }
  // Door surrounds stay outside the measured clear openings.
  for(const [x,b,w,side] of [[97.85,34.5,1.3,false],[99,45,1.8,true],[99,32,1.8,true],[103,41,1.8,true]]){
    const piece=(u,y,l,h,c)=>block(x+(side?0:u),y,b+(side?u:0),side?.39:l,h,side?l:.39,c);
    for(const k of [-1,1])piece(k*(w/2+.082),0,.164,3.55,oak);
    piece(0,3.55,w+.33,.19,deep);
    piece(0,3.74,w+.47,.066,rose);
  }
  // Marble tablets on the blind side of the nave. No invented names or dates.
  for(const b of [39.92,42.39,47.55]){
    use(64);
    block(98.81,1.39,b,.11,1.46,1.08,ash);
    block(98.743,1.5,b,.03,1.27,.88,0xdfd1b6);
    block(98.775,1.32,b,.17,.1,1.22,cream);
    block(98.775,2.85,b,.17,.078,1.19,cream);
    use(69);
    block(98.72,1.87,b,.022,.68,.064,deep);
    block(98.719,2.31,b,.023,.059,.43,deep);
  }
}
function ceiling(fine,max){
  const b=41.5;
  if(!fine){
    use(0);
    for(const k of [-1,1]){
      block(axis+k*4.054,4.81,42.045,.202,.126,14.81,cream);
      block(axis,4.81,42.045+k*7.299,7.9,.126,.212,cream);
    }
    // Oval painted field, with the dove in a glory above the central aisle.
    for(const [r,y,c] of [[1.65,4.932,rose],[1.54,4.927,cream],[1.48,4.922,sky]]){
      for(let i=0;i<32;i++){
        const at=j=>p(axis+r*Math.cos(j*TAU/32),y,b+1.22*r*Math.sin(j*TAU/32));
        tri(p(axis,y,b),at(i),at(i+1),c);
      }
    }
    for(const k of [-1,1]){
      const q=(u,v)=>p(axis+k*u,4.906,b+v);
      tri(q(0,-.61),q(.19,.19),q(0,.43),cream);
      tri(q(0,.18),q(.26,.66),q(0,.6),cream);
      quad(q(.06,-.2),q(.9,-.52),q(.54,.1),q(.09,.19),cream);
    }
  }else{
    use(69);
    const n=max?48:32;
    for(let i=0;i<n;i++){
      const at=(j,r)=>p(axis+r*Math.cos(j*TAU/n),4.915,b+1.22*r*Math.sin(j*TAU/n));
      tri(at(i-.28,.38),at(i,i%2?1.18:1.42),at(i+.28,.38),gilt);
    }
    for(const k of [-1,1]){
      field(axis+k*3.62,4.937,42.045,.048,13.8,gilt);
      field(axis,4.937,42.045+k*6.9,7.29,.048,gilt);
    }
  }
}
// Brass stem, curved arms and candle sockets. Extra pendants are confined
// to the roomCraft pass, as are the fine turnings on the rails and altar.
function lustre(b,fine){
  const y=3.46;
  use(69);
  if(!fine){
    ring(...p(axis,y,b),.026,4.95-y,.026,oak,6,1,false);
    ring(...p(axis,y-.25,b),.042,.18,.177,gilt,8);
    ring(...p(axis,y-.07,b),.177,.25,.051,gilt,8);
    ring(...p(axis,4.78,b),.052,.15,.23,gilt,8);
  }
  for(let i=0;i<8;i++){
    const a=i*TAU/8,q=(r,h)=>p(axis+r*Math.cos(a),y+h,b+r*Math.sin(a));
    if(!fine){
      use(69);
      quad(q(.08,.1),q(.4,-.088),q(.4,-.04),q(.08,.15),gilt);
      quad(q(.4,-.088),q(.6,.09),q(.6,.15),q(.4,-.04),gilt);
      ring(...q(.6,.08),.035,.074,.084,gilt,6);
      use(100);
      ring(...q(.6,.154),.028,.21,.025,cream,5);
    }else{
      use(69);
      ring(...q(.4,-.21),.001,.085,.046,gilt,5);
      ring(...q(.4,-.125),.046,.072,.012,rose,5);
      for(let j=0;j<5;j++){
        const t=j/5;
        ring(...q(.56*(1-t),.17+.56*t*t),.022,.042,.026,gilt,5);
      }
    }
  }
}
export function buildHouseChapel(fine=false,max=false){
  if(!fine){pavement();walls();}
  ceiling(fine,max);
  for(const b of [39,44])lustre(b,fine);
  buildHouseAltar(fine);
  buildChapelJoinery(fine);
  surface(0);
}
