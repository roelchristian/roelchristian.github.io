// Distances in estate metres. Record the traveller, never the position
// of a following camera. The camera can turn while the feet stand still.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const sides=[-1,1];
export function snowGaits(stamp) {
  let mode=null,x,z,heading,steer,cycle=0,rolled=0;
  // Four contact positions, reused between wheel samples.
  const contacts=new Float64Array(8);
  function wheels(px,pz,a,turn,first) {
    const sin=Math.sin(a),cos=Math.cos(a);
    let k=0;
    for(let axle=0;axle<2;axle++) {
      // carriageView: the front pair pivots about the fifth wheel.
      const along=axle?.47:-1.71;
      const rightX=.94*Math.cos(a+(axle?turn:0)),rightZ=.94*Math.sin(a+(axle?turn:0));
      for(const side of sides) {
        const u=px+along*sin+side*rightX,v=pz-along*cos+side*rightZ;
        if(!first) {
          const dx=u-contacts[k],dz=v-contacts[k+1],d=Math.hypot(dx,dz);
          if(d>.001) stamp('wheel',u-dx*.5,v-dz*.5,Math.atan2(dx,-dz),d+.026,.067);
        }
        contacts[k++]=u;
        contacts[k++]=v;
      }
    }
  }
  return (camera,enabled,dt=0)=>{
    const {x:u,z:v,carriage:c,mounted}=camera;
    if(!enabled || !Number.isFinite(u+v)) {mode=null;rolled=0;return;}
    const next=c || (mounted?'saddle':'foot');
    const dx=u-x,dz=v-z,d=Math.hypot(dx,dz);
    const a=c?.heading??Math.atan2(dx,-dz),turn=c?.steer??0;
    const rate=c?.rate??camera.mapRoute?.effectiveRate??1;
    const elapsed=dt*Math.max(1,rate);
    const limit=c?10:mounted?17:8;
    if(mode!==next || d>limit || (elapsed>0 && d>Math.max(1,elapsed*(c?7:mounted?19:10)))) {
      // Alighting can switch mode on the same frame as the last stop.
      if(rolled>0) wheels(x,z,heading,steer,false);
      mode=next;x=u;z=v;heading=a;steer=turn;cycle=rolled=0;
      if(c) wheels(u,v,a,turn,true);
      return;
    }
    if(d<.00001) {
      if(c && rolled>0) {
        wheels(u,v,a,turn,false);
        rolled=0;
      }
      return;
    }
    const bend=c?wrap(a-heading):0;
    if(c) {
      // Equal lengths keep the stored wheel trail independent of refresh
      // rate. Close the final fraction at a halt, under the tyre.
      const n=Math.floor((rolled+d+1e-9)*4);
      for(let j=1;j<=n;j++) {
        const t=(j*.25-rolled)/d;
        wheels(x+dx*t,z+dz*t,heading+bend*t,steer+(turn-steer)*t,false);
      }
      rolled=Math.max(0,rolled+d-n*.25);
    }
    const speed=elapsed>0?d/elapsed:1.35;
    const pace=c?clamp(((c.velocity??speed)-1.7)/1.4,0,1):clamp(((camera.pace??0)-.34)/.66,0,1);
    // Match the walker's two-step cycle and the saddle's longer strides
    // at the trot, canter and gallop. Reduced motion still leaves prints.
    const stride=c?clamp(c.stride??2.55,1,4):mounted?
      2.1+1.83*pace+1.86*clamp(camera.pace-1||0,0,1)+1.48*clamp(camera.pace-2||0,0,1):
      clamp(.91+.38*speed,1.06,4.12);
    const span=d/stride;
    const count=c?8:mounted?4:2;
    for(let i=0;i<count;i++) {
      const side=i%2?1:-1,front=i%4<2,team=i<4?-1:1;
      // At a walk the hind precedes its near fore by a quarter cycle.
      // At a trot opposite diagonal feet land together. Offset the pair
      // by the same small phase difference used in the harness animation.
      const beat=.15+(side>0?.5:0)-(front?0:.25+.25*pace)-(c?team*.042:0);
      for(let step=beat-cycle+Math.floor(cycle-beat+1e-9)+1;step<=span+1e-9;step++) {
        const t=step/span;
        let px=x+dx*t,pz=z+dz*t,yaw=a;
        if(c) {
          const body=heading+bend*t;
          px+=.47*Math.sin(body);pz-=.47*Math.cos(body);
          yaw=body+steer+(turn-steer)*t;
        }
        const offset=c?team*.57+side*.2:mounted?side*(front?.17:.19):side*.092;
        const reach=c?1.88+(front?1.09:0)+stride*(.30-.10*pace):mounted?(front?.58:-.58):0;
        px+=offset*Math.cos(yaw)+reach*Math.sin(yaw);
        pz+=offset*Math.sin(yaw)-reach*Math.cos(yaw);
        if(c || mounted) stamp('hoof',px,pz,yaw,.18,.15);
        else stamp(side<0?'left':'right',px,pz,yaw+.085*side,.276,.10);
      }
    }
    cycle=(cycle+span)%1;
    x=u;z=v;heading=a;steer=turn;
  };
}
