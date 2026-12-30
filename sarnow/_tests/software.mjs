import assert from 'node:assert/strict';
import {raster} from '../src/raster.js';

const width=9,height=7,centre=3*width+4;
const pixels=new Uint32Array(width*height);
const {draw,begin,depth,print}=raster(width,height,pixels);
function reset() {
  pixels.fill(0);
  begin(4);
}
// Define fixtures by projected pixel centre, with depth in metres.
const point=(x,y,z=1)=>[(x-4)*z/4,(3-y)*z/4,z];
const face=(a,b,c,colour=1)=>draw([...a,...b,...c],colour);
const count=()=>pixels.reduce((n,c)=>n+Number(c!==0),0);

// Opposite windings, horizontal edges and a diagonal through pixel centres.
// Neither a gap nor an overlap may occur where the two floor flags meet.
const a=point(1,0),b=point(7,0),c=point(7,6),d=point(1,6);
reset();
face(a,b,c);
const first=pixels.slice();
reset();
face(d,c,a);
for(let y=0;y<height;y++) for(let x=0;x<width;x++) {
  const i=y*width+x;
  assert.equal(first[i]+pixels[i],Number(y<6 && x>=1 && x<7),`shared edge at ${x},${y}`);
}

// At x=4 the sloping surface has reciprocal depth .625, ahead of a
// panel at 2 m. At x=2 the panel hides it. Submission order is immaterial.
const slope=()=>face(point(0,0,4),point(8,0,1),point(0,8,4),1);
const panel=()=>face(point(0,0,2),point(8,0,2),point(0,8,2),2);
for(const order of [[slope,panel],[panel,slope]]) {
  reset();
  for(const paint of order) paint();
  assert.equal(depth[centre],.625);
  assert.equal(pixels[centre],1);
  assert.equal(depth[centre-2],.5);
  assert.equal(pixels[centre-2],2);
}
begin(4);
assert(depth.every(d=>d===0));

// Independently construct the near-plane intersections. From z=0 to
// z=.24 each is exactly halfway along the edge. Exercise both clip cases.
const left=[-.18,-.12,.24],right=[.18,-.12,.24],tip=[0,.12,0];
const nearLeft=[-.09,0,.12],nearRight=[.09,0,.12];
function clipped(actual,expected) {
  reset();
  actual();
  assert(count()>0 && count()<pixels.length);
  const result=depth.slice();
  assert(result.every(d=>Number.isFinite(d) && d>=0 && d<=1/.12+1e-6));
  reset();
  expected();
  for(let i=0;i<depth.length;i++)
    assert(Math.abs(result[i]-depth[i])<1e-5,`clipping at pixel ${i}`);
}
clipped(()=>face(left,right,tip),()=>{
  face(left,right,nearRight);
  face(left,nearRight,nearLeft);
});
clipped(()=>face([-.18,-.12,0],[.18,-.12,0],[0,.12,.24]),
  ()=>face(nearLeft,nearRight,[0,.12,.24]));

// Behind the eye, between the eye and the near plane, outside the viewport,
// or edge-on. No rejected triangle may affect a later draw.
reset();
for(const z of [-1,0,.1]) face(point(0,0,z),point(8,0,z),point(4,6,z));
face(a,a,a);
face(a,point(4,3),c);
face(point(-8,-4),point(-1,2),point(-1,8));
face(point(10,1),point(12,8),point(16,-4));
assert.equal(count(),0);
assert(depth.every(d=>d===0));
face(point(-200,-200),point(250,-200),point(4,250));
assert.equal(count(),pixels.length);
assert(depth.every(d=>d===1));

// A four-texel sheet at a grazing angle. Halfway across the projected
// triangle the near edge supplies four fifths of the texture coordinate.
const plate={width:4,height:1,data:new Uint8Array(16)};
for(let i=0;i<4;i++) plate.data[4*i]=40+i*42;
const uv=new Uint8Array(60);
uv[36]=255;
reset();
print([...point(0,0,4),...point(8,0,1),...point(0,8,4)],uv,0,plate,1);
assert.equal(pixels[centre]&255,166);
assert.equal(pixels[centre-3]&255,82);
assert.equal(depth[centre],.625);
panel();
assert.equal(pixels[centre]&255,166);
assert.equal(pixels[centre-3],2);
// A plain, closer face must no longer sample the plate.
face(a,b,c,3);face(d,c,a,3);
assert.equal(pixels[centre],3);

console.log('Software projection, shared edges, occlusion and camera clipping passed.');
