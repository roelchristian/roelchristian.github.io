// Interpretive 1885 wayside yards. Local u runs along the railway, v
// towards the carriage road. All map, collision and mesh data share it.
import {box,quad,surface,ring,tint} from './mesh.js';
import {inscription} from './lettering.js';

export const northStationViews=[],northStationBuildings=[],northStationRails=[],northStationAprons=[];
const yards=[],sides=[-1,1];
function yard(x,z,label,slug,large){
  // Keep the local axes right-handed so lettering reads from the street.
  const at=(u,v)=>large?[x+v,z-u]:[x+u,z+v];
  const rect=(u,v,w,d)=>[...at(u,v),large?d:w,large?w:d];
  const [a,b]=at(0,47);
  northStationViews.push({x:a,z:b,slug,label,yaw:large?-Math.PI/2:0,pitch:.085,
    aliases:'station dworzec kolejowy stacja Bahnhof railway '+(large?'Dublany Kranzberg Krancberg Дубляни':'Добрівляни')});
  const blocks=[],lots=[],aprons=[];
  function lot(u,v,w,d,kind){
    lots.push([u,v,w,d,kind]);
    const footprint=rect(u,v,w,d);
    northStationBuildings.push(footprint);
    blocks.push(footprint);
  }
  function apron(u,v,w,d){
    aprons.push([u,v,w,d]);
    northStationAprons.push(rect(u,v,w,d));
  }
  const span=large?118:81;
  lot(0,12,large?22:16,10,'hall');
  lot(-44,13,large?23:15,8,'goods');
  lot(large?42:32,13,large?12:7,7,large?'house':'hut');
  if(large)lot(63,15,9,6,'shed');
  apron(0,38.5,large?48:36,43);
  apron(-44,38.5,large?25:19,43);
  apron(-21,28,12,12);
  apron(large?42:32,38,4,44);
  apron(span/2-24,4.5,span,5);
  // Passing loop and a short, independently accessible goods spur.
  northStationRails.push([[-span-64,0],[-span-50,-.5],[-span-14,-4.5],[-span,-5],
    [span,-5],[span+14,-4.5],[span+50,-.5],[span+64,0]].map(([u,v])=>at(u,v)));
  northStationRails.push([[-span-59,0],[-span-45,.6],[-span-9,4.55],[-span+6,5],[-27,5]].map(([u,v])=>at(u,v)));
  // Platform ends before the loading spur.
  const edge=large?10:7;
  for(const s of sides){
    blocks.push(rect(s*edge,3.25,.2,.2),rect(s*5,4.65,2.5,.5),rect(s*14,19,.16,.16));
  }
  blocks.push(rect(-44,8,large?25:17,2),rect(-27,5,.5,2.3),rect(-36,19,2,1.2));
  yards.push({x,z,at,rect,large,lots,blocks,aprons,span,label:label.replace(' station',''),edge});
}
yard(-5100,-15100,'Dobrowlany station','dobrowlany-station',false);
yard(-10500,-2750,'Dublany–Kranzberg station','dublany-station',true);

export function northStationBlocked(x,z){
  for(const yard of yards){
    if(Math.abs(x-yard.x)>90||Math.abs(z-yard.z)>90)continue;
    for(const [a,b,w,d] of yard.blocks)
      if(Math.abs(x-a)<w/2+.34&&Math.abs(z-b)<d/2+.34)return true;
  }
  return false;
}

const cream=0xf1dfb7,stone=0x968a76,oak=0x604330,pine=0x835b3b,
  green=0x304b42,iron=0x353534,brick=0x8a4834,glass=0x38494b;
function render(yard,level){
  const {x,z,at,rect,large,lots,aprons,span,label,edge}=yard;
  const base=level(x,z);
  const p=(u,h,v)=>{const [a,b]=at(u,v);return [a,base+h,b];};
  function beam(u,h,v,w,H,d,c){
    const [a,b,W,D]=rect(u,v,w,d);
    box(a,base+h,b,W,H,D,c);
  }
  const plane=(u,h,v,w,d,c)=>quad(p(u-w/2,h,v-d/2),p(u-w/2,h,v+d/2),
    p(u+w/2,h,v+d/2),p(u+w/2,h,v-d/2),c);
  surface(16);
  for(const [u,v,w,d] of aprons)if(v>7)plane(u,.047,v,w,d,0xb49c79);
  beam(span/2-24,0,4.5,span, .24,5,0xb7a78c);
  beam(span/2-24,.2,2.14,span,.076,.28,stone);
  // Timber sleeper tops only, in the immediate precinct. No small meshes
  // or new materials along the kilometres of plain line outside the yard.
  surface(25);
  for(let i=-span;i<=span;i++){
    const u=i*.85;
    plane(u,.101,0,.23,2.57,oak);
    plane(u,.102,-5,.23,2.57,oak);
    if(u< -27.15&&u> -span+6)plane(u,.103,5,.23,2.57,oak);
  }
  for(const s of sides){
    beam(-27,.03,5+s*.74,.29,1.04,.25,oak);
    beam(s*5,.61,4.65,2.5,.09,.5,pine);
    beam(s*5,.77,4.91,2.5,.31,.07,pine);
    for(const i of sides)beam(s*5+i*.88,.23,4.65,.12,.38,.46,green);
  }
  beam(-27,.91,5,.3,.26,2.25,0x87352b);
  for(const [u,v,w,d,kind] of lots){
    const hall=kind==='hall',goods=kind==='goods',timber=goods||kind==='shed'||kind==='hut';
    const high=hall&&large,H=high?7.69:hall?4.8:goods?4.05:3.37;
    const colour=timber?pine:large?0xd7b27f:0xdebf95;
    surface(16);
    beam(u,-.12,v,w+.25,goods?1.02:.56,d+.25,stone);
    surface(timber?25:30);
    beam(u,.4,v,w,H-.4,d,colour);
    surface(25);
    beam(u,H-.18,v,w+.55,.2,d+.55,timber?oak:cream);
    if(high)beam(u,4.64,v,w+.3,.19,d+.3,cream);
    for(const s of sides){
      const face=v+s*d/2;
      if(timber){
        for(let i=-w/2+.5;i<w/2;i+=.62)
          beam(u+i,.48,face,.052,H-.7,.105,oak);
        for(const j of goods?[-1,1]:[0]){
          const a=u+j*w*.245;
          beam(a,goods?.87:.36,face+s*.09,goods?3.1:1.6,2.7,.15,oak);
          beam(a,goods?3.56:3.05,face+s*.15,goods?4:2,.14,.16,iron);
          beam(a,goods?.87:.36,face+s*.18,.08,2.6,.046,iron);
        }
      }else{
        for(let i=-(high?3:hall?2:1);i<=(high?3:hall?2:1);i++){
          const a=u+3*i;
          for(let floor=0;floor<=(high?1:0);floor++){
            const door=i===0&&!floor,h=floor?5.16:door?.31:1.09;
            const m=floor?1.73:door?2.56:1.74;
            surface(16);
            beam(a,h-.07,face,1.56,m+.22,.18,cream);
            beam(a,h-.12,face,1.71,.126,.38,stone);
            surface(door?25:56);
            beam(a,h,face+s*.099,1.25,m,.056,door?green:glass);
            surface(25);
            beam(a,h,face+s*.14,.062,m,.067,door?oak:cream);
            beam(a,h+m-.46,face+s*.14,1.28,.062,.07,cream);
          }
        }
        surface(56);
        for(const a of [-2,2])for(const h of high?[1.1,5.16]:[1.1])
          beam(u+s*w/2,h,v+a,.08,1.71,1.18,glass);
        surface(16);
        beam(u,.035,face+s*.35,2.26,.17,.65,stone);
        beam(u,.19,face+s*.18,2,.13,.39,stone);
      }
      // Gable infill is on the short end of each range.
      const t=u+s*w/2,rise=d*.31;
      surface(timber?25:30);
      quad(p(t,H,v-d/2),p(t,H+rise,v-.05),p(t,H+rise,v+.05),p(t,H,v+d/2),colour);
      const e=w/2+.65,f=d/2+(goods?1.45:.68);
      surface(42);
      quad(p(u-e,H-.18,v+s*f),p(u+e,H-.18,v+s*f),
        p(u+e,H+rise,v),p(u-e,H+rise,v),timber?0x625248:brick);
      if(hall){
        const len=large?7.7:5.3;
        surface(25);
        beam(u,3.57,face+s*.13,len,.76,.23,green);
        surface(0);
        inscription(label.toUpperCase(),(a,b)=>p(u+s*a*.048,3.73+.048*b,face+s*.262),cream,9*label.length,true);
      }
    }
    if(!timber){
      surface(16);
      for(const i of high?[-1,1]:[1]){
        const a=u+i*w*.3,h=H+d*.31;
        beam(a,h-1,v,.65,2.24,.72,brick);
        beam(a,h+1.16,v,.82,.19,.89,stone);
      }
    }
  }
  surface(16);
  beam(-44,0,8,large?25:17,.87,2,stone);
  surface(25);
  for(const i of [-1,1]){
    beam(-36+i*.49,.05,19,.91,.81,1.13,tint(pine,1.28));
    for(const j of sides)beam(-36+i*.49+j*.33,.05,19,.058,.833,1.16,iron);
  }
  // Open platform shelter, with oil lamps on the forecourt side.
  surface(25);
  for(const s of sides){
    beam(s*edge,.24,3.25,.2,2.86,.2,green);
    beam(s*edge,2.83,3.25,.38,.27,.38,green);
    surface(18);
    beam(s*14,0,19,.15,3.02,.15,iron);
    ring(...p(s*14,3,19),.143,.43,.222,0xe0cb99,4);
    ring(...p(s*14,3.43,19),.295,.21,.041,iron,4);
    surface(25);
  }
  beam(0,3.08,3.25,2*edge+.75,.18,.21,green);
  const end=edge+1;
  surface(42);
  quad(p(-end,3.17,2.7),p(end,3.17,2.7),p(end,3.54,7.1),p(-end,3.54,7.1),0x4a5251);
}
export function buildNorthStations(level,railway){
  for(const path of northStationRails)railway(path);
  for(const yard of yards)render(yard,level);
  surface(0);
}
