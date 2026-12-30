import {TAU, quad, ring, tint} from './mesh.js';

// Plate XVIII, no. 6. The plan gives the concentric circles and twelve
// spouts. The low elevation is inferred to keep the terrace in view.
export const fountainRadius=4.35;
const gravel=20.72+.051, water=.34, lip=1.57;
const point=(r,h,a)=>[r*Math.cos(a),gravel+h,51+r*Math.sin(a)];

function turn(profile,count=48) {
  for(let i=0;i<count;i++) {
    const a=i*TAU/count, b=(i+1)*TAU/count;
    for(let j=1;j<profile.length;j++) {
      const [r,h]=profile[j-1], [s,k,colour]=profile[j];
      quad(point(r,h,a),point(r,h,b),point(s,k,b),point(s,k,a),
        tint(colour,1-.016*((i*7)%3)));
    }
  }
}

// Taper the streams towards the pool. The two ribbons cross so that
// the streams remain visible when viewed along or across a radius.
function jet(angle,path,width) {
  const section=t=>{
    const [r,h]=path(t), w=width*(1-.5*t);
    const [x,y,z]=point(r,h,angle);
    return [[x-w,y,z],[x+w,y,z],[x,y,z-w],[x,y,z+w]];
  };
  let p=section(0);
  for(let i=1;i<=12;i++) {
    const q=section(i/12);
    quad(p[0],p[1],q[1],q[0],0xc6edf0);
    quad(p[2],p[3],q[3],q[2],0xe0faff);
    p=q;
  }
}

export function buildFountain() {
  const cream=0xf1dfbf, stone=0xdac7a5, shade=0xb6a58b;
  // Hollow coping, with the waterline recessed below its inner edge.
  turn([[4.5,-.03],[4.5,.035,shade],[4.29,.06,stone],[4.27,.12,cream],
    [4.21,.15,shade],[4.21,.33,stone],[fountainRadius,.37,shade],
    [fountainRadius,.445,cream],[4.31,.47,cream],[3.93,.47,cream],
    [3.88,.43,stone],[3.88,.21,shade]]);
  ring(0,gravel,51,3.9,water,3.9,0x649d9f,48);

  // Foot, baluster and shallow tazza.
  turn([[.84,.31],[.84,.43,shade],[.75,.48,cream],[.58,.48,stone],
    [.52,.58,stone],[.35,.66,cream],[.45,.8,stone],[.43,.91,cream],
    [.26,1.08,stone],[.26,1.15,shade],[.42,1.19,cream],[.42,1.25,stone],
    [.69,1.29,shade],[1.04,1.41,stone],[1.14,1.51,cream],[1.21,1.52,shade],
    [1.21,lip,cream],[1.12,lip,cream],[1.1,lip-.05,shade]]);
  ring(0,gravel+lip-.06,51,1.13,.05,1.13,0x75b2b3,48);
  ring(0,gravel+lip-.02,51,.14,.13,.075,0x496e61);
  ring(0,gravel+lip+.11,51,.075,.04,.1,0x759382);
  for(let i=0;i<12;i++) {
    const a=i*TAU/12;
    jet(a,t=>[1.12+1.94*t,lip+.32*t-(lip+.32-water)*t*t],.031);
    const [x,y,z]=point(3.06,water,a);
    ring(x,y,z,.27,.009,.19,0x93c3bf,16);
    ring(x,y+.009,z,.136,.047,.041,0xe1f5e8,12);
    if(i%2===0) jet(a,t=>[.043+.37*t,lip+.15+3*t-3.16*t*t],.022);
  }
}
