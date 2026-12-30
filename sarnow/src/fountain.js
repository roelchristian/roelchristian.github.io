import {TAU, cross, unit, tri, quad, ring, tint, surface, randomStream} from './mesh.js';

// Plate XVIII, no. 6 fixes the concentric circles and twelve spouts.
// All vertical dimensions are measured from the finished gravel walk.
export const fountainRadius=4.35, apronRadius=6.65;
const water=.58, lip=1.94;
const cream=0xefdfc2, stone=0xd9c9ab, shade=0xae9d83, bronze=0x42655a;

// The stag stands across the garden axis, with its head turned towards
// the lake. Coordinates are measured from the bronze ground under its feet.
function castStag(base) {
  const coat=0x345049, dark=0x233733, edge=0x49675a, gold=0xc59142;
  const world=([x,y,z])=>[x+.025,base+y,51+z];
  const head=([x,y,z])=>[.58+.84*x-.54*z,1.68+y,.54*x+.84*z];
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
        if(!r) tri(last[i],last[k],loop[i],col);
        else quad(last[i],last[k],loop[k],loop[i],col);
      }
      last=loop;
    }
  }
  surface(32);
  form(0,[[-.75,1.08,0,.035],[-.71,1.06,0,.14,.13],[-.57,1.04,0,.22,.206],
    [-.39,1.04,0,.218,.206],[-.22,1.02,0,.206,.202],[.07,1,0,.266,.25],
    [.29,1.025,0,.31,.245],[.425,1.048,0,.275,.214],[.54,1.07,0,.18,.14],
    [.61,1.12,0,0]],coat,16);
  form(1,[[.335,.86,0,.166,.18],[.354,1.12,0,.248,.224],[.357,1.32,0,.228,.176],
    [.42,1.48,0,.17,.144],[.51,1.6,0,.136,.119],[.584,1.715,0,.118,.106],
    [.59,1.77,0,.071]],coat,14);
  form(1,[[-.64,1.18,0,.062],[-.75,1.11,0,.058,.07],[-.8,1,0,.044,.054],
    [-.805,.934,0,0]],dark,8);
  // Paired haunches and hocks, offset in stride. A bent foreleg is clear
  // of the plinth. The opposite knee bears the weight of the chest.
  for(const side of [-1,1]) {
    const z=side*.145,dx=.093*side;
    form(1,[[-.526,1.205,z*.65,.12,.085],[-.516,1.074,z*.72,.189,.13],
      [-.52,.886,z*.82,.169,.112],[-.52+dx*.5,.727,z,.114,.084],
      [-.63+dx,.54,z,.068,.057],[-.69+dx,.415,z,.049,.045],
      [-.673+dx,.36,z,.037],[-.616+dx,.132,z,.028],[-.608+dx,.091,z,.039],
      [-.578+dx,.045,z,.033]],coat,10);
    const raised=side>0;
    form(1,[[.295,1.231,z*.8,.097,.08],[.354,1.04,z*.82,.151,.115],
      [.32,.816,z,.1,.071],...(raised?
      [[.435,.662,z,.075,.063],[.625,.535,z,.057,.054],[.634,.484,z,.048,.04],
       [.51,.331,z,.038,.034],[.432,.254,z,.034],[.433,.204,z,.034]]:
      [[.326,.64,z,.06,.052],[.315,.422,z,.045],[.316,.371,z,.039],
       [.324,.135,z,.027],[.323,.103,z,.037],[.351,.042,z,.032]])],coat,10);
    for(const [x,y] of [[-.58+dx,0],raised?[.435,.153]:[.351,0]]) {
      for(const split of [-1,1]) {
        form(1,[[x,y+.07,z+.014*split,.031,.018],[x+.02,y+.025,z+.019*split,.058,.022],
          [x+.027,y,z+.021*split,.064,.023],[x+.027,y-.004,z+.021*split,0]],dark,7);
      }
    }
  }
  // Long facial plane, tapering lower jaw and a blunt, dark muzzle.
  form(0,[[-.118,.02,0,.049],[-.06,.026,0,.12,.113],[.046,.017,0,.148,.122],
    [.137,.018,0,.111,.095],[.241,.002,0,.078,.075],[.331,-.005,0,.069,.073],
    [.366,.002,0,.044,.061],[.37,.002,0,0]],coat,12,head);
  form(0,[[.327,.018,0,.043,.066],[.37,.015,0,.038,.059],[.387,.015,0,0]],dark,10,head);
  for(const side of [-1,1]) {
    form(2,[[-.04,.049,.063*side,.04,.029],[-.087,.085,.163*side,.054,.061],
      [-.14,.127,.232*side,.044,.053],[-.2,.183,.302*side,0]],edge,8,head);
    form(0,[[.065,.052,.101*side,.01],[.095,.056,.106*side,.02,.012],
      [.126,.057,.093*side,0]],0x142622,8,head);
  }

  // Gilt beams, brow tines and forked crowns. Each branch tapers along
  // its own tangent, so the tips stay pointed even on a horizontal tine.
  surface(18);
  function branch(side,rows) {
    const points=rows.map(([x,y,z])=>world(head([x,y,z*side])));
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
      [-.241,.436,.274,.029],[-.383,.563,.331,.024],[-.473,.70,.314,.018],[-.489,.824,.262,0]]);
    branch(s,[[-.02,.192,.109,.024],[.105,.229,.157,.018],[.205,.318,.174,0]]);
    branch(s,[[-.105,.31,.194,.023],[-.018,.407,.238,.016],[.044,.524,.235,0]]);
    branch(s,[[-.247,.441,.28,.022],[-.189,.556,.311,.015],[-.154,.699,.29,0]]);
    branch(s,[[-.385,.566,.331,.02],[-.537,.603,.375,.014],[-.652,.698,.386,0]]);
    branch(s,[[-.453,.67,.316,.017],[-.38,.749,.34,.011],[-.341,.867,.351,0]]);
  }
  surface(0);
}

export function buildFountain(gravel=20.351) {
  const point=(r,h,a)=>[r*Math.cos(a),gravel+h,51+r*Math.sin(a)];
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
        quad(point(r,h,c),point(r,h,b),point(s,k,b),point(s,k,c),tint(colour,factor));
      }
    }
  }

  // Three staggered courses of radial flags. The slight fall drains
  // towards the gravel. No steps or upstand interrupt the cross-walk.
  surface(16);
  const courses=[4.3,5.08,5.86,apronRadius], heights=[.029,.024,.019,.014];
  for(let j=0;j<3;j++) {
    const r=courses[j], s=courses[j+1]-.014, y=heights[j], h=heights[j+1];
    let col=0;
    for(let i=j;i<96+j;i++) {
      const a=i*TAU/96, b=(i+1)*TAU/96, c=i%2===j%2?a+.0028:a;
      if(c>a) col=tint(0xcebea3,.93+.13*rng());
      if(c>a) quad(point(r,y,a),point(s,h,a),point(s,h,c),point(r,y,c),0x9f937d);
      quad(point(r,y,c),point(s,h,c),point(s,h,b),point(r,y,b),col);
      quad(point(s,h,a),point(s,h,b),point(s+.014,h,b),point(s+.014,h,a),shade);
    }
  }

  // Projecting plinth, recessed ashlar drum and a broad coping with a
  // drip mould. The darker inner return continues below the waterline.
  turn([[4.39,0],[4.39,.109,shade],[4.36,.137,stone],[4.29,.137,cream],
    [4.29,.183,stone],[4.22,.224,stone],[4.19,.224,shade],[4.19,.53,stone],
    [4.24,.553,shade],[4.24,.588,stone],[4.31,.61,shade],[fountainRadius,.64,cream],
    [fountainRadius,.704,stone],[4.32,.738,cream],[3.935,.738,cream],
    [3.9,.702,stone],[3.9,.607,shade],[3.9,.53,0x857f69]],96,24);


  // Inlay the middle course in verde antico, red porphyry and ivory.
  // Each diamond follows the fall of its own flag, flush with the walk.
  const verde=0x345850,porphyry=0x944e42,gilt=0xd7a250,ivory=0xf5e8d2;
  surface(67);
  const paving=r=>.030-(r-4.3)*.005/.78;
  for(const [r,s,col] of [[4.61,4.67,verde],[4.91,4.955,porphyry],[5.13,5.205,verde],
    [5.73,5.805,verde],[5.945,5.99,porphyry],[6.41,6.49,verde]])
    turn([[r,paving(r)+.005],[s,paving(s)+.005,col]],144);
  for(let i=0;i<48;i++) {
    const a=(i+.5)*TAU/48;
    const inlay=(x,r,h)=>point(r,paving(r)+h,a+x);
    const corners=(w,d,h)=>[inlay(-w,5.47,h),inlay(0,5.47-d,h),inlay(w,5.47,h),inlay(0,5.47+d,h)];
    const edge=corners(.061,.249,.005),inside=corners(.041,.167,.005);
    for(let k=0;k<4;k++) {
      const j=(k+1)%4;
      quad(edge[k],edge[j],inside[j],inside[k],k%2?verde:0x486860);
    }
    if(i%2) quad(...inside,ivory);
    else quad(...inside,porphyry);
  }
  // Stone lozenges along the flat of the coping, inside two string courses.
  turn([[3.984,.741],[4.026,.741,verde]],144);
  turn([[4.233,.741],[4.273,.741,verde]],144);
  for(let i=0;i<48;i++) {
    const a=(i+.5)*TAU/48;
    quad(point(4.13,.742,a-.044),point(4.048,.742,a),point(4.13,.742,a+.044),
      point(4.21,.742,a),i%2?porphyry:verde);
  }
  // Gilt laurel festoons, caught up beneath the rosettes. The relief
  // follows the drum rather than cutting a chord through its stonework.
  surface(18);
  turn([[4.29,.178],[4.298,.189,0x996322],[4.25,.209,gilt]],120);
  turn([[4.221,.545],[4.256,.561,0xf0c47a],[4.246,.577,0xaa722e]],120);
  for(let i=0;i<12;i++) {
    const garland=(t,h,r)=>point(4.207+r,.445+h-.136*Math.sin(Math.PI*t),(i+.39+.72*t)*TAU/12);
    for(let k=0;k<20;k++) {
      const t=k/20,next=t+.05;
      surface(32);
      quad(garland(t,-.018,0),garland(t,.018,0),garland(next,.018,0),garland(next,-.018,0),bronze);
      surface(18);
      const root=(t+next)/2,dir=k<10?1:-1;
      for(const s of [-1,1]) {
        const p=garland(root-.038*dir,0,.008),q=garland(root+.047*dir,s*.07,.005);
        tri(p,garland(root-.012*dir,s*.048,.025),q,0xf1c878);
        tri(p,q,garland(root+.024*dir,s*.012,.03),0xb47930);
      }
    }
    const a=(i+.75)*TAU/12;
    for(const side of [-1,1]) {
      tri(point(4.225,.328,a),point(4.258,.277,a+side*.009),point(4.225,.237,a),gilt);
    }
  }

  // Cast rosettes on alternate stones. Recess the leaves into the drum
  // and pick out just the seed heads and the little rim in gilt bronze.
  for(let i=0;i<12;i++) {
    const a=(i+.25)*TAU/12;
    const relief=(x,y,r)=>point(4.19+r,.376+y,a+x/4.19);
    const polar=(t,r,d)=>relief(r*Math.cos(t),r*Math.sin(t),d);
    surface(32);
    for(const sign of [-1,1]) {
      for(const up of [-1,1]) {
        const leaf=(x,y,d)=>relief(sign*x,up*y,d);
        const root=leaf(.076,.006,.008), ridge=leaf(.195,.036,.033);
        const tip=leaf(.326,.065,-.004), outer=leaf(.162,.086,.004);
        const inner=leaf(.215,.001,.002);
        tri(root,ridge,outer,0x577764);
        tri(outer,ridge,tip,0x456252);
        tri(tip,ridge,inner,0x304e46);
        tri(inner,ridge,root,bronze);
      }
    }
    for(let j=0;j<24;j++) {
      const u=TAU*j/24,v=TAU*(j+1)/24;
      const petal=k=>polar(TAU*k/24,k%3===0?.085:.11,k%3===0?.023:.046);
      surface(32);
      quad(polar(u,.124,-.006),polar(v,.124,-.006),polar(v,.117,.023),polar(u,.117,.023),bronze);
      tri(relief(0,0,.03),polar(u,.11,.018),polar(v,.11,.018),0x203a35);
      tri(relief(0,0,.048),petal(j),petal(j+1),j%3===1?0x62806d:bronze);
      surface(18);
      quad(polar(u,.117,.023),polar(v,.117,.023),polar(v,.106,.025),polar(u,.106,.025),0xba883e);
      tri(relief(0,0,.081),polar(u,.044,.048),polar(v,.044,.048),0xd8a34e);
    }
  }

  surface(16);
  // Turned pedestal beneath a shallow tazza, with a gilt fillet.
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
  surface(18);
  turn([[.637,.738],[.66,.756,0xd5a351],[.652,.784,0xa47135]],72);
  turn([[.336,1.396],[.392,1.432,0xe3b765],[.39,1.459,0xb38137]],72);
  turn([[.517,1.504],[.566,1.533,0x96642e],[.56,1.562,0xe4b95e]],72);
  // Bronze socle with a gilt astragal and an oval platform for the hooves.
  surface(32);
  ring(0,gravel+1.88,51,.54,.116,.50,bronze,40,.72);
  ring(0,gravel+1.99,51,.50,.125,.69,0x304e46,40,.72);
  surface(18);
  ring(0,gravel+2.106,51,.705,.035,.738,0xc49546,40,.7);
  turn([[1.155,1.843],[1.191,1.854,0x916530],[1.2,1.871,0xe8bf6d],
    [1.19,1.88,0xc59142]],72);
  surface(32);
  ring(0,gravel+2.14,51,.76,.056,.74,0x345349,48,.68);
  castStag(gravel+2.196);

  surface(20);
  ring(0,gravel+water-.03,51,3.91,.03,3.91,0x528b88,96);
  ring(0,gravel+lip-.057,51,1.11,.027,1.11,0x71a29a,48);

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
      quad(bank(1.078,.048,.163),bank(1.078,.048,.184),bank(1.323,.07,.231),bank(1.323,.07,.208),gilt);
      for(let k=0;k<5;k++) {
        const r=1.22+k*.021;
        tri(bank(r,-.022,.218),bank(r+.04,-.06,.204),bank(1.115+.026*k,-.224,.092+k*.029),gilt);
      }
    }
    surface(21);
    // The sheet separates into ribbons, narrowing as they accelerate.
    for(let j=0;j<9;j++) {
      const offset=(j-4)*.046;
      const flow=(t,s)=>{
        const split=Math.max(0,t-.36);
        const r=1.31+.56*t+split*(.063*Math.cos(j*2.7)+.018*Math.sin(t*26+j));
        const y=.034-(lip+.05-water)*t*t;
        return channel(r,y,offset*(1+.21*t)+s*(.0255-.012*split)+split*.011*Math.sin(t*22+j*1.66));
      };
      const pale=j%3===0?0xc5e7e7:j%3===1?0x7db9c7:0x98cad2;
      quad(channel(1.076,-.036,offset*.76-.018),channel(1.076,-.036,offset*.76+.018),flow(0,1),flow(0,-1),pale);
      for(let k=0;k<12;k++) quad(flow(k/12,-1),flow(k/12,1),flow((k+1)/12,1),flow((k+1)/12,-1),pale);
      const [x,,z]=flow(1,0);
      ring(x,gravel+water-.007,z,.105,.038+.038*rng(),.032,0xc5e4df,6);
    }
  }

  // A tapered, four-sided stream, taking its cross-section normal to
  // the parabola. Water accelerates and narrows on its way down.
  function jet(a,r,y,reach,rise,drop,width) {
    let last;
    for(let i=0;i<=16;i++) {
      const t=i/16, slope=rise-2*drop*t, w=width*(1-.42*t);
      const [x,h,z]=point(r+reach*t,y+rise*t-drop*t*t,a);
      const u=Math.cos(a), v=Math.sin(a), k=w/Math.hypot(slope,reach);
      const section=[];
      for(const sign of [-1,1]) {
        section.push([x+sign*w*v,h,z-sign*w*u],
          [x+sign*k*u*slope,h-sign*k*reach,z+sign*k*v*slope]);
      }
      if(last) for(let j=0;j<4;j++) {
        const next=(j+1)%4;
        quad(last[j],last[next],section[next],section[j],j%2?0xc0dedd:0x80b4c6);
      }
      last=section;
    }
  }
  for(let i=0;i<12;i++) {
    const a=i*TAU/12;
    // Six low jets spring from the socle, clear of the statue.
    if(i%2===0) {
      const b=a+TAU/24;
      const [sx,sy,sz]=point(.79,lip-.04,b);
      surface(18);
      ring(sx,sy,sz,.056,.064,.036,0xc89d58,10);
      surface(21);
      jet(b,.79,lip+.018,.244,1.43,1.49,.017);
    }
    const [x,y,z]=point(1.18,lip,a);
    surface(32);
    ring(x,y-.014,z,.114,.052,.106,bronze,16);
    ring(x,y+.038,z,.095,.067,.054,bronze,16);
    surface(18);
    ring(x,y+.021,z,.114,.023,.107,gilt,16);
    ring(x,y+.082,z,.076,.039,.077,0xe2b763,16);
    ring(x,y+.121,z,.058,.004,.054,0x493929,12);
    surface(21);
    jet(a,1.18,lip+.119,1.88,2.34,lip+2.47-water,.033);

    const [u,v,w]=point(3.06,water,a);
    ring(u,v-.006,w,.122,.036,.048,0x99bfb7,12);
    for(let k=0;k<14;k++) {
      const b=TAU*k/14, dx=Math.cos(b), dz=Math.sin(b);
      const r=.05+rng()*.108;
      const d=.12+.128*rng(),e=.014+.015*rng();
      const bead=[u+d*dx,v+.074+.155*rng(),w+d*dz];
      const [px,py,pz]=bead;
      tri([px-e,py,pz],[px+e,py,pz],[px,py+1.9*e,pz+e],0xdbf3f2);
      tri([px,py,pz-e],[px,py,pz+e],[px+e,py+1.9*e,pz],0xb3def3);
      tri([u+.035*dx,v+.007,w+.035*dz],[u+.038*dx-.051*dz,v+.02,w+.038*dz+.051*dx],
        [u+r*dx,v+.043+rng()*.064,w+r*dz],0xd0e2de);
    }
  }
  surface(0);
}
