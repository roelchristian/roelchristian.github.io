// A smallholder bound for the village. Keep to the left on the public road.
// Use elapsed seconds instead of the time-lapse multiplier for the traffic.
import {carriageLength,carriagePoint} from './carriage.js';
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

export function roadCart(gl,program,commands) {
  let draw,previous=0,visible=false,s=carriageLength-830,dir=-1,offset=2.16,pose;
  return {
    update(camera,seconds,still,minutes) {
      const dt=Math.max(0,Math.min(.25,seconds-previous));
      previous=seconds;
      const was=visible;
      visible=false;
      if(minutes<330 || minutes>1190 || still) return was;
      const movement=2.75*dt;
      if((dir<0 && s<=990)||(dir>0 && s>=carriageLength-4)) {
        if(!was) dir=-dir;
      } else s+=dir*movement;
      if(camera.z> -50 || camera.inPalace || camera.service || camera.inChurch) return was;
      const road=carriagePoint(s,dir),dx=camera.x-road.x,dz=camera.z-road.z;
      if(dx*dx+dz*dz>230*230) return was;
      const across=-dx*Math.cos(road.heading)-dz*Math.sin(road.heading);
      const ahead=dx*Math.sin(road.heading)-dz*Math.cos(road.heading);
      const avoid=across>.95 && across<3.6 && ahead> -4 && ahead<21;
      offset+=Math.max(-dt*2.65,Math.min(dt*2.65,(avoid?-.95:2.16)-offset));
      pose=cartPose(s,dir,offset);
      const {x,z,heading}=pose;
      pose.y=ground(x,z);
      pose.slope=(ground(x+3*Math.sin(heading),z-3*Math.cos(heading))-pose.y)/3;
      pose.phase=(s*dir*2.17)%(2*Math.PI);
      pose.wheel=(s*dir/.57)%(2*Math.PI);
      pose.bob=0;
      visible=true;
      return true;
    },
    draw(camera,fx,fy,lighting) {
      if(!visible) return;
      draw??=carriageView(gl,program,commands,buildCart);
      draw(camera,fx,fy,lighting,pose);
    }
  };
}
