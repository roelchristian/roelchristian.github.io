// One survey for the two faces of every opening on Plates XXXI and XXXII.
export function palaceLights(upper) {
  const windows=[];
  for(const r of [-1,1]) {
    for(const e of [-9.56,-5.45,-1.32,2.79,6.9,11,15.1,19.21,23.31,27.45,31.56,35.6,39.32,43.04,46.76]) {
      // The upper gallery bends back over the side entrance. Keep the
      // study and maid’s room private and omit the enclosed stair sash.
      if(upper && (e===2.79 || e===6.9 || e===11)) continue;
      if(!upper && (r<0 ? e===11 || e===2.79 : e===2.79 || e===23.31 || e===27.45)) continue;
      windows.push([e,r*62,r<0?'N':'S',1.47]);
    }
    for(const s of [50.48,55,59.52]) {
      windows.push([-12,r*s,'W',1.48]);
      if(upper || r<0 || s!==55) windows.push([49,r*s,'E',1.48]);
    }
    for(const e of [12.63,16.64,20.6,24.5,28.24,31.77,35.6,39.32,43.04,46.76]) windows.push([e,r*48,r<0?'S':'N',1.43]);
    for(const s of [14.7,18.9,23,26.4,29.9,34,38,42,46]) windows.push([-9,r*s,'W',1.48],[10,r*s,'E',1.48]);
    for(const s of [4,8,11.3]) windows.push([-12,r*s,'W',1.66],[13,r*s,'E',1.59]);
  }
  if(upper) windows.push([-12,0,'W',1.78],[13,0,'E',1.85]);
  return windows;
}

export function sash([e,s,side,w],upper) {
  const raised=upper && side==='N' && s===48 && e>22 && e<34;
  const service=upper && s===62 && e>14 && e<30;
  const balcony=upper && s===0 && side==='E';
  const centre=Math.abs(s)<13;
  const arch=upper ? balcony || (centre && side==='W') :
    centre || (Math.abs(s)>48 && Math.abs(s)<62) || (Math.abs(s)===62 && (e< -8 || e>45));
  const loggia=upper && side==='W' && e===-12 && Math.abs(s)===50.48;
  const sill=loggia?3.04:raised?2.56:balcony?1.28:upper?1.11:1.5;
  const head=upper?(raised||service?4.24:4.76):4.49;
  const rise=arch?w*.375:0,jamb=head-rise;
  const rows=jamb-sill<2.6?3:4;
  // Winter inserts in the servants' range, linen rooms and the smaller
  // guest apartments. The family suites and state rooms keep both pairs.
  const removable=upper ?
    (Math.abs(s)===48 && (e<18 || e>27 || s>0)) ||
    (s===62 && e>14 && e<22) || (s< -21 && s> -28) ||
    (e===49 && Math.abs(s)<54) :
    (s===-62 && e>13) || (s===-48 && e>10) || (e===49 && s<0);
  return {sill,head,rise,jamb,rows,removable,loggia};
}

// Project the same centres onto the projecting masonry of each elevation.
// The long wings and the court returns have different pitches.
export function faceLights(p,width,upper) {
  const [x,,z]=p(0,0,0),[a,,b]=p(1,0,0);
  const dx=Math.round(a-x),dz=Math.round(b-z);
  const side=dx>0?'W':dx<0?'E':dz>0?'N':'S';
  const lights=[];
  for(const q of palaceLights(upper)) {
    const [e,s,wall]=q;
    if(side!==wall) continue;
    const u=dx*(s-x)+dz*(-11-e-z);
    if(Math.abs(u)>=width/2 || Math.abs(dz*(s-x)-dx*(-11-e-z))>2.01) continue;
    lights.push({u,w:q[3],...sash(q,upper)});
  }
  return lights.sort((a,b)=>a.u-b.u);
}

// Offset from the plane of the façade towards the room. The outer bars
// stand about 10 cm proud of that plane. Glass beds are 19.5 cm apart.
export const innerSetback=.16;
export function projection(e,s,side) {
  if(side==='W') return e===-9?2:Math.abs(s)<13?1.5:1;
  if(side==='E') return e===13?.5:1;
  return 0;
}
