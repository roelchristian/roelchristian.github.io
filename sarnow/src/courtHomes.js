import {frame} from './buildings.js';
import {terrain} from './estate.js';
import {surface,tint,ring,quad} from './mesh.js';
import {register} from './exteriorDetail.js';
import {homePlans} from './courtHomePlan.js';
export {homeBlocked} from './courtHomePlan.js';

const oak=0x67472f,pine=0xa57348,linen=0xe4d9be,iron=0x35302c;
const dyes=[0x824834,0x434e66,0x826041,0x426058];
export function drawCourtHome({x,z,w,d,a,farm,kind}){
  const {block,roof,p,bay}=frame(x,terrain(x,z)+.08,z,a);
  const lodging=kind==='lodging', {parts,centres,gap}=homePlans[kind];
  const wash=tint(0xeadbbd,.92+.06*Math.sin(x+z)),height=lodging?3.25:2.85;
  const shade=dyes[farm%4];
  surface(13);
  block(0,-.92,0,w+.09,.91,d+.09,0x9e907c);
  surface(61);
  block(0,-.09,0,w,.09,d,pine);
  roof(0,height,0,w+.98,d+1,2.55,w-5,.12,farm%3?0x695647:0x7c6451,false,42);
  // Give the inner faces the same sash positions as the lane elevation.
  function window(u,y,side,b,h) {
    bay(u,y,side*d/2,b,h,side);
    const v=side*(d/2-.23);
    function pane(x,l,a,c,offset,col){
      const pt=(k,j)=>p(x+k*a/2,l+j*c,v-side*offset);
      quad(pt(-1,0),pt(-1,1),pt(1,1),pt(1,0),col);
    }
    surface(2);
    pane(u,y,b,h,0,0x98aeb0);
    surface(0);
    pane(u,y,.057,h,.01,oak);
    pane(u,y+h/2-.025,b,.05,.015,oak);
    register(p(u,y,v),1.6,()=>block(u,y-.08,v,b+.14,.08,.32,pine));
  }
  for(const u of centres) {
    block(u,2.16,d/2-.11,gap,height-2.16,.22,wash);
    block(u,2.08,d/2,gap+.27,.14,.23,shade);
    for(const s of [-1,1])block(u+s*gap/2,0,d/2,.09,2.1,.21,oak);
    block(u,-.06,d/2+.18,gap+.17,.09,.61,0x928571);
    window(u-2,.94,1,1.01,.94);
    window(lodging?2:u,1,-1,.84,.89);
    if(lodging)for(const s of [-1,1])for(const v of [-1,1])
      for(const dx of [6.64,9.24])window(s*dx,.99,v,.91,1.08);
  }
  for(const part of parts){
    const {kind,x:u,z:v,a:b,b:t}=part;
    const dye=dyes[(Math.floor(u+13)+farm)%4];
    const body=(h,c)=>block(u,0,v,b,h,t,c);
    const detail=f=>register(p(u,.9,v),2.6,f);
    surface(0);
    switch(kind){
      case 'wall':case 'partition':
        surface(30);body(height-.12,wash);break;
      case 'stove':{
        body(.94,0xc8b99c);
        block(u,.94,v,b,.05,t,iron);
        block(u,.99,v-.27,b-.15,.94,.64,linen);
        block(u,.28,v+t/2,.43,.33,.06,iron);
        surface(37);
        // A bent flue from the lodging kitchen reaches the ridge below the roof.
        const flue=lodging?-1.24:v-.27;
        block(u,1.93,v-.27,.47,height-1.93,.46,linen);
        if(lodging)block(u,height-.05,-2.49,.47,.46,2.96,0x965539);
        block(u,height,flue,.47,3.26,.46,0xa16244);
        block(u,height+3.26,flue,.65,.15,.66,0x724234);
        detail(()=>ring(...p(u,.99,v+.3),.157,.23,.21,iron,7));
        break;
      }
      case 'bunk':case 'bed':{
        const double=kind==='bunk',s=Math.sign(v);
        for(const h of double?[.4,1.57]:[.4]){
          block(u,h-.18,v,b,.18,t,oak);
          block(u,h,v,b,.16,t-.04,linen);
          block(u,h+.16,v-s*.27,b,.076,1.44,dye);
          detail(()=>block(u,h+.16,v+s*.71,b-.15,.124,.45,linen));
        }
        for(const k of [-1,1])block(u,0,v+k*t/2,b,double?1.87:.74,.075,pine);
        break;
      }
      case 'bench':case 'table':{
        const table=kind==='table',h=table?.79:.46;
        for(const s of [-1,1])block(u,0,v+s*t*.38,b-.09,h-.08,.1,oak);
        block(u,h-.08,v,b,.08,t,pine);
        if(table)detail(()=>{
          block(u,h,v,b,.012,.45,linen);
          ring(...p(u,h+.012,v),.1,.11,.166,0x975631,8);
          ring(...p(u+.19,h,v+.41),.067,.162,.087,dye,6);
        });
        break;
      }
      case 'chest':
        body(.54,dye);block(u,.54,v,b+.06,.08,t+.05,oak);
        detail(()=>block(u,.4,v-t/2,.12,.22,.04,iron));break;
      case 'garden':
        block(u,-.24,v,b,.25,t,0x745435);
        for(const s of [-1,0,1])block(u+s*.99,.01,v,.64,.13,t-.19,s?0x566236:0x798042);
        detail(()=>{
          for(const s of [-1,0,1])for(let j=-3;j<=3;j++)
            ring(...p(u+s*.99,.14,v+j*.39),.18,.125,.105,s?0x677740:0x828b4b,5);
        });break;
      case 'stack':
        block(u,-.31,v,b,1.27,t,oak);
        detail(()=>{for(let j=0;j<6;j++)block(u,j*.16,v+t/2,b-.043*(j%3),.127,.08,pine);});
        break;
      case 'coop':case 'privy':{
        const h=kind==='coop'?1.12:2.17;
        surface(25);block(u,-.48,v,b,h+.48,t,oak);
        block(u,.07,v+t/2,.74,h-.13,.074,kind==='coop'?iron:pine);
        roof(u,h,v,b+.31,t+.31,.39,b+.2,.06,0x50493c);
        break;
      }
    }
  }
  surface(0);
}
