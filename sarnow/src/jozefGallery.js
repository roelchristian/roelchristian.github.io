// Views of Vienna, Landshut and the countryside. The
// silhouettes are drawn in the plane of the paper inside the gilt slip.
import {quad,tri,tint} from './mesh.js';
import {bound} from './jozefEffects.js';

function watercolour({B,p,use},view) {
  const gold=0xb69554,ink=0x554535;
  B(0,.028,1.41,1.61,.056,1.09,ink);
  use(69);
  B(0,.057,1.435,1.56,.014,1.04,gold);
  B(0,.068,1.465,1.5,.018,.98,0x785432);
  B(0,.078,1.488,1.454,.012,.934,0xdfbf79);
  use(0);
  B(0,.085,1.502,1.426,.01,.906,0xebe0ca);
  B(0,.093,1.455,.23,.009,.041,gold);
  const at=(x,h,i)=>p(1.26*(x-.5),.091+i*.0015,1.589+.73*h);
  const wash=(x,r,b,h,i,c)=>quad(at(x,b,i),at(r,b,i),at(r,h,i),at(x,h,i),c);
  wash(0,1,0,1,0,[0xc0cbd0,0xe7d5b4,0xd5d9d0][view]);
  for(let j=0;j<3;j++){
    const ridge=x=>.63-.102*j+.053*Math.sin(9*x+j+view*2)+.026*Math.cos(23*x-j);
    for(let n=0;n<16;n++){
      const a=n/16,b=(n+1)/16;
      quad(at(a,.26,j+1),at(b,.26,j+1),at(b,ridge(b),j+1),at(a,ridge(a),j+1),
        [0xb5b4ac,0x87938b,0x5c725e][j]);
    }
  }
  wash(0,1,0,.29,4,view===2?0x948c55:0x819591);
  if(view<2) {
    for(let n=0;n<12;n++){
      const x=.078+n*.071,h=.397+.047*Math.cos(n*4);
      wash(x,x+.07,.286,h,5,tint(0xe1cfa6,.93+.1*Math.sin(n)));
      tri(at(x,h,6),at(x+.073,h,6),at(x+.041,h+.084,6),0x8c4c37);
      wash(x+.022,x+.035,.32,.354,6,ink);
    }
    // St Stephen’s spire, then the brick tower of St Martin.
    const x=view?.63:.38,h=view?.74:.6;
    wash(x-.027,x+.027,.32,h,7,view?0x955340:0x746456);
    tri(at(x-.034,h,8),at(x+.034,h,8),at(x,.94,8),0x42473e);
    for(let n=0;n<5;n++)wash(.22+.073*n,.31+.073*n,.16+.021*n,.17+.021*n,5,0xded3b8);
  }
  for(const x of [.042,.118,.84,.926]){
    const h=.47+.18*Math.cos(17*x+view);
    wash(x-.006,x+.006,.08,h,9,ink);
    tri(at(x-.041,.21,10),at(x+.046,.21,10),at(x,h+.1,10),0x394c3f);
  }
}

export function gallery({place,detail,rug,lamp}) {
  // The path bends towards the balcony on the lake side of the saloon door.
  rug(-6.17,50.13,10.78,1.39,0x743d37,false,'wilton');
  lamp(-4.37,50);
  lamp(-9.56,50);
  for(const [i,e] of [-2.23,-5.89,-9.34].entries())
    detail(e,48.102,'S',f=>watercolour(f,i));
  place(-11.87,48.57,'S',1.61,.68,'sofa',0x465a60,'wool');
  place(-2.3,51.62,'N',1.8,.48,'table',0x67432d);
  detail(-2.3,51.62,'N',f=>{
    bound(f,-.42,.003,.79,.51,.353,.045,0x513a2e);
    bound(f,-.4,0,.837,.441,.325,.029,0x36524b);
    const {B,R,use}=f;
    use(69);
    R(.48,0,.79,.109,.036,.098,0xb69457,10);
    R(.48,0,.826,.056,.157,.029,0x97743a,8);
    R(.48,0,.983,.039,.032,.063,0xc6a55b,10);
    use(0);
    R(.48,0,1.015,.019,.15,.018,0xede1bd,8);
    B(.48,0,1.165,.004,.004,.013,0x43362b);
  });
  detail(-2.3,51.898,'N',f=>watercolour(f,2));
}
