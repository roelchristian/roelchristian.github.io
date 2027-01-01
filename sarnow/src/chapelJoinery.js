// The former chapel's seating, vesting press and lavabo, re-set on
// the E2 survey. Here b measures west from the cross passage.
import {box,ring,quad,surface} from './mesh.js';
import {gold,bronze,green,ivory,ebony,walnut} from './fittings.js';
import {palaceFloor as Y} from './palaceThresholds.js';
import {chapelFittings as plan} from './e2Plan.js';

const wine=0x792e30, inset=0x663e2a, sides=[-1,1];
const use=id=>surface(id,3);
const b=(x,y,z,w,h,d,c)=>box(x,Y+y,z-11,w,h,d,c);
const turn=(x,y,z,r,h,s,c,n=8,cap=true)=>ring(x,Y+y,z-11,r,h,s,c,n,1,cap);
function veneer(x,y,z,w,h,c) {
  const l=x-w/2,r=x+w/2,a=Y+y,t=a+h,v=z-11;
  quad([l,a,v],[r,a,v],[r,t,v],[l,t,v],c);
}

function seating(fine) {
  for(const x of plan.pewX)for(const z of plan.pewB){
    use(61);
    if(!fine){
      b(x,.42,z,2.22,.061,.401,walnut);
      b(x,.41,z+.2,2.22,.52,.072,ebony);
      b(x,.91,z+.2,2.25,.066,.13,walnut);
      for(const k of sides) {
        b(x+k*1.066,0,z-.17,.089,.116,.91,ebony);
        b(x+k*1.066,.116,z,.089,.538,.41,walnut);
      }
      use(160);
      b(x,.089,z-.55,2.12,.082,.157,wine);
      continue;
    }
    for(const k of sides){
      const u=x+k*1.066;
      b(u,.637,z,.113,.068,.47,ebony);
      b(u,.689,z+.178,.095,.262,.119,walnut);
      // Recessed fields on both sides of the inherited pew backs.
      for(const face of sides){
        veneer(x+k*.52,.49,z+.2+face*.039,.97,.359,walnut);
        veneer(x+k*.52,.534,z+.2+face*.043,.853,.271,inset);
      }
    }
    b(x,.06,z-.55,2.12,.04,.16,walnut);
    for(let j=-1;j<=1;j++) b(x+j*.67,.976,z+.191,.14,.033,.091,j?green:wine);
  }
  for(const x of plan.desks){
    use(61);
    if(!fine) {
      b(x,0,35.445,.75,.092,.69,ebony);
      b(x,.092,35.24,.665,.719,.111,walnut);
      b(x,.811,35.26,.79,.057,.31,ebony);
      use(160);
      b(x,.092,35.65,.75,.086,.28,wine);
      b(x,.868,35.26,.73,.053,.273,wine);
    } else {
      for(const k of sides)b(x+k*.317,.09,35.27,.067,.721,.22,ebony);
      veneer(x,.225,35.301,.513,.514,inset);
      veneer(x,.284,35.306,.023,.359,gold);
      veneer(x,.52,35.309,.208,.024,gold);
      b(x,.921,35.25,.153,.038,.2,green);
      b(x,.928,35.349,.146,.024,.005,ivory);
      b(x,.959,35.311,.014,.003,.136,wine);
    }
  }
}

function communionRail(fine){
  for(const [left,right] of plan.rails){
    const x=(left+right)/2,w=right-left,z=33.85;
    use(61);
    if(!fine){
      b(x,.109,z,w,.094,.139,walnut);
      b(x,.797,z,w,.09,.19,walnut);
      b(x,.884,z,w,.02,.176,ivory);
      for(const u of [left,right])b(u,0,z,.157,.932,.169,ebony);
      for(let j=-5;j<=5;j++) b(x+j*.21,.203,z,.045,.594,.045,walnut);
    }else{
      for(const u of [left,right]) {
        b(u,.92,z,.182,.052,.182,walnut);
        turn(u,.972,z,.068,.101,.023,bronze);
      }
      // Turned sleeves over square cores. Keep the aisle clear with
      // the two narrow brass gate leaves folded back on the rail.
      for(let j=-5;j<=5;j++){
        const u=x+j*.21;
        turn(u,.203,z,.065,.177,.034,walnut,6,false);
        turn(u,.38,z,.034,.176,.063,walnut,6,false);
        turn(u,.556,z,.063,.043,.063,bronze,6,false);
        turn(u,.599,z,.063,.198,.034,walnut,6,false);
      }
      const gate=x<94.705?right-.38:left+.38;
      use(18);
      for(const y of [.182,.745])b(gate,y,z-.106,.76,.035,.027,bronze);
      for(let i=-3;i<=3;i++)b(gate+i*.12,.217,z-.106,.022,.528,.024,gold);
    }
  }
}

function sacristy(fine) {
  // The vestment drawers and four-door press now face the sanctuary.
  use(61);
  if(!fine) {
    b(96.1,0,20.59,2.71,2.36,.55,ebony);
    b(96.1,2.36,20.62,2.8,.1,.66,walnut);
    b(93.1,0,20.57,3,.823,.68,walnut);
    b(93.1,.823,20.62,3.1,.064,.8,ivory);
    for(let i=0;i<4;i++){
      b(95.11+i*.66,.105,20.892,.625,2.107,.067,walnut);
      b(93.1,.067+i*.186,20.94,2.87,.165,.074,ebony);
    }
    use(67);
    turn(91.15,0,29.52,.141,.719,.113,0xc0ad91);
    turn(91.15,.719,29.52,.113,.15,.251,ivory);
    turn(91.15,.869,29.52,.192,.008,.192,0x859ea1);
    use(18);
    b(91.15,1.19,29.797,.156,.316,.133,bronze);
    turn(91.15,1.116,29.705,.134,.467,.101,bronze);
    b(91.15,1.131,29.571,.055,.047,.182,gold);
    use(160);
    b(92.31,.887,20.64,.76,.128,.546,ivory);
    b(93.41,.887,20.743,.547,.067,.548,wine);
    // The press faces the sacristy landing. Its panels and brasswork
    // carry the silhouette even without the nearby hardware pass.
    use(61);
    for(let i=0;i<4;i++){
      const x=95.11+i*.66;
      for(const [h,H] of [[.208,.665],[.976,1.121]])b(x,h,20.94,.507,H,.042,inset);
      b(x+(i%2?-.237:.237),1.037,20.966,.051,.106,.044,gold);
      for(const k of sides)b(93.1+k*.76,.14+i*.186,20.995,.161,.04,.057,bronze);
      veneer(92.31,.899+i*.032,20.917,.76,.006,0xccb798);
    }
    // Folded chasuble, orphrey and the two ends of its stole.
    use(160);
    b(93.41,.954,20.743,.069,.005,.548,gold);
    b(93.41,.96,20.789,.547,.005,.056,gold);
    for(const x of [93.84,93.96]){
      b(x,.887,20.77,.091,.014,.516,green);
      b(x,.451,21.03,.091,.45,.015,green);
      veneer(x,.467,21.042,.091,.038,gold);
    }
    // A small ivory crucifix between two shaded wall lights above the
    // vesting chest. Keep the worktop free for the laid-out vestments.
    use(61);
    b(93.48,1.31,20.218,.091,1.17,.084,ebony);
    b(93.48,2.112,20.218,.724,.079,.084,ebony);
    use(67);
    turn(93.48,1.54,20.3,.027,.34,.051,ivory,5);
    turn(93.48,1.88,20.3,.052,.226,.092,ivory,6);
    turn(93.46,2.106,20.31,.071,.113,.055,ivory,6);
    for(const k of sides){
      b(93.48+k*.158,2.089,20.301,.302,.048,.045,ivory);
      const x=93.48+k*.884;
      use(69);
      b(x,1.53,20.178,.106,.35,.06,bronze);
      b(x,1.62,20.353,.049,.043,.348,gold);
      turn(x,1.64,20.5,.055,.115,.127,gold,7);
      use(100);
      turn(x,1.755,20.5,.123,.207,.077,ivory,7);
    }
  }else{
    use(18);
    turn(91.15,1.583,29.705,.117,.061,.034,gold);
    b(91.15,1.103,29.496,.041,.047,.041,bronze);
    for(const k of sides)b(91.67+k*.172,1.14,29.79,.026,.029,.146,bronze);
    b(91.67,1.14,29.72,.37,.029,.029,bronze);
    b(91.67,.68,29.71,.28,.488,.035,ivory);
    veneer(91.67,.704,29.688,.28,.021,wine);
  }
}

function credence(fine) {
  const x=98.46,z=33.07;
  if(!fine){
    use(61);
    b(x,.776,z,.54,.087,1.12,walnut);
    b(x,.863,z,.548,.031,1.13,ivory);
    for(const k of sides)b(x,0,z+k*.429,.42,.776,.085,ebony);
    use(18);
    turn(x,.894,z,.176,.032,.193,bronze,10);
    for(const k of sides) turn(x,.926,z+k*.081,.053,.157,.028,k<0?wine:0x9db6b9);
  }else{
    use(18);
    for(const k of sides){
      const u=z+k*.081;
      turn(x,1.083,u,.026,.044,.041,gold);
      turn(x,1.127,u,.042,.034,.009,bronze);
      b(x,1.04,u+k*.058,.019,.016,.085,gold);
      b(x,.99,u+k*.091,.019,.059,.016,gold);
      b(x,.984,u+k*.067,.019,.016,.061,gold);
    }
    b(x,.894,z+.353,.354,.054,.222,ivory);
    turn(x,.894,z-.328,.081,.095,.029,gold);
    turn(x,.989,z-.328,.021,.057,.024,bronze);
  }
}

export function buildChapelJoinery(fine=false) {
  seating(fine);
  communionRail(fine);
  sacristy(fine);
  credence(fine);
  surface(0);
}
