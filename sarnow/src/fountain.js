import {gardenWalk,gardenCap,stagZ,stagScale,stagRadius,stagApron} from './terracePlan.js';
import {lift} from './gradeField.js';
import {filterTriangles,TAU, cross, unit, tri, quad, ring, tint, surface, randomStream} from './mesh.js';

// Plate XVIII, no. 6 fixes the concentric circles and twelve spouts.
// All vertical dimensions are measured from the finished gravel walk.
export const fountainRadius=stagRadius, apronRadius=stagApron;
const water=.58, lip=1.94;
const cream=0xefdfc2, stone=0xd9c9ab, shade=0xae9d83, bronze=0x42655a;

// The stag stands across the garden axis, with its head turned towards
// the lake. Coordinates are measured from the bronze ground under its feet.
function castStag(base) {
  const coat=0x425951, dark=0x253a35, edge=0x647565, gold=0xb18a50;
  const world=([x,y,z])=>[x+.025,base+y,60+z];
  const turn=.87;
  const head=([x,y,z])=>[.548+Math.cos(turn)*x-Math.sin(turn)*z,1.68+y,
    .035+Math.sin(turn)*x+Math.cos(turn)*z];
  // Successive oval sections through the trunk, up the legs or across
  // the ears. Keep the section axes fixed at a bent knee or hock.
  function form(axis,rows,col=coat,n=10,transform=p=>p) {
    let last;
    for(const [x,y,z,r,s=r] of rows) {
      const loop=[];
      for(let i=0;i<n;i++) {
        const a=i*TAU/n,u=r*Math.cos(a),v=s*Math.sin(a);
        const p=axis===0?[x,y+u,z+v]:axis===1?[x+u,y,z+v]:[x+u,y+v,z];
        loop.push(world(transform(p)));
      }
      if(last) for(let i=0;i<n;i++) {
        const k=(i+1)%n;
        // High planes wear warm. The lower flanks retain their dark patina.
        const tone=tint(col,axis===0?.97+.141*Math.cos(TAU*(i+.5)/n):.996+.051*Math.cos(TAU*i/n));
        if(!r) tri(last[i],last[k],loop[i],tone);
        else quad(last[i],last[k],loop[k],loop[i],tone);
      }
      last=loop;
    }
  }
  surface(32);
  form(0,[[-.75,1.067,0,.047],[-.725,1.072,0,.139,.13],[-.659,1.078,0,.217,.175],
    [-.565,1.067,0,.254,.205],[-.44,1.064,0,.243,.203],[-.319,1.047,0,.231,.188],
    [-.22,1.022,0,.249,.199],[-.074,.998,0,.28,.229],[.065,.985,0,.308,.251],
    [.219,.993,0,.337,.254],[.312,1.018,0,.343,.244],[.425,1.038,0,.305,.219],
    [.507,1.075,0,.254,.182],[.57,1.116,0,.165,.127],[.6,1.135,0,0]],coat,24);
  form(1,[[.346,.864,0,.158,.174],[.372,1.118,0,.248,.225],[.345,1.276,0,.265,.193],
    [.353,1.359,.004,.237,.173],[.396,1.451,.011,.192,.161],[.452,1.538,.022,.167,.139],
    [.502,1.626,.028,.14,.128],[.539,1.715,.035,.116,.106],[.55,1.787,.035,.054]],coat,20);
  // Combed locks at the brisket and throat, with shorter ridges on the nape.
  for(const side of [-1,1]) {
    for(let i=0;i<7;i++) {
      const t=i/6,x=.54+.074*t,h=1.07+.39*t,z=side*(.113-.045*t);
      form(1,[[x-.039,h+.096,z,.039,.029],[x,h,z,.077,.041],
        [x-.023,h-.086,z+.006*side,.059,.036],[x-.042,h-.166,z*.95,0]],i%2?0x42564b:0x384f46,7);
    }
    for(let i=0;i<7;i++) {
      const t=i/6,h=1.307+.274*t,x=.104+.245*t*t;
      form(1,[[x+.054,h+.052,.045*side,.047,.021],[x,h,.043*side,.041,.03],
        [x-.069,h-.055,.062*side,0]],0x3a4f46,6);
    }
  }
  form(1,[[-.64,1.18,0,.062],[-.75,1.11,0,.058,.07],[-.8,1,0,.044,.054],
    [-.805,.934,0,0]],dark,8);
  // Paired haunches and hocks, offset in stride. A bent foreleg is clear
  // of the plinth. The opposite knee bears the weight of the chest.
  for(const side of [-1,1]) {
    const z=side*.145,dx=.093*side;
    form(1,[[-.526,1.205,z*.65,.12,.085],[-.516,1.074,z*.72,.189,.13],
      [-.494,.899,z*.89,.17,.124],[-.456+dx*.36,.748,z,.128,.093],[-.535+dx*.7,.638,z,.084,.075],
      [-.63+dx,.54,z,.068,.057],[-.69+dx,.415,z,.049,.045],
      [-.673+dx,.36,z,.037],[-.616+dx,.132,z,.028],[-.608+dx,.091,z,.039],
      [-.578+dx,.045,z,.033]],coat,10);
    const raised=side>0;
    form(1,[[.263,1.266,z*.97,.082,.074],[.318,1.16,z*1.14,.133,.109],[.343,1.009,z*1.18,.141,.113],
      [.32,.816,z,.1,.071],...(raised?
      [[.455,.699,z,.071,.061],[.669,.611,z,.061,.052],[.693,.558,z,.051,.042],
       [.658,.519,z,.042,.033],[.514,.407,z,.037,.034],[.478,.347,z,.043],[.491,.293,z,.034]]:
      [[.326,.64,z,.06,.052],[.315,.422,z,.045],[.316,.371,z,.039],
       [.324,.135,z,.027],[.323,.103,z,.037],[.351,.042,z,.032]])],coat,10);
    for(const [x,y] of [[-.58+dx,0],raised?[.491,.24]:[.351,0]]) {
      for(const split of [-1,1]) {
        form(1,[[x,y+.07,z+.014*split,.031,.018],[x+.02,y+.025,z+.019*split,.058,.022],
          [x+.027,y,z+.021*split,.064,.023],[x+.027,y-.004,z+.021*split,0]],dark,7);
      }
    }
  }
  // Long facial plane, tapering lower jaw and a blunt, dark muzzle.
  form(0,[[-.119,.026,0,.069],[-.072,.027,0,.123,.106],[.012,.038,0,.154,.131],
    [.086,.049,0,.138,.119],[.159,.053,0,.11,.093],[.24,.038,0,.08,.078],
    [.321,.022,0,.072,.073],[.366,.021,0,.053,.063],[.39,.026,0,0]],coat,18,head);
  form(0,[[.297,.045,0,.048,.066],[.352,.041,0,.055,.079],[.389,.047,0,.04,.067],
    [.399,.044,0,0]],dark,14,head);
  form(0,[[.024,-.027,0,.091,.096],[.101,-.042,0,.074,.084],[.245,-.045,0,.034,.064],
    [.337,-.035,0,.03,.067],[.378,-.019,0,0]],0x3a4b42,14,head);
  for(const side of [-1,1]) {
    const face=(rows,c,n=10)=>form(0,rows.map(([x,y,z,r,w])=>[x,y,z*side,r,w]),c,n,head);
    // The shell of the ear turns forward around a recessed hollow.
    const ear=(u,v,d)=>world(head([-.029-.171*u+.071*v+d,.065+.171*u+.058*v,side*(.068+.242*u)]));
    for(const k of [-1,1]) {
      let prev;
      for(const [u,w] of [[0,.18],[.28,.74],[.54,1],[.8,.64],[1,.018]]) {
        const row=[ear(u,0,-.031),ear(u,k*w,0),ear(u,k*w*.76,.015),ear(u,0,-.013)];
        if(prev) for(let j=0;j<3;j++) quad(prev[j],prev[j+1],row[j+1],row[j],[coat,edge,dark][j]);
        prev=row;
      }
    }
    face([[.043,.081,.104,.017],[.086,.089,.119,.03,.019],[.144,.079,.091,0]],edge);
    face([[.059,.061,.115,.011],[.093,.057,.121,.023,.016],[.135,.058,.102,0]],0x162521);
    face([[.092,.067,.135,.003],[.098,.066,.136,.005],[.104,.066,.135,0]],0xa58f69,6);
    face([[.33,.059,.074,.008],[.361,.054,.078,.015,.005],[.382,.04,.067,0]],0x101d1b);
    face([[.218,-.023,.054,.002],[.314,-.016,.066,.005],[.38,-.004,.045,0]],0x18241e,6);
    // Cast coronets around the antler roots.
    for(let j=0;j<9;j++) {
      const t=j*TAU/9,x=-.008+.038*Math.cos(t),z=side*(.083+.038*Math.sin(t));
      form(1,[[x,.135,z,.009],[x,.157,z,.014],[x,.183,z,0]],0x897451,6,head);
    }
  }

  // Gilt beams, brow tines and forked crowns. Each branch tapers along
  // its own tangent, so the tips stay pointed even on a horizontal tine.
  surface(18);
  function branch(side,rows) {
    // Ease the main beams through the forks. Stagger the crowns slightly.
    const points=rows.map(([x,y,z])=>world(head([x+side*.046*y,y*(side<0?.96:1),z*side*(1+.25*y)])));
    let last;
    for(let j=0;j<points.length;j++) {
      const p=points[j],a=points[j-1]||p,b=points[j+1]||p,r=rows[j][3];
      const tangent=unit(b.map((v,k)=>v-a[k]));
      const u=unit(cross(tangent,[0,0,1])),v=cross(tangent,u);
      const loop=Array.from({length:7},(_,i)=>{
        const t=i*TAU/7;
        return p.map((q,k)=>q+r*(Math.cos(t)*u[k]+Math.sin(t)*v[k]));
      });
      if(last) for(let i=0;i<7;i++) {
        const k=(i+1)%7;
        if(r) quad(last[i],last[k],loop[k],loop[i],gold);
        else tri(last[i],last[k],p,gold);
      }
      last=loop;
    }
  }
  for(const s of [-1,1]) {
    branch(s,[[0,.095,.067,.041],[-.012,.179,.097,.037],[-.096,.301,.186,.033],
      [-.241,.436,.274,.029],[-.383,.563,.331,.024],[-.438,.63,.333,.022],[-.473,.70,.314,.018],[-.48,.774,.294,.011],[-.453,.824,.262,0]]);
    branch(s,[[-.02,.192,.109,.024],[.105,.229,.157,.018],[.192,.291,.176,.011],[.226,.357,.17,0]]);
    branch(s,[[-.105,.31,.194,.023],[-.018,.407,.238,.016],[.044,.524,.235,0]]);
    branch(s,[[-.247,.441,.28,.022],[-.189,.556,.311,.015],[-.154,.699,.29,0]]);
    branch(s,[[-.385,.566,.331,.02],[-.537,.603,.375,.014],[-.626,.667,.386,.008],[-.66,.735,.37,0]]);
    branch(s,[[-.453,.67,.316,.017],[-.38,.749,.34,.011],[-.341,.867,.351,0]]);
  }
  surface(0);
}

// Software rasteriser. Resolve rings only on visible water, folding the
// plan into a sector per nozzle, or a sector per spillway close to the bowl.
export function basinLight(x,z,t,upper=false) {
  // The two smaller pools have plain water, without the twelve impact rings.
  if(Math.abs(x)>150)return 4*Math.sin(x*9+z*6+t*2);
  x/=stagScale; z=(z-stagZ)/stagScale;
  const r=Math.sqrt(x*x+z*z),sheet=!upper && r<2.45;
  const step=sheet||upper?TAU/6:TAU/12,phase=sheet?TAU/8:upper?TAU/24:0;
  const a=Math.round((Math.atan2(z,x)-phase)/step)*step+phase;
  const u=Math.cos(a),v=Math.sin(a);
  const dx=x*u+z*v-(upper?1.034:sheet?1.87:3.06);
  const dz=Math.max(0,Math.abs(x*v-z*u)-(sheet?.22:0));
  const d=Math.sqrt(dx*dx+dz*dz);
  const chop=Math.sin(19*x+4*z+2*t)+Math.sin(32*z-11*x-3*t);
  const ring=Math.max(0,1-d*1.15)*Math.cos(41*d-8*t+chop*.42);
  return 14*ring+chop*4+Math.max(0,1-4.3*d)*71-
    Math.max(0,r-3.61)*72-Math.max(0,1.48-r)*37;
}

export function buildFountain(){
  // Preserve the bronze and carved basin in their original local frame.
  const at=([x,y,z])=>{
    const u=x*stagScale,v=stagZ+(z-60)*stagScale;
    return [u,26.41+y*stagScale-lift(u,v),v];
  };
  filterTriangles(write=>(a,b,c,...rest)=>write(at(a),at(b),at(c),...rest),()=>stagBasin(0));
}
function stagBasin(gravel){
  const point=(r,h,a)=>[r*Math.cos(a),gravel+h,60+r*Math.sin(a)];
  const rng=randomStream(1885);

  // Revolve the meridian, with a narrow mortar joint at each block end.
  function turn(profile,count=48,blocks=0) {
    let factor=1;
    for(let i=0;i<count;i++) {
      const a=i*TAU/count, b=(i+1)*TAU/count;
      const joint=blocks && !(i%(count/blocks));
      if(joint) factor=.95+.07*rng();
      for(let j=1;j<profile.length;j++) {
        const [r,h]=profile[j-1], [s,k,colour]=profile[j];
        const c=joint?a+.0035:a;
        if(joint) quad(point(r,h,a),point(r,h,c),point(s,k,c),point(s,k,a),0x938774);
        // Weathering follows the individual stone joints. A darker foot
        // persists below the drip mould, even with the jets turned off.
        const stain=r>=4.18 && k<.55?(.9+.043*Math.sin(a*9)+.05*Math.cos(a*23)):1;
        quad(point(r,h,c),point(r,h,b),point(s,k,b),point(s,k,c),tint(colour,factor*stain));
      }
    }
  }

  // Three staggered courses of radial flags. The slight fall drains
  // towards the gravel. No steps or upstand interrupt the cross-walk.
  surface(16,gardenWalk);
  const courses=[4.3,5.08,5.86,6.65], heights=[.029,.024,.019,.014];
  for(let j=0;j<3;j++) {
    const r=courses[j], s=courses[j+1]-.014, y=heights[j], h=heights[j+1];
    let col=0;
    for(let i=j;i<96+j;i++) {
      const a=i*TAU/96, b=(i+1)*TAU/96, c=i%2===j%2?a+.0028:a;
      if(c>a) {
        const damp=(1-j*.5)*(.09+.042*Math.cos(6*a)+.036*Math.sin(17*a));
        col=tint(0xcebea3,.93+.13*rng()-damp);
      }
      if(c>a) quad(point(r,y,a),point(s,h,a),point(s,h,c),point(r,y,c),0x9f937d);
      quad(point(r,y,c),point(s,h,c),point(s,h,b),point(r,y,b),col);
      quad(point(s,h,a),point(s,h,b),point(s+.014,h,b),point(s+.014,h,a),shade);
    }
  }

  // Projecting plinth, recessed ashlar drum and a broad coping with a
  // drip mould. The darker inner return continues below the waterline.
  surface(16,gardenCap);
  turn([[4.39,0],[4.39,.109,shade],[4.36,.137,stone],[4.29,.137,cream],
    [4.29,.183,stone],[4.22,.224,stone],[4.19,.224,shade],[4.19,.53,stone],
    [4.24,.553,shade],[4.24,.588,stone],[4.31,.61,shade],[4.35,.64,cream],
    [4.35,.704,stone],[4.32,.738,cream],[3.935,.738,cream],
    [3.9,.702,stone],[3.9,.622,shade],[3.9,.605,0xc2bba0],
    [3.9,.587,0x888669],[3.9,.53,0x636854]],96,24);


  // A narrow grey fillet at the edge of the limestone flags. The
  // joints of the three courses supply the rest of the pavement pattern.
  surface(67,gardenWalk);
  turn([[6.39,.020],[6.47,.019,0x979788]],144);
  turn([[6.52,.019],[6.543,.019,0xaba899]],144);

  // Rosettes cut in the same stone as the drum. Keep the relief
  // shallow so that the detail comes out chiefly in raking light.
  surface(16,gardenCap);
  for(let i=0;i<12;i++) {
    const a=(i+.25)*TAU/12;
    const relief=(x,y,r)=>point(4.19+r,.376+y,a+x/4.19);
    const polar=(t,r,d)=>relief(r*Math.cos(t),r*Math.sin(t),d);
    for(const sign of [-1,1]) {
      for(const up of [-1,1]) {
        const leaf=(x,y,d)=>relief(sign*x,up*y,d);
        const root=leaf(.076,.006,.008), ridge=leaf(.195,.036,.033);
        const tip=leaf(.326,.065,-.004), outer=leaf(.162,.086,.004);
        const inner=leaf(.215,.001,.002);
        tri(root,ridge,outer,cream);
        tri(outer,ridge,tip,stone);
        tri(tip,ridge,inner,shade);
        tri(inner,ridge,root,stone);
      }
    }
    for(let j=0;j<24;j++) {
      const u=TAU*j/24,v=TAU*(j+1)/24;
      const petal=k=>polar(TAU*k/24,k%3===0?.085:.11,k%3===0?.023:.046);
      quad(polar(u,.124,-.006),polar(v,.124,-.006),polar(v,.117,.023),polar(u,.117,.023),stone);
      tri(relief(0,0,.03),polar(u,.11,.018),polar(v,.11,.018),0xb6a78f);
      tri(relief(0,0,.048),petal(j),petal(j+1),j%3===1?cream:stone);
      quad(polar(u,.117,.023),polar(v,.117,.023),polar(v,.106,.025),polar(u,.106,.025),0xc8bba2);
      tri(relief(0,0,.081),polar(u,.044,.048),polar(v,.044,.048),cream);
    }
  }

  surface(16,gardenCap);
  // Turned pedestal beneath a shallow tazza.
  turn([[.84,.55],[.84,.70,shade],[.78,.745,cream],[.64,.745,stone],
    [.64,.79,shade],[.56,.845,stone],[.395,.88,cream],[.41,.955,shade],
    [.50,1.045,stone],[.485,1.144,cream],[.34,1.304,stone],[.31,1.41,cream],
    [.37,1.44,shade],[.37,1.479,stone],[.52,1.501,shade],[.55,1.56,cream],
    [.735,1.583,shade],[1.02,1.691,stone],[1.17,1.818,cream],
    [1.16,1.853,shade],[1.24,1.882,stone],[1.24,lip-.02,cream],
    [1.218,lip,cream],[1.11,lip,cream],[1.10,lip-.06,shade]]);
  // A gadrooned underside and matching ribs on the knop. Each raised
  // ridge tapers back to the stone at its two ends.
  function gadroons(n,profile) {
    for(let i=0;i<n;i++) {
      const a=TAU*i/n, da=.46*TAU/n;
      let prev;
      for(const [r,y,relief,sag] of profile) {
        const ridge=point(r+relief,y-sag,a);
        const sides=[point(r,y,a-da),point(r,y,a+da)];
        if(prev) for(let k=0;k<2;k++) {
          quad(prev.ridge,prev.sides[k],sides[k],ridge,k?cream:stone);
        }
        prev={ridge,sides};
      }
    }
  }
  gadroons(24,[[.55,1.56,0,.003],[.735,1.583,.01,.038],
    [1.02,1.691,.014,.063],[1.135,1.789,.011,.033],[1.17,1.818,0,.003]]);
  gadroons(16,[[.41,.955,.007,0],[.5,1.045,.027,0],
    [.485,1.144,.035,0],[.34,1.304,.011,0],[.31,1.41,.004,0]]);
  // A smaller tazza above the original. Keep the bronze group together
  // and leave a clear neck between the two gadrooned bowls.
  const lift=.87, crown=lip+lift, plinth=gravel+lift;
  turn([[.42,lip-.06],[.42,2.01,shade],[.34,2.06,cream],
    [.26,2.08,stone],[.21,2.21,shade],[.27,2.30,stone],
    [.27,2.34,cream],[.225,2.37,shade],[.32,2.46,stone],
    [.47,2.49,cream],[.68,2.57,stone],[.80,2.68,cream],
    [.78,2.71,shade],[.85,2.74,stone],[.85,crown-.015,cream],
    [.83,crown,cream],[.75,crown,cream],[.74,crown-.06,shade]],36);
  gadroons(18,[[.32,2.46,0,0],[.47,2.49,.008,.028],
    [.68,2.57,.012,.044],[.80,2.68,0,0]]);
  // Oval bronze platform with a worn edge below the hooves.
  const edge=0xb59151;
  // Gilt bronze collars below the two lips and a fine line on the coping.
  surface(32);
  for(const [r,h,w] of [[1.244,1.887,.032],[.854,2.748,.032],[4.251,.554,.026]])
    turn([[r-.014,h],[r,h+.006,edge],[r,h+w,0xd6b36a],[r-.014,h+w+.006,edge]],r>2?96:48);
  surface(32);
  ring(0,plinth+1.88,60,.54,.116,.50,bronze,40,.72);
  ring(0,plinth+1.99,60,.50,.125,.69,0x304e46,40,.72);
  ring(0,plinth+2.106,60,.705,.035,.738,edge,40,.7);
  ring(0,plinth+2.14,60,.76,.056,.74,0x345349,48,.68);
  // Low shoulders of cast rock support the hind hooves at the edge of the oval.
  for(const s of [-1,1]) {
    ring(-.55+s*.093,plinth+2.139,60+s*.145,.151,.065,.093,0x44584e,11,.68);
    ring(.39,plinth+2.152,60+s*.136,.131,.049,.097,0x4c5d50,12,.63);
  }
  castStag(plinth+2.196);

  surface(20,gardenWalk);
  ring(0,gravel+water-.03,60,3.91,.03,3.91,0x507776,96);
  ring(0,gravel+lip-.057,60,1.11,.027,1.11,0x648e87,48);

  ring(0,gravel+crown-.057,60,.75,.027,.75,0x648e87,36);

  // Each small drop carries a phase in the spare vertex byte. Keep the three
  // vertices together through the full ballistic arc in both renderers.
  function drop(x,z,size) {
    surface(21,1+Math.floor(126*rng()));
    const y=gravel+water+.013;
    tri([x-size,y,z],[x+size,y,z],[x,y+2.24*size,z],0xd8e9e4);
    tri([x,y,z-size],[x,y,z+size],[x,y+2.24*size,z],0xb2d1d1);
    surface(21);
  }

  // Scalloped spillways between alternate jets. The little bronze
  // channels carry the overflow across the rim, clear of the carving.
  for(let i=0;i<6;i++) {
    const a=(i+.75)*TAU/6;
    const channel=(r,h,w)=>point(r,lip+h,a+w/r);
    for(const side of [-1,1]) {
      surface(32);
      const bank=(r,h,w)=>channel(r,h,side*w);
      quad(bank(1.076,-.05,.172),bank(1.076,.045,.172),bank(1.32,.066,.218),bank(1.32,-.036,.218),bronze);
      quad(bank(1.076,.045,.172),bank(1.076,-.042,.22),bank(1.32,-.038,.26),bank(1.32,.066,.218),bronze);
      surface(18);
      quad(bank(1.078,.048,.163),bank(1.078,.048,.184),bank(1.323,.07,.231),bank(1.323,.07,.208),edge);
      for(let k=0;k<5;k++) {
        const r=1.22+k*.021;
        tri(bank(r,-.022,.218),bank(r+.04,-.06,.204),bank(1.115+.026*k,-.224,.092+k*.029),edge);
      }
    }
    surface(21);
    // The sheet separates into ribbons, narrowing as they accelerate.
    for(let j=0;j<9;j++) {
      const offset=(j-4)*.046;
      const flow=(t,s)=>{
        const split=Math.max(0,t-.24);
        const r=1.31+.56*t+split*(.063*Math.cos(j*2.7)+.018*Math.sin(t*26+j));
        const y=.034-(lip+.05-water)*t*t;
        return channel(r,y,offset*(1+.21*t)+s*(.0255-.009*split)+split*.011*Math.sin(t*22+j*1.66));
      };
      const pale=tint(0xabccca,.87+.21*rng());
      quad(channel(1.076,-.036,offset*.76-.018),channel(1.076,-.036,offset*.76+.018),flow(0,1),flow(0,-1),pale);
      for(let k=0;k<12;k++) quad(flow(k/12,-1),flow(k/12,1),flow((k+1)/12,1),flow((k+1)/12,-1),pale);
      const [x,,z]=flow(1,0);
      ring(x,gravel+water-.007,z,.089,.024+.026*rng(),.032,0xb2d4cf,7);
      for(let k=0;k<3;k++) drop(x,z,.006+.009*rng());
    }
  }

  // Set the bore of the nozzle to the launch tangent. The radius follows
  // conservation of flow (area times speed) through the crest of the arc.
  function jet(a,r,y,reach,rise,drop,width) {
    const u=Math.cos(a),v=Math.sin(a),speed=Math.hypot(reach,rise);
    function section(t,w) {
      const [x,h,z]=point(r+reach*t,y+rise*t-drop*t*t,a);
      const slope=rise-2*drop*t, k=w/Math.hypot(slope,reach);
      const row=[];
      for(let i=0;i<6;i++) {
        const b=i*TAU/6,along=k*Math.sin(b),side=w*Math.cos(b);
        row.push([x+side*v+along*u*slope,h-along*reach,z-side*u+along*v*slope]);
      }
      return row;
    }
    let last;
    function join(row,col) {
      if(last) for(let i=0;i<6;i++) {
        const j=(i+1)%6;
        quad(last[i],last[j],row[j],row[i],Array.isArray(col)?col[i]:col);
      }
      last=row;
    }
    surface(32);
    for(const [h,w] of [[-.076,2.1],[-.026,1.66],[-.018,1.95],[0,1.95],[.003,1.07]])
      join(section(h/speed,w*width),h<-.018?bronze:edge);
    surface(21);
    last=null;
    const glints=[0x99bbbc,0xd6e7e0,0xb7d2d1,0x83aead,0xaccccd,0xd5e1df];
    const count=reach>1?24:14;
    for(let i=0;i<=count;i++) {
      const t=i/count,velocity=Math.hypot(reach,rise-2*drop*t);
      join(section(t,width*Math.sqrt(speed/velocity)),glints);
    }
  }
  for(let i=0;i<12;i++) {
    const a=i*TAU/12;
    // Six short falls feed the existing ripple centres between the jets.
    if(i%2===0) {
      const b=a+TAU/24;
      const spill=(r,h,w)=>point(r,crown+h,b+w/r);
      surface(32);
      for(const side of [-1,1]) {
        const w=.10*side;
        quad(spill(.73,-.04,w),spill(.73,.029,w),spill(.89,.045,w),spill(.89,-.04,w),bronze);
        quad(spill(.73,.029,w),spill(.73,.029,w*1.2),spill(.89,.045,w*1.2),spill(.89,.045,w),edge);
      }
      surface(21);
      for(let j=-2;j<=2;j++) {
        const stream=(t,side)=>spill(.885+.149*t,.018-(lift+.054)*t*t,
          j*(.04+.006*t)+side*(.021-.009*t));
        const colour=j%2?0x98bfbd:0xbad9d5;
        quad(spill(.73,-.032,j*.04-.02),spill(.73,-.032,j*.04+.02),stream(0,1),stream(0,-1),colour);
        for(let k=0;k<7;k++) quad(stream(k/7,-1),stream(k/7,1),
          stream((k+1)/7,1),stream((k+1)/7,-1),colour);
        const [x,,z]=stream(1,0);
        ring(x,gravel+lip-.036,z,.037,.023,.014,0xc0dbd7,6);
      }
    }
    const [x,y,z]=point(1.18,lip,a);
    surface(32);
    ring(x,y-.014,z,.114,.052,.106,bronze,16);
    ring(x,y+.038,z,.095,.067,.054,bronze,16);
    surface(18);
    ring(x,y+.021,z,.114,.023,.107,edge,16);
    ring(x,y+.082,z,.076,.039,.077,edge,16);
    ring(x,y+.121,z,.058,.004,.054,0x493929,12);
    surface(21);
    // Keep the arcs below the stag’s body. Land them on the
    // existing splash rings whatever the height of the tazza.
    const rise=1.64;
    jet(a,1.18,lip+.158,1.88,rise,lip+.158+rise-water,.018);

    const [u,v,w]=point(3.06,water,a);
    ring(u,v-.006,w,.122,.036,.048,0x99bfb7,12);
    for(let k=0;k<14;k++) {
      const b=TAU*k/14, dx=Math.cos(b), dz=Math.sin(b);
      const r=.05+rng()*.108;
      drop(u+.052*dx,w+.052*dz,.005+.009*rng());
      tri([u+.035*dx,v+.007,w+.035*dz],[u+.038*dx-.051*dz,v+.02,w+.038*dz+.051*dx],
        [u+r*dx,v+.043+rng()*.064,w+r*dz],0xd0e2de);
    }
  }
  surface(0);
}
