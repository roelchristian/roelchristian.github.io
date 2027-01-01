// Mesh centres use y=15. Their radii are squared until upload. Include
// grade, tree motion and a generous allowance for a window or mirror.
// All topology and collision registrations are complete before this queue.
// Only final vertex preparation and transfer can move past the first view.
export function districtLoad(initial,prepare,software=false) {
  const pending=new Set();
  let bytes=0;
  function distance(b,c){return Math.max(Math.abs(b.x-c.x),Math.abs(b.z-c.z))-b.extent;}
  // Camera limits are shared by every waiting block on this frame.
  function limits(c,aspect) {
    const t=Math.tan((c.fov??57)*Math.PI/360)/Math.min(1,Math.sqrt(aspect));
    const far=software?Math.max(4100,(c.y||0)*4+100):6200*Math.hypot(1,t,aspect*t);
    const check=Number.isFinite(c.yaw) && Number.isFinite(c.pitch) && Math.abs(c.pitch)<=.64 && !c.aerial && !c.scope;
    const sx=Math.sin(c.yaw),cz=Math.cos(c.yaw),cp=Math.cos(c.pitch);
    const margin=Math.abs(Math.sin(c.pitch))*(Math.abs(c.y)+32);
    function rear(b) {
      if(!check)return false;
      const along=(b.x-c.x)*sx-(b.z-c.z)*cz;
      return along*cp+b.extent+margin<-140;
    }
    return {far,rear};
  }
  function defer(block,aspect) {
    if(!initial?.mobile || !block.data.count || block.layer || pending.size>=1536) return false;
    const size=block.data.count*20;
    if(size>1200000 || bytes+size>48*1024*1024) return false;
    const b={block,size,x:block.x,z:block.z,extent:Math.sqrt(block.radius)+32};
    const d=distance(b,initial);
    if(d<900)return false;
    const {far,rear}=limits(initial,aspect);
    if(!(rear(b)||d>far))return false;
    bytes+=size;
    pending.add(b);
    return true;
  }
  function advance(c,aspect,lead) {
    if(!pending.size)return true;
    const origin=performance.now();
    const {far,rear}=limits(c,aspect);
    let candidate,score=Infinity,used=0,count=0;
    function load(b) {
      prepare(b.block);
      pending.delete(b);
      bytes-=b.size;
      used+=b.size;
      count++;
    }
    for(const b of pending) {
      const d=distance(b,c);
      const hidden=d>far;
      if(d<600 || (!hidden && !rear(b))) {
        // A destination jump can uncover a whole district. Keep the
        // previous frame until the new one has every required surface.
        if(count && (used+b.size>3145728 || count>=32 || performance.now()-origin>7)) return false;
        load(b);
      } else {
        const rank=lead?distance(b,lead):d;
        if((!hidden || (lead && rank<=far) || d<4600) && rank<score){candidate=b;score=rank;}
      }
    }
    if(candidate && !count && performance.now()-origin<3) load(candidate);
    return true;
  }
  return {defer,advance,get count(){return pending.size;},get bytes(){return bytes;}};
}
