// Cart wheels have cut into the soft shoulder at passing places.
// Preserve the continuous wheel tracks in the road sheet, including
// through the tapered ends. Keep both timber bridge decks clear.
import {station} from './northVerge.js';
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
        ring(x,y-.025,z,r,.061+r*.3,r*.48,tint(0xa29680,.77+.43*rng()),4,.72,false);
      }
    }
  }
  surface(0);
}
