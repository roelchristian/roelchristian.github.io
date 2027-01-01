// The gate centres follow stableDetails and buildings. Work along the ridge
// (u), with v positive towards the double doors, then record world offsets.
function range(id,label,x,z,w,d,h,bays) {
  const coach=id==='coach', long=d>w, L=long?d:w, D=long?w:d;
  const doors=[],windows=[],items=[],rooms=[],lamps=[];
  const front=long?coach?'x-':'x+':'z+',rear=long?coach?'x+':'x-':'z-';
  const end=long?'z':'x', pitch=L/bays;
  for(let i=0;i<bays;i++){
    const u=(i+.5-bays/2)*pitch;
    doors.push([front,u,long?coach?4.76:2.96:4.5]);
    if(i===Math.floor(bays/2)) doors.push([rear,0,1.54]);
    else windows.push([rear,u,1.22]);
    if(long && i+1<bays)
      for(const a of coach?[-1.68,1.68]:[0]) windows.push([front,u+pitch/2+a,1.27]);
  }
  const count=Math.floor(D/3.15);
  for(const side of ['+','-']) for(let i=0;i<count;i++)
    windows.push([end+side,D*((i+.5)/count-.5),1.22]);
  const point=(u,v)=>long?[coach?-v:v,u]:[u,v];
  const rect=(u,v,a,b)=>[...point(u,v),long?b:a,long?a:b];
  const item=(kind,u,v,a,b,...args)=>items.push([kind,...rect(u,v,a,b),...args]);
  const room=(name,u,v,a,b)=>rooms.push([name,...rect(u,v,a,b)]);
  const lamp=(u,v)=>lamps.push(point(u,v));
  if(coach) {
    // Park the vehicles behind the transverse gangway. Keep the small rear
    // entrance and the wide apron in front of each pair of gates clear.
    for(const [u,body] of [[-17,0],[-10,1],[-5,2],[6,0],[15,1]]) {
      item('vehicle',u,-3.5,2.14,6.3,body);
      lamp(u,0);
    }
    for(const side of [-1,1]) {
      item('bench',side*20.94,3,1.14,5.2);
      item('wheels',side*10,8.56,5.7,.88);
      item('locker',side*12,-8.6,5.5,.86);
      for(const v of [-.05,5.3]) item('pillar',side*7.35,v,.28,.28);
      lamp(side*7,5);
    }
    room('Coach house',0,0,L,D);
  } else if(id==='harness') {
    for(const side of [-1,1]) {
      item('bench',side*5,-3.65,1.25,4.2);
      item('collars',side*3.31,-7.17,3.64,.9);
      item('locker',side*5.05,5.32,1.15,3.2);
      for(const v of [-3.75,3.75]) {
        item('saddles',side*7.83,v,1.24,6);
        lamp(side*3.08,v);
      }
      item('stand',side*3.24,1.95,1.3,1);
    }
    room('Saddlery',0,-4,L,8);
    room('Harness room',0,4,L,8);
  } else {
    const workers=!long, riding=id==='stable';
    // A pair of runs with the first box on either side open for inspection.
    // Closed boxes have one footprint, open ones just the partitions and manger.
    const n=riding?2:workers?4:5, step=(L/2-1.88)/n;
    const v=-D/2+2.45;
    for(const side of [-1,1]){
      for(let j=0;j<n;j++){
        const u=side*(1.45+(j+.5)*step);
        const coat=(j+2+(side>0?2:0)+(workers?2:0))%5;
        if(!j) {
          item('partition',u-side*(step/2-.07),v,.14,4.2);
          item('partition',u+side*(step/2-.07),v,.14,4.2);
          item('manger',u,v-1.75,step-.29,.67);
        } else item('stall',u,v,step,4.2,j===3 && side===1?-1:coat,side);
      }
      const gap=pitch-(long?3.7:5.25);
      for(let j=0;j<Math.floor(bays/2);j++) {
        const u=side*(j+.5)*pitch;
        if(workers&&j===1&&side>0) {
          item('farrier',u,D/2-1.04,gap,1.3);
          room('Shoeing floor',u,3.94,pitch,6.04);
        } else if(workers) item('locker',u,D/2-.88,gap,.93);
        else item('stall',u,-v,gap,4.2,j===1?-1:side===1?1:3,side);
      }
      item('bench',side*(L/2-1),0,1.05,3.6);
    }
    for(let i=0;i<bays;i++) lamp((i+.5-bays/2)*pitch,0);
    room(riding?'Riding horses':workers?'Draught horses':'Carriage horses',0,0,L,D);
  }
  return {id,label,x,z,w,d,h,doors,windows,items,rooms,lamps};
}

export const studPlans=[
  range('stable','Riding stable',231,-273.2,14,22,3.75,3),
  range('carriage','Carriage stables',231,-310.5,14,44,4.35,5),
  range('coach','Coach house',270,-314,19,44,4.4,3),
  range('workhorses','Working stable',268,-246.9,35,14.5,4.05,5),
  range('harness','Harness room',273,-271,17.6,16,3.6,3)
];
