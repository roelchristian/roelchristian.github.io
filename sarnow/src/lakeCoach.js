// The wood road, the two sheltered halts and the bridge decks are retained.
// Survey each new reach only once, using the original end stations so the
// riding graph, the minimap and both directions of travel agree at the forks.
export function makeLakeCoach({pleasureCircuit,parkRoads,pleasureRoads,erlenSweep,prospectSweep}) {
  const station=(x,z)=>pleasureCircuit.find(([u,v])=>Math.hypot(u-x,v-z)<.01);
  const roads=[];
  function sweep(start,...curves){
    const line=[start];
    for(const [a,b,c] of curves){
      const p=line.at(-1);
      const d=(u,v)=>Math.hypot(u[0]-v[0],u[1]-v[1]);
      const steps=Math.ceil((d(p,a)+d(a,b)+d(b,c))/5);
      for(let i=1;i<steps;i++){
        const t=i/steps,r=1-t;
        line.push(p.map((x,k)=>r*r*r*x+3*r*r*t*a[k]+3*r*t*t*b[k]+t*t*t*c[k]));
      }
      line.push(c);
    }
    roads.push(line);
    parkRoads.push([line,4]);
    pleasureRoads.add(line);
  }
  // Rise above the alders, leaving the timber lane on the far slope.
  sweep(station(-274,506),
    [[-246,530],[-309,537],[-304,580]],
    [[-299,623],[-313,656],[-266,661]],
    [[-219,666],[-226,626],[-192,620]],
    [[-169,616],[-158,632],station(-152,652)]);
  // A separate uphill passage between the two lay-bys leaves the
  // Seehaus carriage and its private entrance below the through road.
  sweep(erlenSweep.find(([x])=>x===-82.5),
    [[-68,734],[-78,761],[-58,762]],
    [[-38,763],[-40,749],[-26,749]],
    [[-19,749],[-15,757],prospectSweep.find(([x])=>Math.abs(x+7)<.01)]);
  // The western meadow. Pass below the high walk, clear of the cove.
  sweep(station(39,735),
    [[78,728],[99,725],[133,728]],
    [[174,732],[206,703],[242,683]],
    [[276,664],[297,651],[336,636]],
    [[389,616],[419,592],[447,592]],
    [[457,592],[467,592],station(475,596)]);
  // Beyond the inlet, rise obliquely to the pasture rather than turning
  // directly uphill. Return through the existing gap in the oak pales.
  sweep(station(552,572),
    [[574,548],[611,541],[604,520]],
    [[595,493],[555,491],[534,466]],
    [[516,445],[506,414],[469,406]],
    [[434,398],[412,386],[384,392]],
    [[354,398],[342,440],station(319,435)]);
  // Stay on the garden side of the deer fence. Spread the final ascent
  // across the whole spur instead of taking the steep old ice-house bend.
  sweep(station(288,422),
    [[256,422],[256,384],[230,372]],
    [[204,360],[163,364],[142,342]],
    [[126,325],[110,301],station(110,278)]);
  return roads;
}
