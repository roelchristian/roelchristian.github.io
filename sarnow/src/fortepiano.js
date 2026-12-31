// A Viennese six-and-a-half octave domestic grand. Local +z is the
// player's side, -x the straight bass spine. All dimensions in metres.
import {quad,surface,tint,TAU} from './mesh.js';
import {turning} from './stairCraft.js';
import {makerMark} from './musicLabels.js';

const nut=0x884929, burl=0x9d5733, dark=0x4f261b, ebony=0x211917;
const gilt=0xc69952, brass=0x986a34, maple=0xe2b879, spruce=0xc99155;
const both=[-1,1], wood=()=>surface(61,3), plain=()=>surface(0,3);

// The bent side traces the change in speaking length. Use the same
// stations for the soundboard, bridge, bookmatched rim and raised top.
const stations=[
  [-.68,-1.12],[-.37,-1.12],[-.306,-1.105],[-.25,-1.066],
  [-.20,-.995],[-.153,-.886],[-.105,-.735],[-.062,-.58],
  [-.006,-.421],[.064,-.285],[.148,-.178],[.239,-.103],
  [.342,-.047],[.449,.003],[.53,.056],[.593,.118],
  [.641,.198],[.669,.281],[.68,.371],[.68,.565]
];
function casework({p,B}) {
  const lid=(x,z,h)=>p(-.68+(x+.68)*.94,z,.911+(x+.68)*.341+h);
  wood();
  for(let i=1;i<stations.length;i++) {
    const [a,b]=stations[i-1], [c,d]=stations[i];
    if(b!==d) {
      quad(p(-.68,b,.606),p(a,b,.606),p(c,d,.606),p(-.68,d,.606),dark);
      quad(p(-.68,b,.736),p(a,b,.736),p(c,d,.736),p(-.68,d,.736),spruce);
      for(const h of [0,.026])
        quad(lid(-.68,b,h),lid(a,b,h),lid(c,d,h),lid(-.68,d,h),h?nut:burl);
    }
    // Rolled lower moulding, fine holly stringing and dark top edge.
    const rim=(x,z,h,r)=>p(x-(x+.68)*r*.6,z+r*(.565-z),h);
    let low=.606;
    for(const [high,col] of [[.625,dark],[.644,nut],[.648,maple],
        [.865,i%4===1?0x904d2c:nut],[.869,maple],[.889,nut],[.904,dark]]) {
      quad(p(a,b,low),p(c,d,low),p(c,d,high),p(a,b,high),col);
      low=high;
    }
    const v=(x,z,h)=>rim(x,z,h,.029);
    quad(v(a,b,.736),v(c,d,.736),v(c,d,.904),v(a,b,.904),dark);
    quad(v(a,b,.904),v(c,d,.904),p(c,d,.904),p(a,b,.904),nut);
    quad(lid(a,b,0),lid(c,d,0),lid(c,d,.026),lid(a,b,.026),dark);
    quad(lid(a,b,.009),lid(c,d,.009),lid(c,d,.013),lid(a,b,.013),maple);
  }
  quad(lid(-.68,.565,0),lid(.68,.565,0),lid(.68,.565,.026),lid(-.68,.565,.026),dark);
  quad(lid(-.68,-1.12,0),lid(-.68,.565,0),lid(-.68,.565,.026),lid(-.68,-1.12,.026),dark);
  B(-.662,-.2775,.606,.036,1.685,.298,nut);
  B(0,.568,.606,1.288,.014,.127,dark);
  for(const k of both) {
    B(k*.662,.749,.607,.036,.368,.297,nut);
    B(k*.661,1.024,.607,.038,.182,.177,nut);
    B(k*.661,1.024,.784,.038,.182,.008,dark);
    B(k*.662,.749,.904,.036,.368,.009,dark);
    B(k*.667,.834,.644,.027,.538,.004,maple);
    B(k*.667,.749,.865,.027,.368,.004,maple);
  }
  plain();
  for(const z of [-.95,-.27,.4]) {
    B(-.674,z,.874,.014,.086,.055,brass);
    B(-.67,z,.904,.019,.1,.013,gilt);
  }
  // Lid prop seated in a brass socket on the treble rim.
  B(.657,.396,.897,.042,.054,.018,brass);
  const strut=(k,z,t)=>p(.658-.233*t+k*.012,.396+z*.011,.91+.4*t);
  for(const k of both) {
    quad(strut(k,-1,0),strut(k,1,0),strut(k,1,1),strut(k,-1,1),dark);
    quad(strut(-1,k,0),strut(1,k,0),strut(1,k,1),strut(-1,k,1),nut);
  }
}

function strings({p,B}) {
  wood();
  B(0,.723,.706,1.29,.354,.086,0x995b32);
  B(0,.574,.792,1.282,.019,.022,dark);
  B(0,.68,.792,1.28,.025,.007,0x862d20);
  // The segmented bridge follows the rim, with a separate pin rail.
  for(let i=1;i<stations.length-1;i++) {
    const [a,b]=stations[i-1], [c,d]=stations[i];
    for(const dz of [.078,.137]) {
      const r=(x,z,h)=>p(x,z+dz,h);
      quad(r(a,b,.736),r(c,d,.736),r(c,d,.81),r(a,b,.81),0x865132);
      quad(r(a,b,.81),r(c,d,.81),r(c,d+.019,.81),r(a,b+.019,.81),maple);
    }
  }
  plain();
  // Single-wound bass, paired middle courses and triple treble. Thin
  // ribbons keep the wire count independent of cylinder tessellation.
  let j=1;
  for(let i=0;i<78;i++) {
    const x=(i-38.5)*.0153;
    while(stations[j][0]<x) j++;
    const [a,b]=stations[j-1], [c,d]=stations[j];
    const z=b+(d-b)*(x-a)/(c-a)+.081, n=i<9?1:i<27?2:3;
    for(let k=0;k<n;k++) {
      const u=x+(k-(n-1)/2)*.0042,v=.709+k*.023+(i%2)*.011;
      const w=n===1?.00165:.00092;
      quad(p(u-w,z,.811),p(u+w,z,.811),p(u+w,v,.811),p(u-w,v,.811),
        i<16?0xdca261:k===1?0xe0d2af:0xb9ad92);
      // Staggered wrest pins, catching the light on the square heads.
      quad(p(u-.003,v,.79),p(u+.003,v,.79),p(u+.003,v,.825),p(u-.003,v,.825),0x584c3f);
      quad(p(u-.003,v-.003,.825),p(u+.003,v-.003,.825),p(u+.003,v+.003,.825),p(u-.003,v+.003,.825),0xab9b7f);
    }
  }
  for(let i=0;i<60;i++) {
    const x=(i-38.5)*.0153;
    quad(p(x-.006,.466,.842),p(x+.006,.466,.842),p(x+.006,.551,.842),p(x-.006,.551,.842),dark);
    quad(p(x-.006,.466,.812),p(x+.006,.466,.812),p(x+.006,.466,.842),p(x-.006,.466,.842),0x50382b);
  }
  B(-.131,.51,.814,.922,.079,.024,0x58372a);
}

function keyboard({p,B}) {
  wood();
  B(0,.835,.606,1.288,.54,.082,nut);
  B(0,1.103,.605,1.32,.026,.029,dark);
  B(0,1.109,.644,1.32,.019,.004,maple);
  B(0,.913,.688,1.288,.057,.219,nut);
  B(0,.92,.907,1.302,.065,.013,dark);
  for(const k of both) {
    B(k*.595,1.026,.688,.097,.176,.077,dark);
    B(k*.595,1.024,.765,.092,.174,.012,burl);
    B(k*.595,1.024,.777,.07,.004,.002,maple);
  }
  plain();
  B(0,1.02,.688,1.094,.184,.039,ebony);
  B(0,.948,.749,1.1,.013,.008,0x9c3428);
  B(0,.944,.808,.276,.006,.06,gilt);
  B(0,.948,.81,.268,.004,.056,0x45241a);
  for(const k of both) {
    B(k*.389,.942,.838,.482,.003,.002,maple);
    const x=k*.155;
    quad(p(x-.012,.945,.839),p(x,.945,.846),p(x+.012,.945,.839),p(x,.945,.832),gilt);
  }
  // CC to f''''. Separate ivory heads and fronts with a rolled lip.
  const pitch=.0237;
  for(let i=0;i<46;i++) {
    const x=(i-22.5)*pitch, a=x-.01128,b=x+.01128;
    const ivory=tint(0xffefcf,.95+.046*Math.sin(i*7.82)**2);
    quad(p(a,.946,.751),p(b,.946,.751),p(b,1.11,.751),p(a,1.11,.751),ivory);
    quad(p(a,1.11,.751),p(b,1.11,.751),p(b,1.113,.748),p(a,1.113,.748),0xfff7df);
    quad(p(a,1.113,.748),p(b,1.113,.748),p(b,1.113,.727),p(a,1.113,.727),tint(ivory,.88));
    if(i===45 || i%7===2 || i%7===6) continue;
    const u=x+pitch/2+[ -.002,.002,0,-.002,0,.002,0 ][i%7];
    const q=(k,t)=>p(u+k*(.006-t*.0009),1.045-t*.006,.751+t*.013);
    for(const k of both) quad(q(k,0),q(k,1),p(u+k*.0051,.946,.764),p(u+k*.006,.946,.751),ebony);
    quad(q(-1,0),q(1,0),q(1,1),q(-1,1),0x45332a);
    quad(q(-1,1),q(1,1),p(u+.0051,.946,.764),p(u-.0051,.946,.764),0x201d1b);
  }
}

// Pierced music desk, tilted back from the ledge. Bentwood rings
// and the pedal lyre are made from short strips in the same plane.
function fittings({B,p}) {
  function band(at,steps,col) {
    for(let i=0;i<steps;i++) {
      const a=i/steps,b=(i+1)/steps;
      quad(at(a,-1),at(b,-1),at(b,1),at(a,1),col);
    }
  }
  wood();
  B(0,.82,.856,1.295,.063,.044,dark);
  B(0,.816,.9,.688,.117,.019,burl);
  B(0,.869,.919,.685,.012,.013,brass);
  B(0,.731,1.168,.654,.027,.024,nut);
  B(0,.733,1.192,.666,.032,.007,dark);
  const desk=(x,t)=>p(x,.8-.069*t,.916+.263*t);
  for(let i=-3;i<=3;i++) {
    const x=i*.089;
    band((t,k)=>desk(x+(.046+k*.005)*Math.sin(TAU*t),.5+(.498+k*.016)*Math.cos(TAU*t)),20,dark);
  }
  for(const k of both) {
    for(const x of [.315,.011]) {
      const s=(i,j,t)=>p(k*x+.008*i,.8-.069*t+.011*j,.916+.263*t);
      for(const f of both) {
        quad(s(-1,f,0),s(1,f,0),s(1,f,1),s(-1,f,1),nut);
        quad(s(f,-1,0),s(f,1,0),s(f,1,1),s(f,-1,1),dark);
      }
    }
    B(.304*k,.834,.888,.039,.031,.014,brass);
  }

  // Faceted tapering legs, gilded collars and brass roller castors.
  for(const [x,z] of [[-.58,.936],[.58,.936],[-.434,-.937]]) {
    B(x,z,.565,.145,.148,.041,dark);
    turning(p,x,z,0,[[.002,.014],[.011,.023,brass],[.035,.023,gilt],
      [.041,.017,brass],[.056,.018,dark],[.056,.032,gilt],[.094,.031,brass],
      [.101,.034,gilt],[.11,.029,dark],[.385,.048,nut],
      [.406,.053,burl],[.416,.049,dark],[.422,.052,gilt],
      [.438,.046,dark],[.476,.064,nut],[.49,.066,burl],
      [.512,.055,nut],[.527,.044,dark],[.533,.06,brass],[.545,.061,gilt],
      [.557,.057,nut],[.571,.068,dark]],10);
  }
  B(0,.889,.536,.265,.095,.071,nut);
  B(0,.889,.529,.28,.105,.013,dark);
  B(0,.901,.087,.238,.113,.042,dark);
  B(0,.901,.129,.244,.121,.012,brass);
  for(const k of both) {
    const curve=t=>k*(.094-.048*Math.sin(t*Math.PI)+.051*Math.sin(t*t*Math.PI));
    for(const z of [.878,.923])
      band((t,i)=>p(curve(t)+.012*i,z,.133+t*.4),16,nut);
    for(const i of both)
      band((t,j)=>p(curve(t)+.012*i,.9005+j*.0225,.133+t*.4),16,dark);
    B(k*.036,.89,.133,.008,.01,.399,gilt);
    B(k*.053,.99,.072,.022,.179,.019,brass);
    band((t,i)=>p(k*.053+i*(.004+.02*Math.sin(t*Math.PI)),1.05+.068*t,.092),10,gilt);
  }
}

export function fortepiano(frame) {
  casework(frame);
  strings(frame);
  keyboard(frame);
  fittings(frame);
  makerMark(frame.p);
  plain();
}
