import {inscription} from './lettering.js';
// Herb Sarn, after the painted reception-room carving in the family
// dossier. Draw in elevation, from the top down. Depth is measured in
// millimetres from the plaster. Positive x is the viewer's right.
import {quad,tri,tint,TAU,surface} from './mesh.js';
import {carved,marble} from './stairCraft.js';
import {carveShield,shieldOutline} from './sarnRelief.js';

const gilt=0xc09a55, burnish=0xe8c789, bronze=0x795332, red=0x842e30;
const argent=0xe7dfce, shade=0xa89d8c, steel=0x89837b, black=0x352820;
const sides=[-1,1];

export function stateArms(point,exterior=false) {
  if(exterior) surface(19);
  else surface(carved,3);
  const p=(x,y,z)=>point(x*.0025,7.82-y*.0025,z*.001);
  // Each cut has a shaded return and a raised ridge along its spine.
  // The changing widths let the leaves curl back on themselves.
  function sweep(path,col,depth,relief=11,undercut=false) {
    // Ease the turn at each leaf elbow. A slender raised arris down
    // the high side catches the light, with a darker cut beside it.
    const fold=relief===11 && depth<82;
    if(fold) {
      const curved=[path[0]];
      for(let i=1;i<path.length-1;i++) {
        for(const j of [i-1,i+1]) curved.push(path[i].map((v,k)=>.79*v+.21*path[j][k]));
      }
      curved.push(path.at(-1));
      path=curved;
    }
    let last,foot;
    const colours=[tint(col,.63),tint(col,1.08),tint(col,.89),tint(col,.57)];
    for(let i=0;i<path.length;i++) {
      const [x,y,r,z=depth]=path[i], a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
      const dx=b[0]-a[0],dy=b[1]-a[1],k=r/Math.hypot(dx,dy);
      const at=(u,h)=>p(x+dy*k*u,y-dx*k*u,z+h*relief);
      const now=[at(-1,-1),at(-.88,.16),at(0,1),at(.88,.16),at(1,-1)];
      if(fold) now.push(at(.31,.81),at(.39,.75));
      if(last) {
        for(let j=0;j<4;j++) quad(last[j],last[j+1],now[j+1],now[j],colours[j]);
        if(fold) quad(last[5],last[6],now[6],now[5],tint(col,1.21));
      }
      // Bed broad cuts against the panel so their undersides are
      // closed when viewed from the side flights or directly below.
      if(relief>=9) {
        // Undercut the raised forelegs and muzzle, leaving the
        // shoulder and neck joined to the back of the carving.
        const back=undercut ? z-24 : 1;
        const base=[p(x-dy*k,y+dx*k,back),p(x+dy*k,y-dx*k,back)];
        const edge=tint(col,.49);
        if(foot) {
          for(const j of [0,1]) quad(foot[j],base[j],now[j*4],last[j*4],edge);
        }
        if(!i || i===path.length-1) {
          quad(base[0],base[1],now[4],now[0],edge);
          for(let j=1;j<4;j++) tri(now[0],now[j],now[j+1],edge);
        }
        foot=base;
      }
      last=now;
    }
  }
  function boss(x,y,w,h,z,col,n=12) {
    const edge=i=>p(x+w*Math.cos(i*TAU/n),y+h*Math.sin(i*TAU/n),z);
    const top=p(x-w*.19,y-h*.28,z+Math.min(10,w*.48));
    for(let i=0;i<n;i++) tri(edge(i),edge(i+1),top,tint(col,.94-.13*Math.sin(i*TAU/n)));
  }
  // Red mantling turned back to reveal the silver lining.
  for(const side of sides) {
    const cut=(col,d,...path)=>sweep(path.map(([x,y,r])=>[side*x,y,r]),col,d);
    cut(red,29,[32,336,36],[128,410,54],[189,464,43],[264,480,38],[332,464,32],
      [386,431,28],[399,396,25],[390,359,20],[354,337,15],[319,346,10],[302,369,2]);
    cut(red,31,[254,478,21],[354,477,49],[415,518,43],[440,580,31],[432,634,41],
      [399,700,46],[361,745,38],[352,799,36],[376,839,26],[416,854,1]);
    cut(red,41,[418,639,14],[441,715,28],[439,763,22],[412,804,1]);
    cut(red,34,[396,667,8],[350,699,26],[311,693,22],[290,660,1]);
    cut(red,41,[420,561,10],[401,621,22],[367,646,17],[330,640,1]);
    cut(red,24,[290,816,18],[307,918,44],[292,995,37],[314,1064,25],[303,1107,2]);
    cut(red,35,[302,930,8],[331,987,24],[360,1004,17],[386,993,2]);
    cut(argent,51,[93,380,21],[135,410,33],[194,407,33],[231,385,26],[248,343,2]);
    cut(argent,56,[155,411,7],[203,429,23],[246,421,1]);
    cut(argent,59,[172,407,5],[198,380,17],[203,344,2]);
    cut(red,57,[366,364,6],[368,407,21],[340,447,20],[287,463,3]);
    cut(argent,62,[71,441,19],[152,498,34],[232,503,38],[313,477,41],[373,463,30],[408,485,2]);
    cut(argent,70,[219,499,8],[298,460,29],[328,420,20],[329,383,2]);
    cut(argent,72,[231,503,14],[316,503,34],[362,531,30],[374,561,24],[348,604,1]);
    cut(argent,77,[266,503,7],[311,531,20],[322,566,1]);
    cut(argent,60,[413,661,7],[373,718,28],[333,761,46],[326,824,43],[352,877,49],[414,918,2]);
    cut(argent,69,[363,725,8],[294,771,21],[278,811,18],[285,843,1]);
    cut(argent,74,[329,805,10],[317,877,32],[331,920,22],[349,947,1]);
    cut(argent,76,[341,840,6],[381,876,27],[422,871,1]);
    cut(argent,51,[298,984,6],[282,1046,16],[303,1107,2]);
    // Narrow arrises on the folds, worn through to the bole at the tips.
    cut(gilt,87,[142,478,2],[202,497,5],[254,493,4],[327,469,1]);
    cut(gilt,86,[375,723,1],[336,780,4],[337,832,5],[362,874,1]);
  }
  const shield=(x,y,d)=>p(x*.478,860-y*.478,16+d*.87);
  carveShield(shield,{
    rim:gilt,fillet:bronze,field:red,cross:burnish,antler:argent,head:0xf3ead9,
    ear:argent,hollow:shade,cheek:0xc4b8a4,lid:steel,eye:black,glint:0xfff1d7,muzzle:0x695449
  });

  chase(shield);

  // A barred helm in three-quarter view, its gorget lapping the shield.
  sweep([[0,396,46],[-5,445,55],[-2,478,74],[4,512,112],[0,541,65]],steel,94,22);
  sweep([[-103,505,3],[-44,540,12],[18,511,9],[75,492,8],[110,499,2]],gilt,121,6);
  sweep([[-4,302,60],[-3,333,69],[-6,382,72]],steel,90,12);
  boss(-7,389,77,76,103,shade,24);
  sweep([[-72,368,5],[-43,353,9],[9,362,9],[50,384,3]],gilt,119,6);
  sweep([[-63,422,3],[-37,443,6],[2,430,5],[49,392,1]],gilt,122,4);
  for(let i=0;i<5;i++) {
    const x=-63+i*19;
    sweep([[x,369+Math.abs(i-1)*5,4],[x+2,387,6],[x+6,424-Math.abs(i-1)*6,3]],black,121,3);
  }
  // Riveted bevor and gilded bars with individual returns.
  for(let i=0;i<4;i++) {
    const x=-54+i*19;
    sweep([[x,368+Math.abs(i-1)*6,2],[x+2,391,3],[x+5,425-Math.abs(i-1)*7,2]],burnish,129,3);
  }
  for(let i=-2;i<=2;i++) boss(29*i,474-4*i*i,4,4,116,burnish,8);
  for(const side of sides) {
    sweep([[side*11,492,1],[side*39,487,3],[side*66,477,1]],shade,119,3);
  }
  boss(50,385,12,12,123,gilt);
  boss(-43,531,12,20,131,burnish);

  // The silver demi-roebuck faces heraldic dexter. The shorter, rear
  // foreleg and the second antler lie in a separate plane.
  for(const i of [0,1]) {
    const d=75+i*47,x=-139+i*27,y=126+i*92;
    sweep([[-27,y+51,21],[x+34,y+16,14],[x,y,12],[x-29,y+32,8],[x-39,y+61,6]],i?argent:shade,d,9,true);
    sweep([[x-40,y+56,7],[x-44,y+75,11],[x-37,y+81,3]],bronze,d+6,5);
    const a=22+i*21,b=70+i*22;
    sweep([[a,b+4,8],[a+26,b-19,7],[a+65,b-21,6],[a+80,b-40,4],[a+84,b-57,1]],shade,d,5);
    sweep([[a+25,b-16,5],[a+32,b-43,1]],argent,d+5,4);
    sweep([[a+68,b-26,4],[a+92,b-27,1]],argent,d+6,4);
  }
  sweep([[-2,306,72],[-11,244,60],[-4,201,48],[29,158,32],[35,120,36],[26,81,25]],argent,88,27);
  boss(-27,230,41,43,105,argent,16);
  sweep([[53,101,22],[14,102,33],[-10,108,28],[-32,117,16],[-60,114,13]],argent,126,14,true);
  sweep([[36,99,6],[63,92,13],[86,84,1]],argent,139,8);
  sweep([[47,100,1],[63,93,5],[79,88,1]],steel,148,3);
  boss(-57,111,7,5,141,black);
  boss(2,98,10,7,141,shade);
  boss(1,98,6,5,146,black);
  boss(-1,96,2,2,150,argent,7);
  sweep([[-57,122,1],[-34,122,2],[-21,120,1]],bronze,143,2);

  // The hackles, brisket and flexed knees on the demi-roebuck.
  sweep([[42,113,1],[54,143,6],[30,186,7],[19,207,1]],shade,121,4);
  sweep([[18,111,2],[15,144,7],[-13,183,9],[-32,203,1]],0xf4ebdb,128,6);
  sweep([[-36,191,1],[-51,233,6],[-30,271,1]],shade,128,4);
  sweep([[15,96,2],[28,74,9],[45,62,1]],argent,141,6);
  sweep([[22,90,1],[31,73,3],[43,64,1]],steel,148,2);
  sweep([[-18,100,1],[0,88,4],[14,96,1]],shade,145,3);
  // The ancestral crest coronet, with leaf finials.
  sweep([[-68,333,5],[-37,323,6],[0,319,6],[37,323,6],[68,333,5]],burnish,147,5);
  sweep([[-72,316,19],[-37,303,20],[0,299,22],[37,303,20],[72,316,19]],gilt,144,11);
  for(const side of sides) {
    sweep([[side*62,306,9],[side*76,276,15],[side*95,256,12],[side*111,254,1]],gilt,139,8);
    sweep([[side*73,290,5],[side*42,289,8],[0,268,10]],burnish,155,6);
  }
  for(const side of [-1,0,1]) sweep([[0,284,7],[side*19,258,12],[side*30,249+Math.abs(side)*15,2]],gilt,159,6);
  for(let i=-2;i<=2;i++) boss(i*29,302+2.6*i*i,6,6,158,bronze);
  boss(0,270,10,10,169,burnish);
  scroll(p,sweep);
  if(exterior) surface(16);
  else surface(marble,3);
}

export const familyMotto='AD FONTES AQUARUM';

function scroll(p,sweep) {
  for(const s of sides) {
    const curl=(path,c,z)=>sweep(path.map(([x,y,r])=>[x*s,y,r]),c,z,9);
    curl([[287,1289,26],[339,1278,40],[385,1241,42],[368,1192,36],[327,1174,30],[287,1183,19]],bronze,47);
    curl([[287,1258,20],[349,1304,30],[331,1340,23],[294,1342,17],[281,1324,12],[303,1314,5]],gilt,54);
    curl([[390,1197,3],[365,1165,6],[325,1148,5],[283,1164,2]],burnish,64);
  }
  const band=(x,y,d)=>p(x,1250+24*Math.cos(x*.0094)+y,105+d-49*(x/385)**8);
  for(let i=0;i<48;i++) {
    const a=770*(i/48-.5),b=770*((i+1)/48-.5);
    for(const [u,v,d,h,c] of [[-61,-55,0,8,gilt],[-55,-50,8,2,bronze],[-50,50,2,2,0x513b30],
      [50,55,2,8,bronze],[55,61,8,0,burnish],[61,62,0,-18,bronze]])
      quad(band(a,u,d),band(b,u,d),band(b,v,h),band(a,v,h),c);
  }
  for(const side of sides) {
    const x=side*350;
    quad(band(x-7,0,7),band(x,-10,7),band(x+7,0,7),band(x,10,7),burnish);
  }
  inscription(familyMotto,(x,y)=>band(x*4.65,(4.5-y)*6.53,7),0xf3dab0,660/4.65);
}

// Front of the polychrome carving, in the original coordinates of Plate XV.
// The raised lip follows the scallops of the escutcheon, including the
// little point below the jaw. Keep the other estate shields in low relief.
function chase(point) {
  function moulding(part,profile) {
    const path=shieldOutline(part);
    let previous;
    for(const [scale,d,col] of profile) {
      const row=[];
      for(let i=0;i<path.length;i+=2) row.push(point(path[i]*scale,path[i+1]*scale,d));
      if(previous) for(let i=0;i<row.length;i++) {
        const j=(i+1)%row.length;
        quad(previous[i],previous[j],row[j],row[i],col);
      }
      previous=row;
    }
  }
  moulding('rim',[[1,81],[.992,96,bronze],[.978,104,burnish],[.963,103,gilt],[.952,85,0x946633]]);
  moulding('field',[[1.019,87],[1.011,97,gilt],[1.003,99,burnish],[.996,89,bronze]]);
  // The cross pattée has a chased edge and four sloping arms.
  const cross=shieldOutline('cross'),centre=point(0,330,185);
  for(let i=0;i<cross.length;i+=2) {
    const pt=(j,f,d)=>point(f*cross[j%cross.length],330+f*(cross[j%cross.length+1]-330),d);
    quad(pt(i,1,157),pt(i+2,1,157),pt(i+2,.91,166),pt(i,.91,166),gilt);
    tri(pt(i,.91,166),pt(i+2,.91,166),centre,i%14<6?burnish:0xd7a653);
  }
  // Broad planes of brow, orbital ridges, bridge and tapering lower jaw.
  // Signed stations across the face give a continuous ridge between eyes.
  const cuts=[-1,-.82,-.58,-.28,0,.28,.58,.82,1];
  const silver=[0xab9982,0xcbb99f,0xe1d2b8,0xf1e6d0,0xfff5de,0xf3e9d6,0xeadfc8,0xcbbda7,0xac9f8b];
  let previous;
  for(const [y,r,lift] of [[21,43,4],[6,97,23],[-28,146,41],[-66,168,55],[-99,175,64],
      [-132,171,62],[-172,159,56],[-219,149,49],[-274,116,54],[-317,104,64],
      [-360,92,70],[-399,85,65],[-427,76,41],[-451,55,23],[-475,22,5]]) {
    const row=cuts.map(t=>point(t*r,y,178+lift*(1-t*t)+7*Math.cos(8*t)));
    if(previous) for(let k=0;k<row.length-1;k++) {
      tri(previous[k],previous[k+1],row[k+1],silver[k],silver[k+1],silver[k+1]);
      tri(previous[k],row[k+1],row[k],silver[k],silver[k+1],silver[k]);
    }
    previous=row;
  }
  // Lens-shaped eyelids and nostrils, each cut on a sloping plane.
  function oval(x,y,w,h,d,depth,c,slant=0,bed=177) {
    const edge=(i,z=d)=>{
      const a=TAU*i/16;
      return point(x+w*Math.cos(a),y+h*Math.sin(a)+slant*Math.cos(a),z);
    };
    for(let i=0;i<16;i++) {
      tri(edge(i),edge(i+1),point(x,y,d+depth),tint(c,1+.16*Math.sin(TAU*i/16)));
      quad(edge(i,bed),edge(i+1,bed),edge(i+1),edge(i),tint(c,.71));
    }
  }
  for(const side of sides) {
    const local=(x,y,z)=>point(side*x,y,z);
    // Pair of facets down each beam and out to its three tines.
    function cut(path,colour) {
      let prev;
      for(let i=0;i<path.length;i++) {
        const [x,y,r,d,h]=path[i];
        const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
        const dx=b[0]-a[0],dy=b[1]-a[1],k=r/Math.hypot(dx,dy);
        const row=[local(x-dy*k,y+dx*k,d),local(x,y,d+h),local(x+dy*k,y-dx*k,d)];
        if(prev) for(let j=0;j<2;j++)
          quad(prev[j],prev[j+1],row[j+1],row[j],j?colour:tint(colour,.79));
        prev=row;
      }
    }
    cut([[85,3,26,142,8],[155,133,17,142,14],[244,268,17,142,17],[261,342,20,142,13],[272,474,4,142,3]],argent);
    cut([[237,285,12,142,13],[223,344,11,142,10],[184,405,3,142,4]],argent);
    cut([[256,282,15,142,12],[303,298,9,142,9],[383,345,2,142,3]],argent);
    cut([[155,-46,15,159,15],[243,57,15,159,10],[388,111,2,157,3]],argent);
    cut([[162,-67,4,161,2],[247,-17,12,161,9],[353,79,1,161,1]],0xcab59d);
    cut([[87,-157,1,210,1],[118,-105,12,211,14],[146,-94,11,209,12],[169,-111,2,192,2]],argent);
    oval(side*137,-130,30,22,209,15,0x625346,side*10);
    oval(side*136,-129,21,16,222,9,0x392a21,side*7,209);
    oval(side*136+5,-122,4,4,232,2,0xfff6cf,0,222);
    cut([[44,-147,1,223,2],[66,-189,6,219,9],[67,-237,5,217,8],[52,-277,1,223,3]],0xd3bfa2);
  }
  oval(0,-384,61,31,252,14,0x635046);
  for(const s of sides) oval(s*34,-382,16,9,267,3,black,s*5,250);
  tri(point(-35,-404,261),point(35,-404,261),point(0,-436,241),0x524137);
  for(const s of sides) quad(point(0,-432,242),point(s*50,-423,227),point(s*51,-428,225),point(0,-438,239),0x84725e);
}
