import {TAU, tri, quad, ring, tint, surface, randomStream} from './mesh.js';

// Plate XVIII, no. 6 fixes the concentric circles and twelve spouts.
// All vertical dimensions are measured from the finished gravel walk.
export const fountainRadius=4.35, apronRadius=6.65;
const water=.58, lip=1.94;
const cream=0xefdfc2, stone=0xd9c9ab, shade=0xae9d83, bronze=0x42655a;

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
  surface(0);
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

  // Turned pedestal beneath a shallow tazza, with a verdigris rose.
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
  turn([[.2,lip-.06],[.2,lip+.031,bronze],[.125,lip+.071,0x6d8c74],
    [.09,lip+.125,bronze],[.128,lip+.152,0x8fa28a],[.128,lip+.186,bronze],
    [.018,lip+.186,0x32554b]],24);

  surface(20);
  ring(0,gravel+water-.03,51,3.91,.03,3.91,0x528b88,96);
  ring(0,gravel+lip-.057,51,1.11,.027,1.11,0x71a29a,48);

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
    const [x,y,z]=point(1.18,lip,a);
    surface(0);
    ring(x,y-.006,z,.083,.073,.06,bronze,10);
    ring(x,y+.067,z,.07,.031,.07,0x85a18a,10);
    surface(21);
    jet(a,1.18,lip+.089,1.88,.82,lip+.92-water,.027);
    if(i%2===0) jet(a,.077,lip+.18,.49,3.24,3.46,.021);
    const [u,v,w]=point(3.06,water,a);
    ring(u,v-.006,w,.122,.036,.048,0x99bfb7,12);
    for(let k=0;k<9;k++) {
      const b=TAU*k/9, dx=Math.cos(b), dz=Math.sin(b);
      const r=.05+rng()*.07;
      tri([u+.035*dx,v+.007,w+.035*dz],[u+.038*dx-.051*dz,v+.02,w+.038*dz+.051*dx],
        [u+r*dx,v+.043+rng()*.064,w+r*dz],0xd0e2de);
    }
  }
  surface(0);
}
