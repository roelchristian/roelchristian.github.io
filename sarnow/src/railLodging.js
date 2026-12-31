// Mixed staff housing. Compare G. Stojak, Architektura galicyjskich dworców
// kolejowych, fig. 8 (Tarnobrzeg). Its accommodation schedule distinguishes
// a room with kitchen from larger family apartments. This plan is inferred.
import {X,Y,Z} from './stationPlan.js';
import {box,hip,ring,surface} from './mesh.js';

const cx=-58,cz=38,signs=[-1,1],wood=0x855c39,dark=0x543a2a,ash=0x928175,
  ivory=0xe9ddbd,plaster=0xd8bf9d,iron=0x383435,porcelain=0xe5e0ce;
const rise=3.61,clear=3.38;
export const floors=[
  ['rail-homes','Railway staff quarters','Dom kolejowy','Eisenbahnerhaus'],
  ['rail-household','Officials’ flats','Mieszkania urzędników','Beamtenwohnungen'],
  ['rail-families','Railway families','Rodziny kolejarzy','Eisenbahnerfamilien']
].map(([slug,label,pl,de],level)=>({
  key:'lodging',level,slug,label,pl,de,y:.15+level*rise,bounds:[cx,cz,24,11],
  blocks:[],view:[cx-5.45,cz+(level===1?4.1:-4.1),level===1?0:Math.PI]
}));

// One schedule determines the map, collision footprints and furnished mesh.
// mode 0 builds the plan, 1 is Basic, 2 adds nearby objects only.
function build(f,mode){
  const k=f.level,large=k===1,plan=!mode,detail=mode===2;
  function block(x,z,w,d){
    if(plan)f.blocks.push([cx+x,cz+z,w,d]);
  }
  function b(x,y,z,w,h,d,c,m=25){
    if(!plan){surface(m);box(X+cx+x,Y+f.y+y,Z+cz+z,w,h,d,c)}
  }
  function pot(x,y,z,r,h,t,c=porcelain){
    surface(16);ring(X+cx+x,Y+f.y+y,Z+cz+z,r,h,t,c,8);
  }
  if(mode===1){
    // Each ceiling has only the opening of the flight below this floor.
    const slab=(a,u,v,d)=>b((a+u)/2,-.23,(v+d)/2,u-a,.23,d-v,0x947453);
    if(!k)slab(-12,12,-5.5,5.5);
    else{
      const shaft=k===1?0:2.1;
      slab(-12,shaft-.84,-5.5,5.5);slab(shaft+.84,12,-5.5,5.5);
      slab(shaft-.84,shaft+.84,-5.5,-3);slab(shaft-.84,shaft+.84,3,5.5);
    }
    // Cornices must not close the stairwell.
    for(const s of signs){
      b(0,clear,s*5.55,24.38,.23,.29,ivory,16);
      b(s*12.05,clear,0,.29,.23,11,ivory,16);
    }
    if(k===2){
      b(0,clear,0,24,.23,11,ivory,30);
      surface(42);hip(X+cx,Y+f.y+rise,Z+cz,25.28,12.18,3.17,21,.13,0x8c4935);
      for(const s of signs){
        b(s*6.64,rise+1.9,0,.79,2.21,.86,0x89523b,16);
        b(s*6.64,rise+4.11,0,1.02,.18,1.08,ivory,16);
      }
    }
  }
  // Sash lights have clear lower panes on all three storeys.
  function elevation(s,end,axes,half,at){
    const strip=(x,y,w,h,d,col,m=30,offset=0)=>{
      const v=s*(at+offset);
      if(end)b(v,y,x,d,h,w,col,m);else b(x,y,v,w,h,d,col,m);
    };
    const entry=!k&&!end&&s<0;
    if(entry)for(const a of signs)block(a*6.475,-at,11.05,.3);
    else if(end)block(s*at,0,.3,11);else block(0,s*at,24,.3);
    if(plan)return;
    let left=-half;
    for(const x of axes){
      const door=entry&&!x,w=door?1.9:1.28,right=x-w/2;
      if(!detail){
        strip((left+right)/2,0,right-left,clear,.3,plaster);
        strip(x,3.05,w,.33,.3,plaster);
        if(!door){
          strip(x,0,w,1.12,.3,plaster);
          strip(x,1.02,w+.22,.11,.48,ivory,16);
          strip(x,1.12,.065,1.93,.13,dark,25);
        }
        strip(x,2.46,w,.075,.13,dark,25);
        strip(x,2.53,w,.52,.053,0x566567,56);
        for(const a of signs)strip(x+a*(w/2-.035),door?0:1.12,.07,door?3.05:1.93,.18,dark,25);
      }else{
        strip(x,3.05,w+.28,.14,.46,ivory,16);
        if(!door)strip(x,1.77,w,.036,.09,wood,25);
      }
      left=x+w/2;
    }
    if(!detail){
      strip((left+half)/2,0,half-left,clear,.3,plaster);
      if(!k){
        if(entry)for(const a of signs)strip(a*6.475,-.13,11.05,.62,.39,ash,16);
        else strip(0,-.13,half*2,.62,.39,ash,16);
      }
    }
  }
  function partition(x,openings){
    let low=-5.2;
    for(const z of [...openings,5.95]){
      const high=z-.75,m=(low+high)/2;
      block(x,m,.17,high-low);
      if(mode===1){
        b(x,0,m,.17,clear,high-low,ivory,30);
        b(x,0,m,.22,.17,high-low,dark);
        if(z<5.95){
          b(x,2.29,z,.17,1.09,1.5,ivory,30);
          b(x,2.25,z,.25,.13,1.62,wood);
          for(const a of signs)b(x,0,z+.71*a,.24,2.25,.08,wood);
        }
      }
      low=z+.75;
    }
  }
  for(const s of signs){
    elevation(s,false,[-9,-6,-3,0,3,6,9],12,5.35);
    elevation(s,true,[-3.1,0,3.1],5.2,11.85);
    partition(s*3.45,large?[4.1]:[-4.1,4.1]);
    partition(s*7.55,[-3.86,3.86]);
    const wall=(a,u)=>{
      const x=(a+u)*s/2;
      block(x,0,u-a,.18);
      if(mode===1)b(x,0,0,u-a,clear,.18,ivory,30);
    };
    if(large){
      wall(3.45,4.66);wall(6.14,11.7);
      if(mode===1){
        b(s*5.4,2.3,0,1.48,1.08,.18,ivory,30);
        b(s*5.4,2.22,0,1.62,.12,.25,wood);
        for(const a of signs)b(s*5.4+a*.7,0,0,.08,2.22,.26,wood);
      }
    }else wall(3.45,11.7);

    for(const t of signs){
      const parlour=large&&t<0,oak=large?dark:wood;
      const fabric=[0x536569,0x8c5243,0x687355,0x9f804a,0x605567][(5+k+s+t)%5];
      const part=(x,y,z,...rest)=>b(s*x,y,t*z,...rest);
      const foot=(x,z,w,d)=>block(s*x,t*z,w,d);
      function table(x,z,w,d,h){
        foot(x,z,w,d);
        if(mode!==1)return;
        part(x,h-.065,z,w,.065,d,oak);
        for(const a of signs)for(const j of signs)
          part(x+a*(w/2-.08),0,z+j*(d/2-.08),.08,h-.065,.08,oak);
      }
      // Keep a path by the windows between the landing and sleeping room.
      table(5.45,2.15,1.36,.82,.79);
      for(const a of signs){
        const x=5.45+a*.94;
        foot(x,2.15,.45,.48);
        if(mode===1){
          part(x,.4,2.15,.44,.064,.47,wood);
          part(x+a*.195,.46,2.15,.055,.48,.45,oak);
          for(const i of signs)for(const j of signs)
            part(x+i*.17,0,2.15+j*.18,.05,.4,.05,oak);
        }
      }
      foot(6.91,.58,.92,.89);
      if(parlour){
        // Best room and writing room of a larger first-floor household.
        foot(3.99,1.02,.69,1.65);
        table(10.99,2.55,.89,1.74,.8);
        foot(8.35,.42,1.29,.55);
        foot(10.23,2.55,.48,.49);
        if(mode===1){
          part(3.99,.05,1.02,.69,.34,1.65,dark);
          part(3.99,.39,1.02,.68,.17,1.65,fabric,146);
          part(3.72,.55,1.02,.15,.67,1.65,fabric,146);
          part(5.54,.006,2.4,3.06,.018,2.34,0x864538,148);
          part(8.35,0,.42,1.29,1.99,.55,dark);
          for(let i=0;i<4;i++)part(8.35,.31+.41*i,.7,1.19,.31,.05,i%2?0x634334:0x465953);
          part(6.91,0,.58,.91,2.09,.89,0x698373,16);
          part(6.91,2.09,.58,1.04,.16,1,0xc5c9ac,16);
          part(11,.802,2.55,.49,.02,.34,ivory,0);
          part(10.23,.42,2.55,.48,.069,.49,dark);
          part(10.015,.49,2.55,.05,.48,.49,dark);
          for(const a of signs)for(const j of signs)part(10.23+a*.19,0,2.55+j*.19,.058,.42,.058,dark);
        }else if(detail){
          for(let j=0;j<5;j++)part(10.94,.825,2.45+j*.04,.24,.005,.008,iron);
          for(let j=0;j<8;j++)part(6.91,.17+j*.24,.58,.93,.025,.91,ivory,16);
          pot(s*11.24,.80,t*2.97,.064,.12,.045,iron);
        }
      }else{
        // Paired cooking ranges back onto the same chimney stack.
        foot(4.29,.46,1.32,.63);
        foot(10.92,1.38,1.27,2.14);
        foot(8.57,.47,1.61,.68);
        table(11.12,4.32,.89,1.11,.83);
        if(mode===1){
          part(6.91,0,.58,.92,.84,.89,0xac9e7e,16);
          part(6.91,.84,.58,.96,.065,.93,iron,18);
          part(6.91,.25,1.037,.53,.39,.04,iron,18);
          part(7.12,.905,.31,.18,2.475,.18,iron,18);
          part(4.29,0,.46,1.32,.91,.63,wood);
          for(const y of [.91,1.44,1.91])part(4.29,y,.43,1.37,.065,.58,dark);
          for(const a of signs)part(4.29+a*.62,.93,.43,.065,1,.56,wood);
          // Linen tick, turned-back upper sheet, wool blanket and pine ends.
          part(10.92,.16,1.38,1.24,.27,2.02,oak);
          part(10.92,.43,1.38,1.19,.18,2.01,ivory,150);
          part(10.92,.61,1.69,1.21,.095,1.35,fabric,148);
          part(10.92,.706,1.05,1.2,.035,.24,porcelain,150);
          part(10.92,.61,.68,.94,.149,.43,porcelain,150);
          part(10.92,0,.35,1.27,1.03,.079,oak);
          part(10.92,0,2.41,1.27,.79,.079,oak);
          part(8.57,0,.47,1.61,1.92,.68,oak);
          part(8.57,1.92,.47,1.69,.103,.76,dark);
          for(const a of signs)part(8.57+a*.39,.17,.82,.72,1.61,.044,wood);
          pot(s*11.09,.83,t*4.27,.126,.132,.24);
        }else if(detail){
          pot(s*11.19,.83,t*4.68,.092,.243,.117);
          pot(s*11.19,1.073,t*4.68,.117,.097,.063);
          pot(s*6.78,.905,t*.67,.141,.192,.153,iron);
          pot(s*6.78,1.097,t*.67,.164,.042,.072,iron);
          for(const a of signs){
            part(8.57+a*.084,.96,.864,.047,.074,.056,0xc49759,18);
            for(let j=0;j<3;j++)pot(s*(4.29+a*.28),.975+j*.042,t*.5,.101,.042,.142);
            pot(s*(4.29+a*.25),1.505,t*.48,.071,.19,.098,a<0?0x8d553e:0x576c6b);
          }
          part(10.92,.709,2.12,1.2,.017,.071,ivory,148);
        }
      }
      if(detail){
        part(5.45,.792,2.15,.5,.014,.81,ivory,150);
        pot(s*5.45,.806,t*2.21,.126,.086,.18,0xa36a40);
        for(const a of signs)pot(s*(5.45+a*.42),.79,t*2.04,.049,.094,.066);
        // A lamp reservoir and flared chimney or a folded sewing cloth.
        if((s===t)!==(k===2)){
          pot(s*5.96,.79,t*2.41,.092,.035,.058,iron);
          pot(s*5.96,.825,t*2.41,.058,.1,.094,0x8a8053);
          pot(s*5.96,.925,t*2.41,.079,.187,.042,0xe3d3b2);
        }else part(4.96,.793,2.41,.3,.051,.19,fabric,150);
        // Short side curtains leave the family table and stove lit.
        if(large||s*t>0){
          part(6,3.11,5.06,1.85,.043,.047,dark);
          for(const a of signs)for(let j=0;j<4;j++)
            part(6+a*(.47+.079*j),1.01,5.06-.043*(j%2),.099,2.09,.054,
              j%2?0xc9ba9c:ivory,150);
        }
      }
    }
  }
}
for(const f of floors)build(f,0);
export function render(detail=false){
  for(const f of floors)build(f,detail?2:1);
  surface(0);
}
