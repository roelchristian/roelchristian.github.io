import {roseAxis} from './roseWalk.js';
// West-facing porch on the rose axis. Retain the chapel survey as the
// joinery datum, so the gallery, vault and nave move together.
export const chapelOffset=roseAxis-81;
export const chapelPoint=([x,z])=>[x+chapelOffset,z+108];
export const chapelRect=([x,z,u,v])=>[x+chapelOffset,z+108,u+chapelOffset,v+108];
export const chapel=[[77,38],[77,27],[79,24],[83,24],[85,27],[85,38]].map(chapelPoint);
export const porch=[[79.3,40],[79.3,38],[82.7,38],[82.7,40]].map(chapelPoint);
export const sacristy=[[73.5,32],[73.5,27],[77,27],[77,32]].map(chapelPoint);
export const rectory=[[116.75,143],[116.75,129],[127.25,129],[127.25,143]];
export const chapelWriter=write=>{
  const at=([x,y,z])=>[x+chapelOffset,y,z+108];
  return (a,b,c,...colour)=>write(at(a),at(b),at(c),...colour);
};
