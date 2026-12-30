import {box,quad,ring,surface,tint} from './mesh.js';
import {walls,openings,columns} from './palacePlan.js';
import {stairWells} from './palaceStairs.js';

// Plate XXXI. The plan is drawn east to the right, south down the sheet.
const point=(e,s,h)=>[s,22+h,-11-e];
const height=4.95, ivory=0xf7ecd4, shadow=0xcbb695, umber=0x78543a;
const use=material=>surface(material,3);

// The painted finishes distinguish the suites along the central passage.
// The same rectangles set the bounds of the individual floor finishes.
const rooms=[
  // [east, south, east, south, distemper, floor, material]
  [-12,-10,-1.25,10,0xe1d7b9,0xb0794b,65], // garden hall
  [-1.25,-10,1.33,10,0xece0c9,0xe5d6ba,64],
  [1.33,-10,13,5.93,0xece0c9,0xe5d6ba,64],
  [1.33,5.93,13,10,0xded9c8,0xc6b395,14],
  [-9,-28,-1.25,-10,0xa2b19c,0x94603a,65], // library and map room
  [-1.25,-28,1.33,-10,0xece0c9,0xdcc9a9,64],
  [1.33,-28,10,-20.8,0xc6c4a6,0xa1754c,65],
  [1.33,-20.8,10,-10,0xece0c9,0xe5d6ba,64],
  [-9,10,-1.25,17.2,0xa6c3cf,0xb38254,65], // Blue room
  [-9,17.2,-1.25,28,0xdcc4a7,0xa8784f,65],
  [-1.25,10,1.33,28,0xece0c9,0xdcc9a9,64],
  [1.33,10,10,21.35,0xc0c2a3,0x9c6b45,65],
  [1.33,21.35,5.57,28,0xe1ddca,0xc6b395,14],
  [5.57,21.35,10,28,0xddcdb1,0xb08357,65],
  [-12,-42,4.79,-36.18,0xc5c5b5,0x98704e,65], // archive
  [4.79,-42,24.95,-36.18,0xe0dbc5,0xc7b599,14],
  [24.95,-42,34,-36.18,0xd9c2b0,0xa9774e,65],
  [-12,-36.18,34,-34.04,0xebe0c8,0xcebea3,14],
  [-12,-34.04,-1.25,-28,0xc5c5b5,0x98704e,65],
  [-1.25,-34.04,1.33,-28,0xece0c9,0xdcc9a9,64],
  [1.33,-34.04,10,-28,0xc5c5b5,0x98704e,65],
  [10,-34.04,34,-28,0xd4d5c3,0xbead93,14],
  [-12,28,-2.18,42,0xd5afa0,0x966039,65], // Count's apartments
  [-2.18,28,-1.25,34,0xd5afa0,0x966039,65],
  [-1.25,28,1.33,34,0xece0c9,0xdcc9a9,64],
  [-2.18,34,1.33,42,0xe1ddca,0xbcab92,14],
  [1.33,28,34,34.04,0xd4d5c3,0xbead93,14],
  [1.33,34.04,34,36.18,0xebe0c8,0xcebea3,14],
  [1.33,36.18,34,42,0xe0dbc5,0xc7b599,14]
];
const contains=([l,t,r,b],e,s)=>e>=l && e<r && s>=t && s<b;
const roomAt=(e,s)=>rooms.find(rect=>contains(rect,e,s));

function slab([l,t,r,b],y,colour) {
  quad(point(l,t,y),point(r,t,y),point(r,b,y),point(l,b,y),colour);
}

// The returns and the main block share a flat ceiling. Keep the stair
// openings exact, including the short private flight over the old wing.
function ceiling([l,t,r,b]) {
  const cut=stairWells.find(([a,c,d,f])=>a<r && c<b && d>l && f>t);
  if(!cut) return slab([l,t,r,b],height,0xfff5df);
  const [a,c,d,f]=cut;
  if(t<c) ceiling([l,t,r,c]);
  if(f<b) ceiling([l,f,r,b]);
  if(l<a) ceiling([l,Math.max(c,t),a,Math.min(f,b)]);
  if(d<r) ceiling([d,Math.max(c,t),r,Math.min(f,b)]);
}

const doorHeight=w=>w>=2.4?3.68:w>=1.64?3.24:w>=1.2?2.85:2.55;

// Line only the exposed faces. Splitting each run at returns prevents a
// partition from having the same colour on both sides of a junction.
function partitions() {
  const blocks=walls.map(rect=>[...rect,0]);
  for(const [e,s,axis,w,d] of openings) {
    const a=(axis==='E'?w:d)/2,b=(axis==='E'?d:w)/2;
    blocks.push([e-a,s-b,e+a,s+b,doorHeight(w)]);
  }
  for(const wall of blocks) for(const axis of [0,1]) for(const sign of [-1,1]) {
    const other=1-axis, from=wall[axis], to=wall[axis+2];
    const edge=wall[other+(sign===1?2:0)], test=edge+sign*.003;
    const adjacent=blocks.filter(r=>r[other]<test && test<r[other+2] &&
      r[axis]<to && r[axis+2]>from);
    let start=from;
    adjacent.sort((a,b)=>a[axis]-b[axis]);
    for(const r of adjacent) {
      if(r[axis]>start+.0001) face(start,r[axis]);
      start=Math.max(start,r[axis+2]);
    }
    if(to>start+.0001) face(start,to);

    function face(a,b) {
      const mid=(a+b)/2, room=axis===0?roomAt(mid,test):roomAt(test,mid);
      if(!room) return;
      // Mitre a projecting moulding where the wall turns away from the room.
      const convex=u=>!blocks.some(r=>r[axis]<u && r[axis+2]>u &&
        r[other]<edge-sign*.001 && r[other+2]>edge-sign*.001);
      const left=convex(a-.001)?-1:0, right=convex(b+.001)?1:0;
      const p=(u,h,t)=>{
        const v=u+(u===a?left:right)*t;
        return axis===0?point(v,edge+sign*t,h):point(edge+sign*t,v,h);
      };
      const strip=(h,t,k,v,col)=>quad(p(a,h,t),p(b,h,t),p(b,k,v),p(a,k,v),col);
      const paint=room[4], skirting=room[6]===65?umber:0xa29480;
      use(0);
      if(!wall[4]) {
        strip(0,.034,.19,.034,skirting);
        strip(.19,.034,.23,0,tint(skirting,1.23));
        strip(.23,0,1.04,0,tint(paint,.9));
        strip(1.04,0,1.06,.038,shadow);
        strip(1.06,.038,1.116,.038,ivory);
        strip(1.116,.038,1.14,0,ivory);
      }
      strip(wall[4]||1.14,0,4.66,0,paint);
      strip(4.66,0,4.71,.05,shadow);
      strip(4.71,.05,4.8,.05,ivory);
      strip(4.8,.05,4.89,.18,0xe6d6b7);
      strip(4.89,.18,height,.18,ivory);
    }
  }
}

// Cases stand open, with lined reveals the full thickness of the wall.
function doorway(e,s,axis,w,d) {
  const h=doorHeight(w), wide=w>=1.64, r=w/2, band=wide?.165:.108;
  const oak=w<1.64 && (s< -10 || s>27), paint=oak?0x8f6647:ivory;
  const shade=oak?0x583d2e:shadow;
  const block=(u,y,t,width,rise,depth,col)=>{
    if(axis==='S') box(...point(e+t,s+u,y),width,rise,depth,col);
    else box(...point(e+u,s+t,y),depth,rise,width,col);
  };
  use(oak?61:0);
  for(const side of [-1,1]) {
    block(side*(r+.5*band-.02),0,0,band,h,d+.112,paint);
    block(side*(r+.018),0,0,.035,h,d+.14,shade);
    block(side*(r+band-.021),0,0,.036,h,d+.148,paint);
    block(side*(r+.5*band-.02),0,0,band+.036,.265,d+.17,shade);
  }
  block(0,h,0,w+band*2,band,d+.13,paint);
  block(0,h+band,0,w+band*2+.056,.046,d+.172,shade);
  if(wide) {
    block(0,h+band+.046,0,w+band*2+.15,.078,d+.25,ivory);
    block(0,h+band+.124,0,w+band*2+.2,.032,d+.29,shadow);
  }
  use(61);
  block(0,0,0,w,.017,d+.01,umber);
}

function column(e,s) {
  use(16);
  const plinth=(h,w,rise,col)=>box(...point(e,s,h),w,rise,w,col);
  const turn=(h,r,rise,top,col)=>ring(...point(e,s,h),r,rise,top,col,16);
  plinth(0,.82,.16,shadow);
  plinth(.16,.74,.39,ivory);
  plinth(.55,.8,.11,shadow);
  turn(.66,.38,.09,.38,ivory);
  turn(.75,.38,.12,.293,shadow);
  turn(.87,.293,3.48,.252,0xe8d8b6);
  turn(4.35,.268,.08,.268,shadow);
  turn(4.43,.268,.24,.39,ivory);
  plinth(4.67,.8,.12,shadow);
  plinth(4.79,.91,.16,ivory);
}

export function buildPalaceRooms() {
  for(const room of rooms) {
    use(room[6]);
    slab(room,0,room[5]);
    use(0);
    ceiling(room);
  }
  partitions();
  for(const opening of openings) doorway(...opening);
  for(const pier of columns) column(...pier);
  surface(0);
}

// Diagonal paving in the entrance hall and close-set oak parquet elsewhere.
// The paired borders and two compass flowers follow the garden hall plan.
export const palaceFloorGLSL=`
  vec2 q=vec2(-11.-pos.z,pos.x);
  if(type==64.) {
    vec2 tiles=vec2(q.x+q.y,q.x-q.y)/.84;
    vec2 edge=abs(fract(tiles)-.5);
    float joint=smoothstep(.484,.499,max(edge.x,edge.y));
    float check=mod(floor(tiles.x)+floor(tiles.y),2.);
    float fade=1.-smoothstep(.12,.6,max(fwidth(tiles.x),fwidth(tiles.y)));
    base*=1.-mix(.18,.36*check+.16*joint,fade);
    base+=.048*tex+.06*(noise(floor(tiles)+.5)-.5);
  } else {
    vec2 block=q/.72;
    bool crosswise=mod(floor(block.x)+floor(block.y),2.)>0.;
    vec2 plank=(crosswise?block.yx:block)*vec2(1.,6.);
    vec2 edge=abs(fract(plank)-.5);
    float joint=smoothstep(.46,.5,max(edge.x,edge.y));
    float fade=1.-smoothstep(.07,.6,max(fwidth(block.x),fwidth(block.y))*6.);
    float grain=noise(plank*vec2(2.,14.))-.5;
    base+=vec3(1.,.69,.4)*(.04*tex+fade*(.13*grain-.09*joint+.1*(noise(floor(plank)+.5)-.5)));
    if(abs(q.y)<10. && q.x< -1.25) {
      vec2 p=vec2(q.x+6.17,abs(q.y));
      float border=min(4.23-abs(p.x),9.23-p.y);
      if(abs(border)<.056 || abs(border-.29)<.025) base*=.55;
      p+=vec2(.06,-5.43);
      float radius=length(p);
      if(abs(radius-1.78)<.032) base*=.56;
      vec2 petal=abs(p);
      if(max(petal.x,petal.y)+4.*min(petal.x,petal.y)<.92)
        base*=p.x*p.y>0.?1.29:.54;
    }
  }
`;
