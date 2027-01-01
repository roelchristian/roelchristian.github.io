// Rounded timber rails beyond the coach court. A four-metre break in
// the west fence is on the same centreline as the iron stable gates.
export const paddock=[[246,-350],[224,-350],[217,-353],[213,-360],[213,-382],
  [216,-389],[223,-392],[255,-392],[262,-389],[266,-381],[266,-359],[261,-352],
  [256,-350],[250,-350]];
export const paddockRails=paddock.slice(1).map(([x,z],i)=>[...paddock[i],x,z]);
export const paddockHorses=[[237,-361,.72,0,true],[253,-368,-.85,3,false],[227,-379,2.74,1,true]];
export const paddockView={label:'Paddock',slug:'paddock',aliases:'Koppel konie horses padok',
  x:248,z:-346,yaw:-.22,pitch:.025};
