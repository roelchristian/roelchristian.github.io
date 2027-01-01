import {serviceAxis,palaceFloor,courtGrade,westTop,stepFoot,courtGoing,courtRiser} from '../src/palaceThresholds.js';
import assert from 'node:assert/strict';
import {buildCourts} from '../src/buildings.js';
import {canStand,ground} from '../src/estate.js';
import {thresholds,crossPalace,palaceOnFoot} from '../src/palaceAccess.js';
import {storey} from '../src/palaceStairs.js';
import {position,resumePosition} from '../src/tourState.js';
import {travel,eyeHeight} from '../src/travel.js';

// The covered way adds its posts to the collision index during construction.
buildCourts(()=>{});
// Both edges of the two-metre pantry walk pass between the posts.
for(const x of [serviceAxis-1,serviceAxis,serviceAxis+1]) for(let z=-40;z<=-35;z+=.1)
  assert(canStand(x,z),'Covered passage post blocks the pantry walk at '+[x,z]);

const close=(a,b)=>assert(Math.abs(a-b)<1e-7,a+' differs from '+b);
function visitor(site,offset=0) {
  const c={...crossPalace(false,site),yaw:site.angle+Math.PI,pitch:.125,label:'Court',boats:[]};
  c.x+=offset*site.dz;
  c.z-=offset*site.dx;
  c.y=ground(c.x,c.z)+eyeHeight(false);
  return c;
}

// Cross each full reveal and come back without changing the view. Recheck
// each position with the same validation used for a browser refresh.
for(const site of thresholds) {
  const {x,z,dx,dz,width}=site;
  for(const offset of [.30-width/2,0,width/2-.30]) for(const footPace of [0,1,4]) {
    const c=visitor(site,offset), yaw=c.yaw;
    const distance=()=>(c.x-x)*dx+(c.z-z)*dz;
    const start=distance();
    assert(!palaceOnFoot(c.x,c.z));
    for(const f of [1,-1]) {
      const target=f===1?-site.depth-.2:start-.05;
      while(f*(distance()-target)>0) {
        const before=distance(),y=c.y;
        travel(c,1/60,{f,footPace},{});
        const d=distance();
        assert(f*(before-d)>.02 && f*(before-d)<.15,'Blocked or displaced at '+[c.x,c.z]);
        assert(Math.abs(c.y-y)<.07,'Height discontinuity at '+[c.x,c.z]);
        close((c.x-x)*dz-(c.z-z)*dx,offset);
        if(site.court) {
          assert(c.y>=courtGrade+eyeHeight(false)-1e-7 && c.y<=palaceFloor+eyeHeight(false)+1e-7);
          if(d<=0) close(c.y,palaceFloor+eyeHeight(false));
        }
        close(c.yaw,yaw);
        close(c.pitch,.125);
        assert.equal(c.inPalace,d<=0);
        if(!c.inPalace && d<1.7) assert(palaceOnFoot(c.x,c.z));
        const loaded=resumePosition(position(c,false,false));
        assert(loaded,'Cannot resume at '+[c.x,c.z]);
        assert.equal(loaded.inPalace,c.inPalace);
        close(loaded.palaceRise,c.palaceRise);
        close(loaded.x,c.x);
        close(loaded.z,c.z);
      }
    }
  }
  // A visitor walking beside the doorway should encounter solid wall.
  const c=visitor(site,width/2+.3);
  travel(c,1,{f:1,quick:true},{});
  assert(!c.inPalace && (c.x-x)*dx+(c.z-z)*dz>0);
}

// Stand beneath the portico, turn to look back across the court, move
// sideways, then walk backwards through the entrance without a snap.
const court=thresholds.find(d=>d.court);
const c=visitor(court);
travel(c,(-41.3-c.z)/2.65,{f:1},{});
close(c.z,-41.3);
assert(!c.inPalace && palaceOnFoot(c.x,c.z) && !canStand(c.x,c.z,true));
c.yaw=0;
for(let i=0;i<90;i++) travel(c,1/60,{},{});
close(c.y,palaceFloor+eyeHeight(false));
travel(c,.25,{r:1},{});
close(c.x,.6625);
close(c.z,-41.3);
close(c.y,palaceFloor+eyeHeight(false));
travel(c,7.5,{f:-1},{});
assert(c.inPalace);
close(c.y,palaceFloor+eyeHeight(false));
close(c.x,.6625);
close(c.yaw,0);
// The same axis upstairs ends at a window.
Object.assign(c,{palaceRise:storey,y:c.y+storey});
travel(c,1,{f:1,quick:true},{});
assert(c.inPalace && c.z> -23.2);
close(c.palaceRise,storey);
// Older visits saved midway down the inner flight should resume in place.
const restored=resumePosition({...position(visitor(court),false,false),
  inPalace:true,z:-23.8,palaceRise:.64});
assert(restored?.inPalace);
close(restored.y,palaceFloor+eyeHeight(false));
close(restored.z,-23.8);
// The set-down is open from either side. Retain the two carriage posts,
// the paired columns, and the guards flanking the garden flight.
for(const sign of [-1,1]) {
  for(let i=0;i<=20;i++) {
    const x=sign*i/4;
    assert(canStand(x,-42.6),'Blocked flank of the apron at '+x);
    close(ground(x,-42.6),courtGrade);
  }
  assert(!canStand(2.35*sign,-41.5));
  assert(!canStand(3.54*sign,-43.53));
  assert(!canStand(6.45*sign,westTop+1));
  assert(canStand(6.45*sign,westTop-1));
}
console.log('Continuous palace entrances, two court steps, jambs, garden stair and resumed visits passed.');
close(palaceFloor-courtGrade,.28);
close(courtGoing,.43);
const foot=court.z-stepFoot;
close(foot,-42.38);
close(ground(0,-43.5),courtGrade);
close(ground(0,-41.4),palaceFloor);
for(const x of [-2.9,0,2.9]) {
  close(ground(x,foot-.3),courtGrade);
  close(ground(x,foot+courtGoing/2),courtGrade+courtRiser);
  close(ground(x,foot+1.5*courtGoing),palaceFloor);
  assert(!canStand(x,foot+.05,true));
}

// The turf between the north stair and the return of the balustrade
// follows the same bank, without a second crest against the stonework.
{
  const {northStair:s}=await import('../src/northWalk.js');
  const {terrain:level}=await import('../src/estate.js');
  for(let i=0;i<=80;i++) {
    const z=s.top+(s.foot-s.top)*i/80;
    for(const x of [s.x-1.1,s.x+.8])
      assert(Math.abs(level(x,z)-level(s.x,z))<.001);
    if(i) assert(level(s.x,z)<level(s.x,z-.01));
  }
}

// The lower walk remains level beyond the loggia. The former end
// of the open bank is now a continuous full-height masonry terrace.
for(const x of [-61,-60,-59,-58,-57]) close(ground(x,10.35),palaceFloor);
for(const x of [-70,-71,-72]) close(ground(x,12),20.72);
