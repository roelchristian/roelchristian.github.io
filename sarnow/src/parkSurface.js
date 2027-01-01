// The survey line is the common key for the map, the two renderers and
// the driving guide. A wide pavement is still a walk.
const palette=new WeakMap(),vehicles=new WeakSet();
export function designate(line,material,drive=false) {
  palette.set(line,material);
  if(drive) vehicles.add(line);
}
export function parkSurface(line) {return palette.get(line)??null;}
export function parkVehicle(line) {return palette.has(line)?vehicles.has(line):null;}
// Midpoints between existing coverage codes, leaving the public roads intact.
const codes={grass:0,garden:34,flags:65,brick:86,stone:133,setts:202,estate:255};
export function parkCode(line,fallback) {return codes[palette.get(line)]??fallback;}

// From the lower cross walk to the lake. The width contracts gradually
// after the turn, keeping a pair of walkers clear of the descending path.
export function lakeHalfWidth(z) {
  if(z>=169)return 2.4;
  if(z<=146.5)return 4;
  const t=(z-146.5)/22.5;
  return 4-1.6*t*t*(3-2*t);
}

// One continuous upper gravel bed. A single chord through the raised
// garden disappears under the lawn where the slope changes near the steps.
export function gravelCourses(emit) {
  for(let z=108;z<142.5;z+=2)emit(z,Math.min(z+2,142.5));
}

// The CPU mask stores coverage and unassociated material IDs. At the
// edge of a narrow garden walk a neighbouring cell can have zero coverage.
// Weight the stone/gravel transition by the SAME four samples as coverage.
// Read only on occupied west garden pixels and allocate no per-pixel data.
export function lakeStone(cover,finish,i,u,v,stride) {
  const j=i+stride;
  const a=cover[i]*(1-u)*(1-v), b=cover[i+1]*u*(1-v);
  const c=cover[j]*(1-u)*v, d=cover[j+1]*u*v;
  const total=a+b+c+d;
  if(!total)return 0;
  return Math.max(0,Math.min(1,((a*finish[i]+b*finish[i+1]+c*finish[j]+d*finish[j+1])/total-34)/99));
}
