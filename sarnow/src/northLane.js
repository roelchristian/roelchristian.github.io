// Cart wheels have cut into the soft shoulder at passing places.
// Preserve the continuous wheel tracks in the road sheet, including
// through the tapered ends. Keep both timber bridge decks clear.
import {station} from './northVerge.js';
import {register} from './exteriorDetail.js';
import {quad,randomStream,surface,tint,ring} from './mesh.js';

export function northLane(terrain){
  const rng=randomStream(18850806);
  const point=(m,d,lift)=>{
    const [x,z]=station(m,d);
    return [x,terrain(x,z)+lift,z];
  };
  surface(16);
  for(const [start,side,length,reach] of [
    [161,-1,16,.65],[348,1,31,1.42],[472,-1,13,.78],
    [615,1,18,.92],[692,-1,22,1.18],[865,1,29,1.45],
    [963,1,14,.62],[1117,-1,26,1.24],[1192,1,12,.73]
  ]){
    let last;
    for(let i=0;i<=length;i++){
      const m=start+i;
      const depth=Math.sin(Math.PI*i/length)*reach*(.88+.18*rng());
      const row=[0,.42,.69,1].map(f=>point(m,side*(2.12+depth*f),.041));
      if(last)for(let j=0;j<3;j++){
        const colour=tint([0xa38a67,0x826b50,0x99815f][j],.94+rng()*.12);
        const [a,b]=side>0?[last,row]:[row,last];
        quad(a[j],a[j+1],b[j+1],b[j],colour);
      }
      last=row;
      if(depth>.35)for(let j=0;j<2;j++){
        const [x,y,z]=point(m+rng(),side*(2.14+depth*(.72+.43*rng())),.015);
        const r=.042+.076*rng();
        const colour=tint(0xa29680,.77+.43*rng());
        const pebble=()=>{surface(16);ring(x,y-.025,z,r,.061+r*.3,r*.48,colour,4,.72,false)};
        if(j===0)pebble();
        else register([x,y,z],.24,pebble);
      }
    }
  }
  // Shallow, broken side drains above each bridge and on the rise.
  // Interrupt the sod lip at the cart entrances. Charcoal-coloured
  // wet silt shows between the broken stones of the narrow invert.
  for(const [start,side,n] of [[61,1,11],[187,-1,12],[391,1,16],
    [576,-1,20],[674,1,16],[797,-1,17],[930,-1,12],[1020,1,21]]){
    let last;
    for(let j=0;j<=n;j++){
      const m=start+1.64*j,bank=3.07+.13*Math.sin(m*.41);
      const taper=Math.min(1,j*.52,(n-j)*.48),spread=taper*(.87+.25*rng());
      const row=[[-.52,.05],[-.23,.16],[-.08,.036],[.1,.029],[.39,.22],[.62,.04]]
        .map(([r,h])=>point(m,side*(bank+r*spread),.024+h*spread));
      if(last){
        const [a,b]=side>0?[last,row]:[row,last];
        for(let k=0;k<5;k++){
          const hue=[0x94815a,0x705637,0x463d2e,0x645137,0x70703d][k];
          quad(a[k],a[k+1],b[k+1],b[k],tint(hue,.86+.23*rng()));
        }
      }
      last=row;
    }
    const centre=point(start+.82*n,side*3.07,0);
    register(centre,n+1,()=>{
      surface(16);
      const rand=randomStream(start);
      for(let i=0;i<n;i++){
        const m=start+2+rand()*(n*1.64-4),r=.045+rand()*.088;
        const [x,y,z]=point(m,side*(3.07+.13*Math.sin(m*.41)+(rand()-.5)*.24),.024);
        ring(x,y,z,r,r,.48*r,tint(0x88775d,.74+.47*rand()),4,.86,false);
      }
    });
  }
  // Paired ruts swing out of the wheelway at the loading place and
  // fan into the cultivated strips nearer Sarnów. No new through roads.
  for(const [m,side,run,reach] of [[169,-1,9,7],[355,1,12,10],[872,1,10,8],[1119,-1,12,4.1]]){
    for(const wheel of [-1,1]){
      let last;
      for(let j=0;j<=12;j++){
        const t=j/12,angle=t*1.42,spread=.105+.045*Math.sin(j*1.8);
        const row=[-spread,spread].map(e=>{
          const shift=wheel*.74+e;
          return point(m+run*Math.sin(angle)-shift*Math.sin(angle),
            side*(1.4+reach*(1-Math.cos(angle))+shift*Math.cos(angle)),.059);
        });
        if(last)quad(...last,row[1],row[0],j%3?0x806748:0x8b7354);
        last=row;
      }
    }
  }
  surface(0);
}
