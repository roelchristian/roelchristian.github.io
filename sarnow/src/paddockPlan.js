// Rounded corners keep the timber rail clear of the stable lane.
// The open southern gate gives a four-metre passage from the yard.
export const paddock=[[91,-105],[91,-131],[87,-137],[78,-140],[62,-140],
  [56,-136],[54,-127],[54,-107],[58,-101],[65,-99],[86,-99],[91,-101]];
export const paddockRails=paddock.slice(1).map(([x,z],i)=>[...paddock[i],x,z]);
export const paddockHorses=[[66,-111,.72,0,true],[73,-117,-.85,3,false],[79,-128,2.74,1,true]];
export const paddockView={label:'Paddock',slug:'paddock',aliases:'Koppel konie horses padok',
  x:51,z:-112,yaw:1.54,pitch:-.03};
