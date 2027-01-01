// The south opening meets the lane beside the school.
export const paddock=[[56,-337.5],[56,-279],[5,-279],[5,-398],[13,-411],[56,-411],[56,-342.5]];
export const paddockRails=paddock.slice(1).map(([x,z],i)=>[...paddock[i],x,z]);
export const paddockHorses=[[27,-361,.72,0,true],[43,-368,-.85,3,false],[17,-379,2.74,1,true]];
export const paddockView={label:'Paddock',slug:'paddock',aliases:'Koppel konie horses padok',
  x:60,z:-340,yaw:-1.87,pitch:.025};
