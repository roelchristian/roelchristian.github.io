// A smallholder bound for the village. Keep to the left on the public road.
// Use elapsed seconds instead of the time-lapse multiplier for the traffic.
import {carriageLength,carriagePoint,journeyLength} from './carriage.js';
import {carriageView,strap} from './carriageView.js';
import {ground} from './estate.js';
import {horse} from './studRooms.js';
import {box,ring,quad,randomStream,surface} from './mesh.js';

export function buildCart() {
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
// Share two immutable meshes across the route. Turn back only off camera.
export function roadCart(gl,program,commands) {
  const traffic=[carriageLength-830,5980,6960,8030,8250,9150,9830,10330,10750,11200,11690,12015]
    .map((s,i)=>({s,dir:i%2?1:-1,rider:i%3===1,offset:2.16,pose:null}));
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
        const end=t.s>=journeyLength-5&&t.dir>0||t.s<=990&&t.dir<0;
        if(end){
          if(!t.pose)t.dir*=-1;
        }else t.s+=t.dir*dt*(t.rider?4.6:2.75);
        t.pose=null;
        if(camera.z> -50||camera.inPalace||camera.service||camera.inChurch)continue;
        const road=carriagePoint(t.s,t.dir),dx=camera.x-road.x,dz=camera.z-road.z;
        if(dx*dx+dz*dz>230*230)continue;
        const across=-dx*Math.cos(road.heading)-dz*Math.sin(road.heading);
        const ahead=dx*Math.sin(road.heading)-dz*Math.cos(road.heading);
        const avoid=across>.95&&across<3.6&&ahead> -4&&ahead<21;
        t.offset+=Math.max(-dt*2.65,Math.min(dt*2.65,(avoid?-.95:2.16)-t.offset));
        const pose=t.pose=cartPose(t.s,t.dir,t.offset);
        const {x,z,heading}=pose;
        pose.y=ground(x,z);
        pose.slope=(ground(x+3*Math.sin(heading),z-3*Math.cos(heading))-pose.y)/3;
        pose.phase=(t.s*t.dir*2.17)%(2*Math.PI);
        pose.wheel=(t.s*t.dir/.57)%(2*Math.PI);
        pose.bob=0;
        visible=true;
      }
      return was||visible;
    },
    draw(camera,fx,fy,lighting){
      if(!visible)return;
      for(const t of traffic)if(t.pose){
        const k=Number(t.rider);
        draw[k]??=carriageView(gl,program,commands,k?buildRider:buildCart);
        draw[k](camera,fx,fy,lighting,t.pose);
      }
    }
  };
}
