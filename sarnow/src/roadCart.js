// A smallholder bound for the village. Keep to the left on the public road.
// Use elapsed seconds instead of the time-lapse multiplier for the traffic.
import {carriageLength,carriagePoint,journeyLength,stages} from './carriage.js';
import {carriageView,strap} from './carriageView.js';
import {ground} from './estate.js';
import {horse} from './studRooms.js';
import {box,ring,quad,randomStream,surface} from './mesh.js';

export function buildCart(luggage=false) {
  const oak=0x8f603b,ash=0xbe955d,iron=0x342f27,cloth=0x483e35;
  const P=(x,y,z)=>[x,y-.07,z+2.35];
  horse({P,motion:i=>surface(i+1)},1,true,randomStream(371));
  surface(12);
  box(0,.62,-.54,1.24,.082,2.56,oak);
  box(0,.52,-.55,1.71,.10,.11,iron);
  for(const side of [-1,1]) {
    for(let k=0;k<3;k++) box(.62*side,.71+.14*k,-.54,.055,.13,2.56,k===1?ash:oak);
    for(const z of [-1.67,.57]) box(.68*side,.63,z,.072,.61,.09,oak);
    strap([.55*side,.7,.67],[.49*side,1.01,3.64],.086,oak);
    strap([.49*side,1.01,3.64],[0,1.73,3.56],.075,iron);
    strap([.3*side,1.31,.73],[.16*side,1.61,4.32],.021,iron);
    const pt=(a,r)=>[.805*side,.57+r*Math.cos(a),-.55+r*Math.sin(a)];
    surface(16);
    for(let j=0;j<24;j++) {
      const a=j*Math.PI/12,b=(j+1)*Math.PI/12;
      quad(pt(a,.57),pt(b,.57),pt(b,.51),pt(a,.51),iron);
      if(j%2===0) strap(pt(0,0),pt(a,.51),.036,oak);
    }
    surface(12);
    strap([.2*side,1.55,.32],[.3*side,1.31,.73],.121,cloth);
    strap([.14*side,1.13,.31],[.14*side,1.06,.82],.15,cloth);
    strap([.14*side,1.06,.82],[.14*side,.6,.85],.13,iron);
  }
  // A seated man in a felt hat, a sack and a pair of turned milk churns.
  box(0,.98,.33,1.24,.071,.51,ash);
  ring(0,1.05,.32,.21,.53,.23,cloth);
  ring(0,1.57,.34,.106,.24,.12,0xb98b62);
  ring(0,1.76,.33,.214,.032,.211,iron);
  ring(0,1.79,.33,.127,.106,.102,iron);
  if(luggage){
    // Baggage from the morning train. Fit leather trunks between the rails.
    for(const [z,y,w,h,col] of [[-1.2,.71,1.08,.57,0x583527],[-.45,.71,.91,.47,0x374339],[-1.2,1.28,.87,.31,0x936444]]){
      box(0,y,z,w,h,.65,col);
      box(0,y+h-.088,z,w+.015,.035,.67,iron);
      for(const s of [-1,1]){
        box(s*w*.32,y,z,.059,h+.01,.665,0x332821);
        box(s*w*.5,y+h*.52,z,.038,.052,.23,0xc79c56);
      }
    }
    surface(0);
    return;
  }
  for(const x of [-.3,.3]) {
    ring(x,.7,-1.25,.196,.51,.19,0x74746b);
    ring(x,1.21,-1.25,.19,.065,.11,0xa5a69c);
    ring(x,1.275,-1.25,.12,.075,.12,iron);
  }
  ring(0,.7,-.55,.34,.37,.28,0xc9b28a);
  ring(0,1.07,-.55,.28,.11,.053,0xd6c19c);
  surface(0);
}
export function cartPose(s,dir,offset) {
  const {x,z,heading}=carriagePoint(s,dir);
  return {x:x-offset*Math.cos(heading),z:z-offset*Math.sin(heading),heading};
}

export function buildRider(){
  const coat=0x353e4a,boot=0x312722;
  horse({P:(x,y,z)=>[x,y-.07,z+.2],motion:i=>surface(i+1)},2,false,randomStream(419));
  surface(12);
  ring(0,1.32,.73,.235,.59,.255,coat);
  ring(0,1.91,.75,.116,.24,.119,0xba8762);
  ring(0,2.13,.73,.195,.025,.195,boot);
  ring(0,2.155,.73,.13,.12,.114,boot);
  for(const s of [-1,1]){
    strap([s*.2,1.82,.74],[s*.24,1.49,.94],.14,coat);
    strap([s*.24,1.49,.94],[s*.12,1.59,1.24],.105,coat);
    strap([s*.12,1.59,1.24],[s*.16,1.46,2.19],.02,boot);
    strap([s*.16,1.41,.74],[s*.38,1.12,1.02],.19,0x857467);
    strap([s*.38,1.12,1.02],[s*.39,.64,.88],.142,boot);
    box(s*.39,.6,.96,.14,.12,.29,boot);
  }
  surface(0);
}
// Flare the two traffic lanes into a half-circle at the station so
// horses wheel clear of the footpath and never reverse on the spot.
const turnStart=journeyLength-8,radius=4.5,arc=Math.PI*radius;
const innStart=stages[3]-35,leg=turnStart-innStart;
const turns=[carriagePoint(turnStart,1),carriagePoint(innStart,-1)];
export function forecourtPose(distance,atInn=false){
  const centre=turns[atInn?1:0];
  const heading=centre.heading+distance/radius;
  return {heading,x:centre.x-radius*Math.cos(heading),z:centre.z-radius*Math.sin(heading)};
}
// The 4.5 m turns require a walk. Check the team as the lanes
// separate, and resume the trot only once the shafts straighten.
export function forecourtSpeed(distance){
  const along=distance%(leg+arc);
  const t=Math.max(0,Math.min(1,Math.min(along,leg-along)/19));
  return 1.55+1.85*t*t*(3-2*t);
}
const models=[buildCart,buildRider,()=>buildCart(true)];
export function roadCart(gl,program,commands) {
  const traffic=[carriageLength-830,5980,6960,8030,8250,9150,9830,10330,10750,11200,11690,12015]
    .map((s,i)=>({s,dir:i%2?1:-1,model:i%3===1?1:0,offset:2.16,pose:null}));
  // A local service keeps circulating between the posting inn and station.
  // Equally paced carts and riders remain separated even over long visits.
  const loop=2*(leg+arc);
  for(let i=0;i<18;i++){
    const distance=i*loop/18+94;
    traffic.push({distance,model:[2,1,0,1,2,0][i%6],offset:2.16,pose:null});
  }
  const draw=[];
  let previous=0,visible=false;
  return {
    update(camera,seconds,still,minutes){
      const dt=Math.max(0,Math.min(.25,seconds-previous));
      previous=seconds;
      const was=visible;
      visible=false;
      if(minutes<330||minutes>1190||still)return was;
      for(const t of traffic){
        let turning=false,intoTurn=0;
        if(t.distance!==undefined){
          t.distance=(t.distance+dt*forecourtSpeed(t.distance))%loop;
          if(camera.z> -9340){t.pose=null;continue;}
          t.dir=t.distance<leg+arc?1:-1;
          intoTurn=t.distance%(leg+arc)-leg;
          turning=intoTurn>=0;
          t.s=(t.dir===1?turnStart:innStart)+t.dir*Math.min(0,intoTurn);
        }else{
          const end=t.s>=stages[3]-5&&t.dir>0||t.s<=990&&t.dir<0;
          if(end){
            if(!t.pose)t.dir*=-1;
          }else t.s+=t.dir*dt*(t.model===1?4.6:2.75);
        }
        t.pose=null;
        if(camera.z> -50||camera.inPalace||camera.service||camera.inChurch)continue;
        const road=carriagePoint(t.s,t.dir),dx=camera.x-road.x,dz=camera.z-road.z;
        if(dx*dx+dz*dz>230*230)continue;
        const across=-dx*Math.cos(road.heading)-dz*Math.sin(road.heading);
        const ahead=dx*Math.sin(road.heading)-dz*Math.cos(road.heading);
        const avoid=across>.95&&across<3.6&&ahead> -4&&ahead<21;
        t.offset+=Math.max(-dt*2.65,Math.min(dt*2.65,(avoid?-.95:2.16)-t.offset));
        const blend=t.distance===undefined?0:Math.max(0,1-Math.min(turnStart-t.s,t.s-innStart)/19);
        const offset=t.offset+(radius-t.offset)*blend*blend*(3-2*blend);
        const pose=t.pose=turning?forecourtPose(intoTurn,t.dir===-1):cartPose(t.s,t.dir,offset);
        if(!turning && blend>0) {
          // Face along the widening lane rather than sliding sideways.
          const entering=(turnStart-t.s<t.s-innStart?1:-1)*t.dir;
          pose.heading-=entering*Math.atan((radius-t.offset)*6*blend*(1-blend)/19);
        }
        const {x,z,heading}=pose;
        pose.y=ground(x,z);
        pose.slope=(ground(x+3*Math.sin(heading),z-3*Math.cos(heading))-pose.y)/3;
        const travel=t.distance??t.s*t.dir;
        pose.phase=(travel*2.17)%(2*Math.PI);
        pose.wheel=(travel/.57)%(2*Math.PI);
        pose.bob=0;
        visible=true;
      }
      return was||visible;
    },
    draw(camera,fx,fy,lighting){
      if(!visible)return;
      for(const {pose,model} of traffic)if(pose){
        draw[model]??=carriageView(gl,program,commands,models[model]);
        draw[model](camera,fx,fy,lighting,pose);
      }
    }
  };
}
