import {palaceFloor} from './palaceThresholds.js';
import {box,quad,ring,surface} from './mesh.js';
import {atticRise,backWells,cellarRise,climbs} from './backStairPlan.js';

const plaster=0xd6ceb9, iron=0x423d36, oak=0x895737, walnut=0x573824, brass=0xb88847;
const stone=0xb8aa94, limestone=0xd7c9b3;

function buildWell({side,east,length,run,lanes,inner,outer},short=false) {
  const centre=(inner+outer)/2, width=outer-inner;
  const p=(u,v,y)=>[side*v,palaceFloor+y,u-11-east];
  const block=(u,v,y,d,w,h,c)=>box(...p(u,v,y),w,h,d,c);

  // The grating covers only the blind side of the last landing. At the
  // intervening landings both flights must be open, one up and one down.
  const guardEnd=lanes[0][1];
  block(-.05,(inner+guardEnd)/2,atticRise,.108,guardEnd-inner,.084,oak);
  for(let i=0;i<=11;i++) block(-.05,inner+.04+(guardEnd-inner-.08)*i/11,
    atticRise+.084,.042,.042,.874,walnut);
  block(-.05,(inner+guardEnd)/2,atticRise+.958,.106,guardEnd-inner,.074,oak);

  // A boarded store closes the bottom of the outer return. The actual
  // cellar route occupies this side one storey higher.
  if(!short) {
  const [left,right]=lanes[1], middle=(left+right)/2;
  block(.08,(left+outer)/2,cellarRise,.16,outer-left,4,plaster);
  block(run/2,left+.04,cellarRise,run,.08,1.87,plaster);
  quad(p(0,left,cellarRise+1.87),p(run,left,cellarRise+1.87),
    p(run,left,cellarRise+1.94),p(0,left,-.20),plaster);
  surface(61,3);
  block(-.025,middle,cellarRise,.068,1.39,2.15,walnut);
  for(let i=-3;i<=3;i++) block(-.068,middle+i*.17,cellarRise,.035,.164,2.06,oak);
  surface(0,3);
  for(const h of [.39,1.7]) {
    block(-.098,middle-.175,cellarRise+h,.033,.866,.06,iron);
    for(const v of [-.46,-.13,.17]) block(-.123,middle+v,cellarRise+h+.018,.016,.023,.023,brass);
  }
  block(-.099,middle+.43,cellarRise+.92,.057,.107,.2,iron);
  block(-.145,middle+.385,cellarRise+1,.066,.188,.044,brass);
  }

  for(const [low,high,count,soffit] of short?climbs.slice(1):climbs) {
    const timber=high===atticRise;
    const half=(high-low)/2, landing=low+half;
    const tread=timber?0xb28256:high===0?0xb7a48a:limestone;
    const riser=timber?oak:high===0?0x92836f:stone;
    const going=run/count, rise=half/count;
    // Face the cut slab edges without adding a floor through the well.
    for(const u of [-.04,length+.04]) block(u,centre,soffit,.08,width,high-soffit,plaster);
    for(const v of [inner-.04,outer+.04]) block(length/2,v,soffit,length,.08,high-soffit,plaster);

    // A thin landing and sloping soffits leave headroom for all flights below.
    const mid=(run+length)/2;
    block(mid,centre,landing-.259,length-run,width,.201,timber?walnut:plaster);
    block(mid,centre,landing-.058,length-run,width,.058,tread);
    block(run+.078,centre,landing-.321,.152,width,.098,timber?oak:stone);
    // Stone landings between the two principal floors have a narrow
    // contrasting border. Leave the cellar and attic timberwork plain.
    if(low===0){
      const dye=side<0?0x47645e:0x874f41;
      for(const d of [.12,.199]){
        for(const u of [run+d,length-d])block(u,centre,landing+.001,.024,width-2*d,.003,dye);
        for(const v of [inner+d,outer-d])block(mid,v,landing+.001,length-run-2*d,.024,.003,dye);
      }
      for(const a of [-1,0,1]){
        const v=centre+a*.84;
        quad(p(mid-.18,v,landing+.005),p(mid,v+.18,landing+.005),
          p(mid+.18,v,landing+.005),p(mid,v-.18,landing+.005),dye);
      }
    }
    // A hooded oil lamp on the west wall marks the turn in the stair.
    const v=(lanes[0][1]+lanes[1][0])/2;
    block(length,v,landing+1.94,.18,.133,.374,iron);
    block(length-.157,v,landing+2.012,.27,.05,.053,iron);
    const turn=(y,r,h,t,c)=>ring(...p(length-.25,v,landing+.5+y),r,h,t,c,8);
    turn(1.565,.062,.093,.135,brass);
    surface(100,3);
    turn(1.658,.116,.278,.139,0xffe7b5);
    surface(0,3);
    turn(1.936,.159,.099,.048,iron);
    turn(2.035,.052,.08,.052,brass);
    for(const edge of [-.115,.115]) block(length-.25,v+edge,landing+2.146,.027,.023,.31,iron);

    for(const [j,[a,b]] of lanes.entries()) {
      const base=j?landing:low, c=(a+b)/2, w=b-a;
      const edge=j?a+.054:b-.054;
      const at=t=>j?run-t:t;

      // Extrude a rectangular section along the pitch of each flight.
      function slope(v,y,breadth,h,col) {
        const end=t=>{
          const u=at(t), k=base+y+half*t/run, l=v-breadth/2,r=v+breadth/2;
          return [p(u,l,k),p(u,r,k),p(u,r,k+h),p(u,l,k+h)];
        };
        const from=end(0),to=end(run);
        for(let i=0;i<4;i++) {
          const k=(i+1)%4;
          quad(from[i],from[k],to[k],to[i],col);
        }
        quad(...from,col);
        quad(...to,col);
      }
      slope(c,-.235,w,.235,timber?walnut:plaster);
      // Close the narrow margin between the steps and the masonry.
      const from=j?b:inner, to=j?outer:a;
      slope((from+to)/2,-.234,to-from,.428,riser);
      slope(edge,-.107,.117,.31,riser);
      slope(edge,.914,.092,.076,walnut);
      slope(edge,.99,.063,.019,oak);
      if(low===0){
        slope(edge,.896,.064,.018,brass);
        slope(edge,.102,.126,.035,limestone);
      }
      for(let i=0;i<count;i++) {
        const t=(i+.5)*going, u=at(t), y=base+i*rise;
        block(u,c,y-.069,going,w,rise+.021,riser);
        block(at(t-.014),c,y+rise-.048,going+.028,w+.01,.048,tread);
        if(low===0){
          const face=at(t-going/2-.015);
          quad(p(face,a,y+rise-.04),p(face,b,y+rise-.04),
            p(face,b,y+rise-.026),p(face,a,y+rise-.026),stone);
          if(i%2===0)ring(...p(u,edge,y+rise+.387),.039,.029,.037,brass,6,1,false);
        }
        block(u,edge,y+rise,.036,.036,.881,timber?walnut:iron);
        block(u,edge,y+rise+.416,.053,.053,.091,timber?oak:iron);
      }
      for(const t of [0,run]) {
        const u=at(t), y=base+(t?half:0);
        block(u,edge,y,.112,.112,1.06,walnut);
        block(u,edge,y,.139,.139,.171,riser);
        block(u,edge,y+1.022,.147,.147,.062,oak);
        ring(...p(u,edge,y+1.084),.063,.078,.028,high===0?iron:brass,8);
      }
    }
  }
}

export function buildBackStairs(short=false) {
  surface(0,3);
  backWells.forEach(w=>buildWell(w,short));
  surface(0);
}
