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
  // Vary the linen, chest and utensils by household without consuming
  // the landscape's planting sequence. The chest doubles as a worktop.
  const seed=Math.abs(x*19+z*7+farm*23);
  const shade=dyes[seed%4];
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
  // Inner trim and the open leaf share the nominal door width.
  for(const [i,u] of centres.entries()) {
    const colour=dyes[(seed+i)%4];
    if(!lodging){
      // The outer face of the chest lid sits below this wall shelf.
      const shelf=u+2.08;
      block(shelf,1.47,3.59,1.4,.065,.39,pine);
      block(shelf,1.535,3.71,1.4,.32,.095,oak);
      // A narrow runner reaches as far as the sleeping recess.
      const at=(k,z)=>p(u+k*.49,.008,z);
      quad(at(-1,-1.29),at(1,-1.29),at(1,2.43),at(-1,2.43),colour);
      register(p(shelf,1.36,3.48),1.28,()=>{
        for(const t of [-1,1]){
          block(shelf+t*.51,1.3,3.61,.065,.17,.33,oak);
          const r=shelf+t*.42;
          ring(...p(r,1.535,3.53),.077,.19,.112,t<0?colour:0x876145,7);
          ring(...p(r,1.725,3.53),.112,.068,.058,t<0?colour:0x876145,7);
        }
        for(let j=0;j<4;j++)ring(...p(shelf,1.535+.043*j,3.52),.095,.043,.127,j%2?linen:colour,8);
      });
      register(p(u-.93,1.24,.82),2.7,()=>{
        // Aprons hang from the pegs on the kitchen side.
        block(u-1.86,1.68,-.579,1.74,.145,.075,oak);
        for(let j=0;j<4;j++)block(u-2.52+j*.43,1.73,-.49,.047,.049,.13,pine);
        for(const t of [-1,1]){
          const peg=u-1.875+t*.645;
          block(peg,1.42,-.47,.47,.036,.036,pine);
          block(peg,1.45,-.47,.04,.28,.036,pine);
          const hem=(a,h,w)=>p(peg+a*w,h,-.458);
          quad(hem(-1,.59,.258),hem(1,.59,.258),hem(1,1.45,.16),hem(-1,1.45,.16),t<0?linen:colour);
        }
        for(const v of [-1.16,-1.06,2.19,2.29])
          quad(p(u-.49,.014,v),p(u+.49,.014,v),p(u+.49,.014,v+.05),p(u-.49,.014,v+.05),linen);
      });
    }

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
    const dye=dyes[(Math.floor(u+13)+seed)%4];
    const body=(h,c)=>block(u,0,v,b,h,t,c);
    const detail=f=>register(p(u,.9,v),2.6,f);
    surface(0);
    switch(kind){
      case 'wall':case 'partition':
        surface(30);body(height-.12,wash);break;
      case 'leaf':
        body(2.08,shade);
        detail(()=>{
          for(const h of [.28,1.72]){
            block(u-.052,h,v,.036,.1,t-.04,pine);
            block(u+.055,h,v+t*.25,.034,.052,t*.55,iron);
          }
          block(u-.058,.88,v-t*.42,.056,.21,.088,iron);
          block(u-.12,1.01,v-t*.39,.13,.041,.14,oak);
        });break;
      case 'stove':{
        body(.94,0xc8b99c);
        block(u,.94,v,b,.05,t,iron);
        block(u,.99,v-.27,b-.15,.94,.64,linen);
        block(u,.28,v+t/2,.43,.33,.06,iron);
        surface(37);
        // A bent flue from the lodging kitchen reaches the ridge below the roof.
        const flue=lodging?-1.24:v-.27;
        block(u,1.93,v-.27,.47,height-1.93,.46,linen);
        // Keep the elbow below the rear roof slope and within the wall.
        if(lodging)block(u,height-.4,(v-.27+flue)/2,.47,.39,flue-v+.73,0x965539);
        block(u,height-.06,flue,.47,3.32,.46,0xa16244);
        block(u,height+3.26,flue,.65,.15,.66,0x724234);
        detail(()=>{
          ring(...p(u,.99,v+.3),.157,.23,.21,iron,7);
          ring(...p(u,1.22,v+.3),.22,.043,.11,iron,7);
          block(u,1.263,v+.3,.09,.04,.07,oak);
          for(const t0 of [-1,1])block(u+t0*.21,1.155,v+.3,.13,.044,.075,iron);
          for(const t0 of [-1,1])block(u+t0*.156,.3,v+t/2+.041,.04,.288,.025,0x8b745f);
          block(u,.414,v+t/2+.065,.34,.041,.035,iron);
        });
        break;
      }
      case 'bunk':case 'bed':{
        const double=kind==='bunk',s=Math.sign(v);
        for(const h of double?[.4,1.57]:[.4]){
          block(u,h-.18,v,b,.18,t,oak);
          block(u,h,v,b,.16,t-.16,linen);
          block(u,h+.16,v-s*.245,b,.076,1.36,dye);
          detail(()=>block(u,h+.16,v+s*.69,b-.15,.124,.42,linen));
        }
        // High solid footboards made the upper beds inaccessible.
        // The two rails carry both slats. The rungs sit on their inset faces.
        if(double){
          block(u,0,v+s*(t/2-.04),b,1.87,.08,pine);
          const foot=v-s*(t/2-.04);
          for(const k of [-1,1])block(u+k*.45,0,foot,.1,1.87,.08,pine);
          detail(()=>{
            for(const y of [.12,.53,.94,1.35,1.76])block(u,y,foot,.81,.065,.076,pine);
            block(u,0,v,.7,.19,.85,dye);
          });
        }else for(const k of [-1,1])block(u,0,v+k*(t/2-.035),b,k<0?.8:.49,.07,pine);
        detail(()=>{
          for(const h of double?[.56,1.73]:[.56]){
            for(const f of [.43,.51])block(u,h+.076,v-s*(.27+f),b-.07,.011,.041,linen);
          }
        });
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
          block(u-.11,h,v-.44,.41,.038,.29,pine);
          ring(...p(u-.11,h+.038,v-.44),.135,.095,.162,0xbe8043,7,.73);
          ring(...p(u-.11,h+.133,v-.44),.162,.059,.092,0xa76935,7,.73);
          if(lodging)for(const k of [-1,1]){
            ring(...p(u,h,v+k*.96),.094,.1,.15,dye,8);
            block(u+.27,h,v+k*.96,.04,.021,.29,oak);
          }
        });
        break;
      }
      case 'washstand':
        for(const k of [-1,1])block(u+k*.7,0,v,.12,.69,.51,oak);
        block(u,.69,v,b,.065,t,pine);
        detail(()=>{
          ring(...p(u,.755,v),.17,.14,.257,0x997963,9);
          ring(...p(u,.895,v),.218,.003,.218,0x96a3a4,9);
          ring(...p(u+.57,.755,v),.095,.21,.14,dye,7);
          block(u-.51,.755,v,.31,.056,.43,linen);
        });break;
      case 'chest':
        body(.54,dye);block(u,.54,v,b+.06,.08,t+.05,oak);
        detail(()=>{
          block(u,.4,v-t/2,.12,.22,.04,iron);
          for(const k of [-1,1])block(u+k*.45,.034,v-t/2-.009,.049,.476,.023,iron);
          const family=centres.findIndex(x=>Math.abs(x-u+2.08)<.01);
          chestWork(p,block,u,v,farm,(seed+family)%3,dye);
        });break;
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

// The lid is 1.24 by .67 m. Food vessels, folded dowry linen and the
// tools laid aside after work all stand clear of its rim and the wall.
function chestWork(p,block,u,v,farm,variant,dye){
  const pot=(x,h,r,a,b,c)=>ring(...p(u+x,h,v),r,a,b,c,8);
  const base=.62;
  if(!variant){
    for(let j=0;j<3;j++)block(u-.18,base+j*.06,v,.64-j*.039,.06,.47,j===1?dye:linen);
    block(u+.36,base,v,.24,.08,.35,oak);
    block(u+.36,base+.08,v,.25,.035,.36,pine);
  }else if(farm===2){
    // Wound wool and bobbins on a board.
    block(u,base,v,1.08,.028,.49,pine);
    for(const k of [-1,0,1]){
      const x=.31*k;
      pot(x,.648,.082,.22,.082,oak);
      pot(x,.661,.13,.193,.13,k===0?dye:linen);
      pot(x,.868,.048,.09,.048,pine);
    }
  }else if(farm===5||farm===3){
    // Shallow setting pans and a crook of earthenware.
    for(let i=0;i<3;i++)pot(-.22,base+i*.071,.183,.071,.24,linen);
    pot(.28,base,.123,.30,.169,dye);
    pot(.28,.92,.169,.095,.077,dye);
  }else if(farm===4||farm===6){
    // A mallet and a few sharpened hardwood wedges.
    block(u,base,v-.105,.71,.054,.055,pine);
    block(u-.34,base,v-.105,.16,.135,.32,oak);
    for(const k of [-1,0,1])block(u+.12+.155*k,base,v+.135,.11,.095,.2,oak);
  }else{
    // Grain measures, with a strickle resting across the larger hoop.
    for(const k of [-1,1]){
      const r=k<0?.165:.205;
      pot(k*.269,base,r,.24,r,pine);
      for(const h of [.65,.812])pot(k*.269,h,r+.006,.023,r+.006,iron);
    }
    block(u+.269,.86,v,.56,.027,.051,oak);
  }
}
