// The common and the weighing court are separate benches. Leave the
// downslope plot edges unlevelled and let the farm lanes take the fall.
function blend(t) {
  return t<=0?0:t>=1?1:t*t*(3-2*t);
}
export function eastVillageGrade(x,z,h) {
  if(z>=-475 || z<=-770 || x<=-388 || x>=37)return h;
  if(x< -251 && z< -610){
    const side=blend((x+388)/40)*blend((-251-x)/26);
    const edge=blend((-z-621)/18)*blend((z+758)/34);
    h+=(5.9-h)*side*edge;
    // Taper the crossing between the cottage plots and the common.
    if(z> -641){
      const w=blend((-z-610)/8)*blend((z+641)/12)*blend((16-Math.abs(x+308))/8);
      return h+(7.16+.053*(z+610)-h)*w;
    }
    // The lane leaves the common through the gap in the bunkhouses.
    // Begin its descent between the buildings, clear of both thresholds.
    if(z< -697){
      const w=blend((-z-697)/14)*blend((z+766)/12)*blend((10-Math.abs(x+312-blend((-z-721)/44)*10))/6);
      return h+(5.9+.065*Math.min(0,z+710)-h)*w;
    }
    return h;
  }
  if(x> -133 && z> -597){
    const side=blend((x+133)/49)*blend((37-x)/39);
    const edge=blend((-z-475)/34)*blend((z+589)/30);
    h+=(24.5-h)*side*edge;
    // The granary road climbs diagonally towards the weighing yard.
    // Keep it clear of the north granary wall and the clerks' steps.
    if(x> -95 && z< -559){
      const w=blend((x+95)/9)*blend((-x-17)/21)*blend((z+597)/9)*blend((-z-559)/9);
      const y=Math.min(24.5,19.26+.086*(x+94)+.039*(z+586));
      h+=(y-h)*w;
    }
  }
  return h;
}
