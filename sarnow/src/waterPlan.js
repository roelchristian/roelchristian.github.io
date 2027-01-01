export const forcePump=[12.32,50.03,1.26,1.44];
export const headerTank=[10.24,53.38,1.94,1.36];
export const slopSink=[12.47,-58.83,.68,1.04];
export const sanitaryFittings=[
  [-1,forcePump[0],forcePump[1],'Force pump'],
  [0,slopSink[0],slopSink[1],'Slop sink'],
  [2,headerTank[0],headerTank[1],'Water cistern']
];

// Branches beneath the ground floor, above the vaults. Each leg goes from
// a stack foot to a rodding eye outside the foundation. The interceptor
// follows the service verge east of the court. These buried routes stay
// off the pedestrian plan. Only their flush inspection fittings draw.
export const branches=[
  [[-4.05,-54.28],[1.67,-49.09],[12.8,-58.83],[21.56,-60.44],[30.96,-49.29],[30.96,-50.17]],
  [[-11.04,60.68],[-4.76,62.58],[-2.12,60.43],[9.9,8.65],[30.68,49.59]]
];
export const collector={x:68,z:-78,width:3.8,length:5,depth:3.2};
export const spur=[[62.87,-79.14],[65.5,-78.6],[collector.x,collector.z]];
export const drains=branches.map((side,i)=>{
  const eye=[i?59:-59,-78];
  // Depths below the court. A drop at the south eye compensates
  // for the shorter run. The two branches meet at a common invert.
  const main=[eye,[eye[0],-80],[68,-80],[collector.x,collector.z+2]];
  const depths=Array(main.length).fill(1.875);
  for(let j=main.length-2;j>=0;j--)
    depths[j]=depths[j+1]-Math.hypot(
      main[j+1][0]-main[j][0],main[j+1][1]-main[j][1])/120;
  return {eye,legs:side.map(([e,s])=>[[s,-11-e],eye]),main,depths};
});
