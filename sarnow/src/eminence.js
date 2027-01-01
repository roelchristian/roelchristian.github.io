// Additional metres on the original survey. Positive x runs south and z west.
// A mostly straight grade with quadratic transitions at both ends. A full
// cubic S-curve would concentrate too much of the descent above the landing.
function grade(d,run,ease) {
  if(d<=0)return 0;
  if(d>=run)return 1;
  const n=run-ease;
  if(d<ease)return d*d/(2*ease*n);
  if(d>n)return 1-(run-d)*(run-d)/(2*ease*n);
  return (d-ease*.5)/n;
}
function fade(t) {
  return t<=0?0:t>=1?1:t*t*(3-2*t);
}
export function rawLift(x,z) {
  if(x<=-393 || x>=490 || z<=-555 || z>=284)return 0;
  if(x>=-57 && x<=54 && z>=-104 && z<=102)return 6;

  // Let the northern shoulder flatten under the glasshouses and run
  // out well before the lodges. The southern shoulder extends farther.
  let h=6;
  if(x< -99) {
    h-=3*grade(-99-x,102,25)+3*grade(-242-x,151,32);
  } else if(x>136) {
    h-=grade(x-136,38,9)+5*grade(x-220,270,56);
  }
  // The dome and both 24 m galleries stand on a common foundation.
  // Do not warp their frames when applying the estate elevation field.
  if(x< -242 && x> -311 && z> -83 && z<31)
    h+=(3-h)*fade((x+311)/17)*fade((z+83)/19)*fade((31-z)/16);
  if(z>0) {
    // The stream skirts the northern tip of the park above the weir.
    if(x< -307) h*=1-fade((-307-x)/66)*fade((z-84)/139);
    // Keep the guest loggia level. Start the fall beside the lime lawn
    // well before reaching its front, continuing gently below the house.
    let west=h*(1-grade(z-102,182,18));
    if(x< -57 && x> -205) {
      const w=grade(-57-x,59,12)*fade(z/96)*grade(x+205,44,8);
      const guest=(h+(2.8-h)*grade(z-47,109,20))*(1-grade(z-197,87,13));
      west+=w*(guest-west);
    }
    // Two level building sites flank the rose walk.
    if(x>29 && x<230 && z>102) {
      const w=grade(x-29,42,8)*fade((230-x)/90);
      const chapel=(h*(1-(1.04/6)*grade(z-102,25,3)))*(1-grade(z-152,132,12));
      west+=w*(chapel-west);
    }
    return west;
  }
  if(z< -70) {
    // The drive cuts obliquely across the rise. Draw the contours back
    // beside its long bend and forward again towards the service lane.
    const bend=50*fade((-x+50)/200);
    const d=-z;
    let front=h*(1-grade(d-104,451-bend,74));
    // Level the extended forecourt locally. Preserve the approach beyond the limes.
    front+=(h-front)*fade((176-d)/56)*fade((70-Math.abs(x))/22);
    if(x< -295)front*=1-fade((-295-x)/60)*fade((d-357)/94);
    // A single level for the chancery, records office and weighing yard.
    if(x<43 && x> -166 && d>237 && d<418)
      front+=(2.6-front)*fade((x+166)/50)*fade((43-x)/62)*fade((d-237)/67)*fade((418-d)/70);
    if(x<=-19 || x>=445)return front;
    // Ease around the stores into the orchard, then level out again
    // under the barns, smithy and cottages before the wood brook.
    const w=fade((x+19)/61)*fade((445-x)/114);
    const store=1-fade((Math.abs(x-87)-11)/21);
    const outer=fade((x-138)/35);
    const middle=h+(.3*store-.4)*(1-outer);
    const a=h+(middle-h)*grade(d-156+store*49,14+store*27,3);
    const b=a+(3.85-a)*grade(d-195,44,7);
    const row=fade((x-218)/35);
    const cottages=4.3-.45*grade(d-182,15,3);
    const barns=b+(cottages-b)*row*fade((d-84)/58);
    const yard=barns*(1-grade(d-362,193,40));
    let level=front+w*(yard-front);
    // The walk from the kitchen is level. Keep its posts, the stable
    // clock, the riding school and all yard roofs free of mesh distortion.
    const pad=Math.min(Math.max(70-x,x-133,66-d,d-154),
      Math.max(68-x,x-265,188-d,d-414));
    if(pad<46)level+=(6-level)*(1-fade(pad/46));
    return level;
  }
  return h;
}
