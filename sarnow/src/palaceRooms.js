import {sideWells,mainWell} from './schemePlan.js';
import {extensionFinishes} from './stateApartments.js';
import {sash} from './palaceSash.js';
import {wallSilk} from './jozefLight.js';
import {palaceFloor} from './palaceThresholds.js';
import {libraryWell} from './libraryGallery.js';
import {box,quad,ring,surface,tint} from './mesh.js';
import {groundPlan} from './palacePlan.js';
import {stairWells,storey} from './palaceStairs.js';

const ivory=0xf7ecd4, shadow=0xcbb695, umber=0x78543a;
const use=material=>surface(material,3);

// The painted finishes distinguish the suites along the central passage.
// The same rectangles set the bounds of the individual floor finishes.
const groundFinishes=[
  ...extensionFinishes(false),
  // [east, south, east, south, distemper, floor, material]
  [-12,-10,-1.25,10,0xe1d7b9,0xb0794b,65], // garden hall
  [-1.25,-10,1.33,10,0xece0c9,0xe5d6ba,64],
  [1.33,-10,13,5.93,0xece0c9,0xe5d6ba,64],
  [1.33,5.93,13,10,0xded9c8,0xc6b395,14],
  [-9,-20.8,-1.25,-10,0x9da996,0x926246,65,0x737d6b], // library
  [-9,-28,-1.25,-20.8,0xc4bdaa,0x9b7050,65,0xa59e8b], // map room
  [-1.25,-28,1.33,-10,0xece0c9,0xdcc9a9,64],
  [1.33,-28,10,-20.8,0xc6c4a6,0xa1754c,65],
  [1.33,-20.8,10,-10,0xece0c9,0xe5d6ba,64],
  [-9,10,-1.25,17.2,0x99b5c3,0xb38254,65,0xc4cac1], // Blue room
  [-9,17.2,-1.25,28,0xdcc4a7,0xa8784f,65],
  [-1.25,10,1.33,28,0xece0c9,0xdcc9a9,64],
  [1.33,10,10,21.35,0xc0c2a3,0x9c6b45,65],
  [1.33,21.35,5.57,28,0xe1ddca,0xc6b395,14],
  [5.57,21.35,10,28,0xddcdb1,0xb08357,65],
  [-12,-62,4.79,-56.18,0xc5c5b5,0x98704e,65], // archive
  [4.79,-62,24.95,-56.18,0xe0dbc5,0xc7b599,14],
  [24.95,-62,34,-56.18,0xd9c2b0,0xa9774e,65],
  [-12,-56.18,34,-54.04,0xebe0c8,0xcebea3,14],
  [-12,-54.04,-1.25,-48,0xc5c5b5,0x98704e,65],
  [-1.25,-54.04,1.33,-48,0xece0c9,0xdcc9a9,64],
  [1.33,-54.04,10,-48,0xc5c5b5,0x98704e,65],
  [10,-54.04,34,-48,0xd4d5c3,0xbead93,14],
  [-12,48,-2.18,62,0xd5afa0,0x966039,65], // Count's apartments
  [-2.18,48,-1.25,54,0xd5afa0,0x966039,65],
  [-1.25,48,1.33,54,0xece0c9,0xdcc9a9,64],
  [-2.18,54,1.33,62,0xe1ddca,0xbcab92,14],
  [1.33,48,34,54.04,0xd4d5c3,0xbead93,14],
  [1.33,54.04,34,56.18,0xebe0c8,0xcebea3,14],
  [1.33,56.18,34,62,0xe0dbc5,0xc7b599,14]
];
// Plate XXXII. Keep the saloon and anteroom distinct from the rooms
// of the two wings. Finishes are provisional, like those below.
const firstFinishes=[
  ...extensionFinishes(true),
  [-12,-10,-1.25,10,0xc2cfc0,0xb98452,65],
  [-1.25,-28,1.33,28,0xf3e6d0,0xe2cba9,64],
  [1.33,-10,13,5.93,0xf0dfbf,0xbc8857,65],
  [1.33,5.93,13,10,0xe5cbb7,0xad764d,65],
  [-9,-28,-1.25,-20.8,0xded6c0,0xa97f59,65],
  [-9,-20.8,-1.25,-10,0x9da996,0x926246,65,0x737d6b],
  [1.33,-28,10,-20.8,0xd4bdb2,0xae7854,65],
  [1.33,-20.8,10,-10,0xf0dfbf,0xe2cba9,64],
  [-9,10,-1.25,17.2,0xe5c2bd,0xbc8659,65],
  [-9,17.2,-1.25,20.79,0xf1dfaf,0xc99362,65],
  [-9,20.79,-1.25,28,0xd1c6d0,0xb57d50,65],
  [1.33,10,10,21.35,0xb7c5b9,0x9a603c,65],
  [1.33,21.35,10,28,0xe3dbc3,0xcbb897,14],
  // Lake cabinet and north bedchamber.
  [-12,-58,-7.32,-54.04,0xc1c9b7,0xa67550,65,0xa1ac97],
  [-12,-62,0.1,-58,0xe0d7c3,0xa67550,65,0xc5bfa7],
  [0.1,-62,4.79,-56.18,0xb9c2ae,0xa07653,65,0xa5ae98],
  [-7.32,-58,-3.32,-56.06,0xdcd6c6,0xaa805c,65,0xbcb9a8],
  [-7.32,-56.06,-4.73,-54.04,0xdcd6c6,0xaa805c,65,0xbcb9a8],
  [-4.73,-56.06,-3.32,-54.04,0xd9e0d7,0xd4c5ad,64],
  [-3.32,-58,0.1,-56.18,0xe2dccb,0xaa805c,65],
  [-3.32,-56.18,-1.25,-54.04,0xe2dccb,0xaa805c,65],
  [4.79,-62,13.05,-56.18,0xe5dbc7,0xcab995,14],
  [13.05,-62,34,-56.18,0xb9c5cc,0x975d39,65],
  [-1.25,-56.18,34,-54.04,0xeee2cb,0xcab995,14],
  [-12,-54.04,-1.25,-48,0xbbcbc9,0xad784a,65,0x9baea9],
  [-1.25,-54.04,4.41,-49.99,0xd3c8ad,0xad784a,65],
  [-1.25,-49.99,1.33,-48,0xd3c8ad,0xad784a,65],
  [1.33,-49.99,4.41,-48,0xdcd5bc,0xb38861,65],
  [4.41,-54.04,13.66,-48,0xdcd5bc,0xb38861,65],
  [13.66,-54.04,21.55,-48,0xc6b69d,0x915d3c,65],
  [21.55,-54.04,34,-48,0xd6d9c9,0xa87a55,65],
  [-12,48,-1.25,54,0xe8c8c2,0xb78053,65],
  [-1.25,48,10,54,0xe8dfcc,0xcdb896,14],
  [-12,54,-6.44,62,0xcddcdc,0xe1d1b9,64],
  [-6.44,54,0.64,62,0xe6ced0,0xb07c52,65],
  [0.64,54,10,54.04,0xe8dfcc,0xcdb896,14],
  [10,48,17.71,54.04,0xc4c9b3,0xb68760,65],
  [17.71,48,21.77,54.04,0xe3dac3,0xcab995,14],
  [21.77,48,34,54.04,0xc9cebc,0xa7764d,65],
  [0.64,54.04,34,56.18,0xeee2cb,0xcab995,14],
  [0.64,56.18,21.28,62,0xe5dbc7,0xcab995,14],
  [21.28,56.18,34,62,0xe7d5aa,0xb58355,65]
];
const contains=([l,t,r,b],e,s)=>e>=l && e<r && s>=t && s<b;

export const doorHeight=(w,upper=false)=>(w>=2.4?3.68:w>=1.64?3.24:w>=1.2?2.85:2.55)+(upper && w>=1.64?.42:0);

export function buildPalaceRooms(plan=groundPlan) {
  const {walls,openings,columns,upper}=plan;
  const rooms=plan.finishes??(upper?firstFinishes:groundFinishes);
  const attic=plan.level===2,height=attic?2.86:upper?5.6:4.95;
  const headroom=w=>attic?2.35:doorHeight(w,upper);
  const point=(e,s,h)=>[s,palaceFloor+(attic?11.4:upper?storey:0)+h,-11-e];
  const roomAt=(e,s)=>rooms.find(rect=>contains(rect,e,s));

  function slab([l,t,r,b],y,colour) {
    quad(point(l,t,y),point(r,t,y),point(r,b,y),point(l,b,y),colour);
  }

  // The returns and the main block share a flat ceiling. Keep the stair
  // openings exact, including the short private flight over the old wing.
  const wells=[...stairWells,libraryWell];
  // The enclosed hand lift pierces only the pantry ceiling and floor above.
  const sharedWells=[mainWell,...sideWells,[23.30,52.34,24.28,53.58]];
  function pierced([l,t,r,b],y,colour) {
    // Only B and C continue below the ground floor and into the roof.
    const all=upper?y===0:y===height;
    const holes=plan.finishes ? (attic?(y===0?sideWells:[]):all?sharedWells:upper?[...sideWells,[-11,-45.8,-2.5,-23]]:sideWells.filter((_,i)=>i%2===0)) : wells;
    const cut=holes.find(([a,c,d,f],i)=>(plan.finishes || all || i===1 || i===2) && a<r && c<b && d>l && f>t);
    if(!cut) return slab([l,t,r,b],y,colour);
    const [a,c,d,f]=cut;
    if(t<c) pierced([l,t,r,c],y,colour);
    if(f<b) pierced([l,f,r,b],y,colour);
    if(l<a) pierced([l,Math.max(c,t),a,Math.min(f,b)],y,colour);
    if(d<r) pierced([d,Math.max(c,t),r,Math.min(f,b)],y,colour);
  }

  // Line only the exposed faces. Splitting each run at returns prevents a
  // partition from having the same colour on both sides of a junction.
  const cuts=[...plan.windows,...plan.outerDoors].map(([e,s,side,w])=>{
    const axis=Number(side==='W'||side==='E'), sign='WN'.includes(side)?1:-1;
    const u=axis?s:e, edge=(axis?e:s)+sign*plan.thickness;
    const door=plan.outerDoors.some(([x,y])=>x===e && y===s);
    const {sill,head:high,loggia}=door?{sill:0,head:s===0?4.32:3.44}:attic?{sill:1.04,head:2.39}:sash([e,s,side,w],upper);
    return {axis,edge,l:u-w/2,r:u+w/2,low:loggia?0:sill,high};
  });
  cuts.sort((a,b)=>a.l-b.l);
  function partitions() {
    const blocks=walls.map(rect=>[...rect,0]);
    for(const [e,s,axis,w,d] of openings) {
      const a=(axis==='E'?w:d)/2,b=(axis==='E'?d:w)/2;
      blocks.push([e-a,s-b,e+a,s+b,headroom(w)]);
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
        const windows=cuts.filter(q=>q.axis===axis && Math.abs(q.edge-edge)<.0001 && q.l<b && q.r>a);
        function strip(h,t,k,v,col) {
          function draw(l,r,y,z) {
            if(l>=r || y>z) return;
            const offset=u=>h===k?t:t+(v-t)*(u-h)/(k-h);
            const low=offset(y),high=h===k?v:offset(z);
            quad(p(l,y,low),p(r,y,low),p(r,z,high),p(l,z,high),col);
          }
          let at=a;
          for(const q of windows) {
            if(k<=q.low || h>=q.high) continue;
            draw(at,Math.min(q.l,b),h,k);
            if(h<q.low) draw(Math.max(a,q.l),Math.min(q.r,b),h,q.low);
            if(k>q.high) draw(Math.max(a,q.l),Math.min(q.r,b),q.high,k);
            at=Math.max(at,q.r);
          }
          draw(at,b,h,k);
        }
        if(room[8]===true) {
          // Full-height oak, with rails stopped at door heads and panels
          // dimensioned from each actual pier, leaving the glazing clear.
          const foot=wall[4]||0;
          use(61);
          strip(foot,0,height,0,room[4]);
          if(!foot){
            strip(0,.035,.176,.035,0x39241b);
            strip(.176,.035,.21,0,0x915d39);
            strip(.992,0,1.017,.046,0x41281c);
            strip(1.017,.046,1.061,.046,0x966139);
            strip(1.061,.046,1.08,0,0x69442a);
          }
          const band=(l,r,y,h)=>{
            if(r-l<.35 || h-y<.29)return;
            const n=Math.max(1,Math.round((r-l)/1.06));
            for(let i=0;i<n;i++) {
              const x=l+i*(r-l)/n+.055,z=l+(i+1)*(r-l)/n-.055;
              const rect=(m,t)=>[p(x+m,y+m,t),p(z-m,y+m,t),p(z-m,h-m,t),p(x+m,h-m,t)];
              let row=rect(0,.003);
              for(const [m,t,c] of [[.029,.028,0x986539],[.052,.028,0x6a4029],[.083,.008,0x39241b]]){
                const next=rect(m,t);
                for(let j=0;j<4;j++)quad(row[j],row[(j+1)%4],next[(j+1)%4],next[j],c);
                row=next;
              }
              quad(...row,i%2?0x72462a:0x774a2f);
            }
          };
          if(!foot)band(a,b,.25,.954);
          let edgeAt=a;
          const pier=(l,r)=>{
            if(upper && !foot) {
              band(l,r,1.16,3.97);
              band(l,r,4.05,height-.285);
            }else band(l,r,Math.max(foot+.15,1.155),height-.25);
          };
          for(const q of windows){
            pier(edgeAt,Math.min(q.l-.07,b));
            band(Math.max(q.l,a),Math.min(q.r,b),q.high+.12,height-.25);
            edgeAt=Math.max(edgeAt,q.r+.07);
          }
          pier(edgeAt,b);
          strip(height-.215,0,height-.16,.076,0x43271b);
          strip(height-.16,.076,height-.144,.076,0xbb8846);
          strip(height-.144,.076,height-.06,.147,0x835231);
          strip(height-.06,.147,height,.147,0x3b251c);
          return;
        }
        const paint=room[4], skirting=room[6]===65?umber:0xa29480;
        use(0);
        // A single tall wall at the state stair. The ordinary cornice
        // and skirting would project across the returning flights.
        const well=!plan.finishes && axis===1 && mid< -13 && mid> -20.8 &&
          ((edge>9 && edge<9.4 && sign<0) || (edge>1.45 && edge<1.6 && sign>0));
        if(well && upper) {
          strip(0,0,1.14,0,paint);
        } else if(!wall[4]) {
          strip(0,.034,.19,.034,skirting);
          strip(.19,.034,.23,0,tint(skirting,1.23));
          const dado=room[7];
          strip(.23,0,1.04,0,dado??tint(paint,.9));
          if(dado && b-a>.59) {
            // Recessed panels fitted between the cases, clear of every sill.
            const count=Math.max(1,Math.round((b-a-.24)/.93)),step=(b-a-.24)/count;
            for(let i=0;i<count;i++) {
              const l=a+.12+i*step,r=l+step;
              // A French casement drops below the dado to the terrace floor.
              if(windows.some(q=>q.low<1.04 && q.l<r && q.r>l))continue;
              const panel=(inset,d)=>[p(l+inset,.29+inset,d),p(r-inset,.29+inset,d),
                p(r-inset,.98-inset,d),p(l+inset,.98-inset,d)];
              const outside=panel(.038,.003),bead=panel(.054,.022),inside=panel(.078,.008);
              for(let j=0;j<4;j++) {
                const k=(j+1)%4;
                quad(outside[j],outside[k],bead[k],bead[j],tint(dado,[.78,.92,1.11,1.02][j]));
                quad(bead[j],bead[k],inside[k],inside[j],tint(dado,[1.08,1,.81,.94][j]));
              }
              quad(...inside,tint(dado,.97));
            }
          }
          strip(1.04,0,1.06,.038,shadow);
          strip(1.06,.038,1.116,.038,ivory);
          strip(1.116,.038,1.14,0,ivory);
        }
        if(well && !upper) {
          strip(wall[4]||1.14,0,height,0,paint);
          return;
        }
        if(room[7]) use(wallSilk);
        strip(wall[4]||1.14,0,height-.29,0,paint);
        use(0);
        if(upper && room[6]===65) {
          strip(height-.55,0,height-.53,.035,shadow);
          strip(height-.53,.035,height-.48,.035,ivory);
          strip(height-.48,.035,height-.46,0,0xb28a47);
        }
        strip(height-.29,0,height-.24,.05,shadow);
        strip(height-.24,.05,height-.15,.05,ivory);
        strip(height-.15,.05,height-.06,.18,0xe6d6b7);
        strip(height-.06,.18,height,.18,ivory);
        // The lower cornice can be seen from above inside each well.
        if(!upper) strip(height,.18,height+.004,0,ivory);
      }
    }
  }

  // Cases are built separately from the leaves, with lined reveals the full thickness of the wall.
  function doorway(e,s,axis,w,d) {
    const h=headroom(w), wide=w>=1.64, r=w/2, band=wide?.165:.108;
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
    // Run the moulding round both faces of the opening with mitred heads.
    // The stopped ends land on the plinths, outside the leaf sweep.
    for(const face of [-1,1]) {
      const line=(u,y,t)=>axis==='S'?point(e+face*(d/2+t),s+u,y):point(e+u,s+face*(d/2+t),y);
      let last;
      for(const [offset,t,c] of [[.039,.074,shade],[.046,.086,paint],
          [band-.048,.086,oak?0x996747:0xe3d1ae],[band-.039,.075,shade]]) {
        const x=r+offset;
        const row=[line(-x,.265,t),line(-x,h+offset,t),line(x,h+offset,t),line(x,.265,t)];
        if(last) for(let j=0;j<3;j++) quad(last[j],last[j+1],row[j+1],row[j],c);
        last=row;
      }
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
    turn(.87,.293,height-1.47,.252,0xe8d8b6);
    turn(height-.60,.268,.08,.268,shadow);
    turn(height-.52,.268,.24,.39,ivory);
    plinth(height-.28,.8,.12,shadow);
    plinth(height-.16,.91,.16,ivory);
  }

  for(const room of rooms) {
    use(room[6]);
    pierced(room,0,room[5]);
    use(0);
    pierced(room,height,0xfff5df);
  }
  if(!upper&&!plan.finishes) {
    // Line the slab edge all round the double-height opening.
    const [l,t,r,b]=libraryWell;
    use(61);
    for(const [e,s,w,d] of [[l-.09,(t+b)/2,.18,b-t],[r+.09,(t+b)/2,.18,b-t],
      [(l+r)/2,t-.09,r-l,.18],[(l+r)/2,b+.09,r-l,.18]])
      box(...point(e,s,height),d,storey-height,w,umber);
    box(...point(l+.065,(t+b)/2,height),b-t,.086,.13,ivory);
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
    if(upper && abs(q.y)<17. && q.x<2. && q.x> -13.5) {
      vec2 p=vec2(q.x+5.75,abs(q.y));
      float border=min(6.98-abs(p.x),16.23-p.y);
      if(abs(border)<.056 || abs(border-.29)<.025) base*=.55;
      p+=vec2(-.12,-5.43);
      float radius=length(p);
      // Walnut stringing with pale maple inlay. Filter the fine lines
      // along the enfilade so that distant circles remain continuous.
      float aa=max(.003,.6*fwidth(radius));
      float fillet=min(abs(radius-1.78)-.032,abs(radius-1.65)-.013);
      base*=.53+.47*smoothstep(-aa,aa,fillet);
      if(radius<1.58) {
        vec2 petal=abs(p);
        vec2 diagonal=abs(vec2(p.x-p.y,p.x+p.y))*.7071;
        if(max(diagonal.x,diagonal.y)+3.3*min(diagonal.x,diagonal.y)<.83)
          base*=p.x*p.x>p.y*p.y?1.25:.63;
        if(max(petal.x,petal.y)+4.*min(petal.x,petal.y)<1.28)
          base*=p.x*p.y>0.?1.27:.52;
        if(radius<.136) base*=radius<.095?1.35:.49;
      }
    }
  }
`;
