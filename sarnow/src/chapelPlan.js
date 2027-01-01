// West-facing porch on the rose axis. Retain the chapel survey as the
// joinery datum, so the gallery, vault and nave move together.
export const chapelPoint=([x,z])=>[x-20,z+81];
export const chapelRect=([x,z,u,v])=>[x-20,z+81,u-20,v+81];
export const chapel=[[77,38],[77,27],[79,24],[83,24],[85,27],[85,38]].map(chapelPoint);
export const porch=[[79.3,40],[79.3,38],[82.7,38],[82.7,40]].map(chapelPoint);
export const sacristy=[[73.5,32],[73.5,27],[77,27],[77,32]].map(chapelPoint);
export const rectory=[[85.75,114],[85.75,100],[96.25,100],[96.25,114]];
export const chapelWriter=write=>{
  const at=([x,y,z])=>[x-20,y,z+81];
  return (a,b,c,...colour)=>write(at(a),at(b),at(c),...colour);
};
