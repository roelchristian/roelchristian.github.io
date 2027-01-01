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
