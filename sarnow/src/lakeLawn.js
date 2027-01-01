// Southings and westings from the garden front. Preserve exact junctions
// when rounding the turns, including the crossing on each side of the lawn.
function walk(nodes){
  const line=[];
  for(let i=0;i<nodes.length-1;i++){
    const a=nodes[i-1]||nodes[i],b=nodes[i],c=nodes[i+1],d=nodes[i+2]||c;
    const n=Math.ceil(Math.hypot(b[0]-c[0],b[1]-c[1])/2);
    line.push(b);
    for(let j=1;j<n;j++){
      const t=j/n,u=1-t;
      line.push(b.map((x,k)=>x+(c[k]-x)*t*t*(3-2*t)+.5*u*t*(u*(c[k]-a[k])-t*(d[k]-x))));
    }
  }
  return [...line,nodes.at(-1)];
}
export const northernCross=[-83,222],southernCross=[83,222];
export const shoreJunction=[0,318/1.1];
export const northLawnWalk=walk([[-58,177],[-63,188],[-78,203],northernCross,[-85,234],[-76,243],[-57,248],[-45,257],[-58,266],[-75,273],[-70,280],[-55,285],[-30,289.1],shoreJunction]);
export const southLawnWalk=walk([[58,177],[64,189],[78,202],southernCross,[94,237],[84,245],[55,251],[47,261],[72,270],[89,280],[70,290],[37,294],shoreJunction]);
