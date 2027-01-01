// The register numbers also locate the threshold, chimney and garden.
// Rooms are in local metres, with the street at positive v.
import {surface} from './mesh.js';

export const homes=[
  [1,'midwife-house','Midwife’s house','Dom akuszerki','Haus der Hebamme'],
  [139,'schoolmaster-home','Schoolmaster’s house','Dom nauczyciela','Lehrerhaus'],
  [157,'orchard-home','Orchard farmhouse','Zagroda sadownika','Obstbauernhof'],
  [205,'crofter-home','Smallholder’s cottage','Chata zagrodnika','Kleinbauernhaus'],
  [38,'weaver-home','Weaver’s house','Dom tkacza','Weberhaus']
];
export const names={
  'Linen chamber':['Komora na bieliznę','Wäschekammer'],
  'Midwife’s kitchen':['Kuchnia akuszerki','Küche der Hebamme'],
  'Schoolmaster’s study':['Gabinet nauczyciela','Arbeitszimmer des Lehrers'],
  'Family room':['Izba rodzinna','Wohnstube'],
  'Fruit store':['Komora na owoce','Obstkammer'],
  'Farm kitchen':['Kuchnia gospodarska','Bauernküche'],
  'Sleeping chamber':['Alkierz','Schlafkammer'],
  'Food store':['Spiżarnia','Speisekammer'],
  'Cottage kitchen':['Izba kuchenna','Wohnküche'],
  'Loom room':['Izba tkacka','Webstube']
};

export function fitHome(index,{wall,item,room,lamps},plan){
  const W=plan.w/2,D=plan.d/2;
  const divide=(u,v)=>wall(true,u,.26-D,D-.26,[[v,1.26]]);
  const zone=(name,l,r)=>room(name,l,r,-D,D);
  const flue=(index%2?1:-1)*plan.w*.164;
  // The schoolmaster has a tiled stove. The other four draw their
  // cooking fires through the masonry flue under the existing stack.
  if(index===139)item('stove',flue,0,1.09,1.04);
  else item('bread-oven',flue,0,1.45,1.52,0,index===38?0:2);
  if(index===1){
    divide(-1.16,.53);
    zone('Linen chamber',-W,-1.16); zone('Midwife’s kitchen',-1.16,W);
    item('bed',-4.41,-2.06,1.31,2.21,-1);
    item('chest',-2.42,-2.76,1.76,.68);
    item('wash',-4.65,.34,1.44,.94,0,-1);
    item('linen-press',-4.75,2.05,1.74,.66,0,-1);
    item('stool',-2.66,2.56,.49,.49);
    item('bag-table',3.47,2.64,2.12,.89);
    item('bench',4.79,.39,2.58,.42,0,1);
    item('table',3.52,-2.33,1.97,.89,1);
    item('stool',3.31,-1.44,.48,.48);
    item('logs',1.71,-2.93,1.23,.48);
    lamps.push([-3.04,.2],[3.44,1.26]);
    plan.look=[.12,1.81,1.43,-.22];
  }else if(index===139){
    divide(-1.32,.64);
    zone('Schoolmaster’s study',-W,-1.32); zone('Family room',-1.32,W);
    item('books',-5.3,-1.17,3.61,.55,0,-1);
    item('writing',-3.49,1.89,2.39,1.11,1);
    item('stool',-3.42,2.81,.46,.46);
    item('settle',-2.91,-2.76,2.41,.65);
    item('slate-rack',-5.31,1.96,1.88,.48,0,-1);
    item('bed',4.81,-2.02,1.44,2.22,-1);
    item('wash',2.71,-2.71,1.47,.91);
    item('table',3.78,1.86,2.03,.98,2);
    item('bench',3.78,2.79,2.12,.43);
    item('stool',4.17,.83,.46,.46);
    item('chest',.19,-2.79,1.78,.66);
    lamps.push([-3.46,1.84],[3.78,1.86]);
    plan.look=[-2.07,-.78,-2.61,-.19];
  }else if(index===157){
    divide(-3.46,.36);divide(3.53,1.62);
    zone('Fruit store',-W,-3.46);zone('Farm kitchen',-3.46,3.53);zone('Sleeping chamber',3.53,W);
    item('fruit-shelves',-6.51,-.67,4.94,.79,0,-1);
    for(const x of [-5.32,-4.26])item('keg',x,-2.81,.93,.93);
    item('sacks',-4.18,2.41,.86,1.58);
    item('apple-bin',-6.02,2.75,1.58,.93);
    item('work',-.56,-2.83,2.57,1.04);
    item('table',-2.03,1.83,2.04,.94,5);
    item('bench',-2.03,2.86,2.17,.46);
    item('stool',-1.79,.97,.46,.46);
    item('logs',2.45,-1.51,1.22,.56);
    item('bed',6.12,-2.22,1.53,2.27,-1);
    item('chest',4.32,-1.93,1.94,.72,0,-1);
    item('wash',6.34,.36,1.48,.96,0,1);
    item('bed',6.28,2.32,1.28,2.17,1);
    lamps.push([-5.28,.41],[-1.87,1.91],[5.03,.37]);
    plan.look=[-.39,.14,-1.34,-.16];
  }else if(index===205){
    divide(-2.18,-.58);
    zone('Food store',-W,-2.18);zone('Cottage kitchen',-2.18,W);
    item('sacks',-3.55,-1.63,.82,1.57);
    item('keg',-3.48,.84,.96,.95);
    item('logs',-3.32,2.13,1.32,.57);
    item('bed',3.38,-1.39,1.21,2.21,-1);
    item('chest',3.27,2.18,1.58,.65,0,2);
    item('table',-.64,-2.02,1.83,.87);
    item('stool',-.34,-1.17,.46,.46);
    item('bench',-1.66,1.22,2,.39,0,-1);
    lamps.push([-.67,-1.88]);
    plan.look=[-.84,.44,1.33,-.17];
  }else if(index===38){
    divide(1.11,.07);
    zone('Loom room',-W,1.11);zone('Family room',1.11,W);
    item('handloom',-3.71,1.54,2.14,2.12);
    item('bench',-3.71,2.85,1.69,.4);
    item('yarn-rail',-4.84,-1.65,2.22,.53,0,-1);
    item('chest',-2.22,-2.71,1.69,.67);
    item('logs',-.42,-2.67,1.21,.46);
    item('bed',4.4,-1.93,1.34,2.22,-1);
    item('wash',2.34,-2.61,1.48,.93);
    item('table',3.02,1.93,2.13,.95,1);
    item('bench',3.02,2.85,2.21,.42);
    item('stool',3.18,1.01,.46,.46);
    lamps.push([-3.55,1.92],[3.02,1.91]);
    plan.look=[-.73,1.99,-1.46,-.17];
  }
}

const oak=0x8e5a35,elm=0xb47f4a,beam=0x5a3927,iron=0x383332,cream=0xdfcfab,
  flax=0xd5b889,red=0x994332,blue=0x475775,linen=0xefe4c7,green=0x475e41;
const both=[-1,1];

function loom({b}){
  for(const x of both){
    for(const z of both)b(x*.93,0,z*.9,.118,1.92,.123,oak);
    for(const h of [.13,1.8])b(x*.93,h,0,.12,.115,1.92,beam);
    b(x*.63,.09,.32,.113,.071,1.29,elm);
  }
  for(const v of [-.9,.9]){
    b(0,1.73,v,1.89,.112,.107,oak);
    b(0,.78,v,2.1,.145,.143,elm);
  }
  // The warp runs from the back beam through the two suspended shafts.
  for(let j=-18;j<=18;j++)
    b(.041*j,.873,-.38,.015,.011,1.04,j%6?flax:linen);
  for(const v of [-.21,.04]){
    for(const h of [.55,1.29])b(0,h,v,1.66,.045,.038,elm);
    for(let j=-13;j<=13;j++)b(j*.059,.57,v,.01,.73,.012,cream);
    for(const s of both)b(s*.74,1.31,v,.017,.48,.021,flax);
    b(0,1.75,v,1.89,.055,.056,beam);
  }
  b(0,.859,.54,1.49,.021,.82,linen);
  b(0,.53,.971,1.49,.346,.025,linen);
  for(const s of both)for(const i of [0,1,2]){
    const x=s*(.576+.045*i),col=i===1?blue:red;
    b(x,.881,.54,.024,.004,.82,col);
    b(x,.53,.986,.024,.346,.005,col);
  }
  b(.14,.886,.52,.47,.044,.076,beam,.19);
  b(.14,.931,.52,.21,.027,.051,flax,.19);
}

function provision({b,r},kind,w,d){
  const tall=kind==='fruit-shelves',bin=kind==='apple-bin',fruit=tall||bin;
  const rows=bin?1:tall?4:3,H=bin?.46:1.99;
  for(const s of both)for(const t of both)b(s*(w/2-.046),0,t*(d/2-.045),.077,H,.074,beam);
  if(!fruit)b(0,.03,-d/2+.038,w,H-.06,.065,oak);
  for(let i=0;i<rows;i++){
    const h=bin?.149:.236+i*(tall?.466:.562);
    b(0,h-.061,0,w,.061,d,elm);
    if(fruit){
      for(const t of both)b(0,h,t*(d/2-.029),w,bin?.227:.061,.057,oak);
      for(let n=0;n<(tall?12:6);n++){
        const x=(n+.5)*w/(tall?12:6)-w/2;
        const pear=tall&&i%2===1,col=pear?0xa8a348:[0x9f4028,0xb76b33,0x9da047][(n+i)%3];
        const v=.126*Math.sin(n*4+i);
        r(x,h,v,.058,.108,.098,col,6);r(x,h+.108,v,.098,pear?.139:.062,pear?.022:.048,col,6);
      }
    }else if(kind==='slate-rack'){
      for(const t of both)for(let n=0;n<=i+1;n++){
        b(t*.39,h+n*.049,0,.51,.047,.355,elm,.025*n);
        b(t*.39,h+n*.049+.047,0,.445,.002,.3,0x393e3b,.025*n);
      }
      for(let j=-2;j<=2;j++)b(j*.03,h,0,.016,.022,.14,linen);
    }else{
      for(const t of both)for(let n=0;n<=i+1;n++){
        const v=.012*(n%2);
        b(t*.37,h+n*.096,v,.661,.094,.48,n%2?linen:cream);
        for(const dx of [-.039,.039])b(t*.37+dx,h+n*.096,.244+v,.025,.091,.006,i%2?red:blue);
      }
    }
  }
  if(!bin)b(0,H-.07,0,w,.079,d,oak);
}

export function homeDetail(index,plan,y,join){
  for(const {kind,u,v,w,d,turn} of plan.levels[0].items){
    const f=join(plan,y,u,v,turn*Math.PI/2),{b,r}=f;
    surface(61);
    if(kind==='bread-oven'){
      surface(16);
      b(0,0,0,1.43,.18,1.5,0x947c65);
      b(0,.18,0,1.36,.74,1.43,cream);
      b(-.31,.92,0,.65,.61,1.39,cream);
      b(-.29,1.53,0,.71,.1,1.44,flax);
      b(-.16,1.63,0,.46,plan.levels[0].height-1.63,.49,cream);
      b(.69,.345,0,.068,.416,.603,iron);
      b(.73,.385,0,.025,.331,.5,0x251d1a);
      for(let j=-1;j<=1;j++)b(.746,.413,.143*j,.017,.243,.043,iron);
      b(.724,.756,.26,.068,.034,.19,iron);
      b(.332,.92,0,.69,.053,1.326,iron);
      for(const t of both){
        r(.31,.973,.324*t,.143,.211,.213,t===1?iron:0x975033);
        r(.31,1.184,.324*t,.214,.123,.151,t===1?iron:0x975033);
        r(.31,1.307,.324*t,.169,.045,.045,beam);
      }
    }else if(kind==='handloom')loom(f);
    else if(['slate-rack','linen-press','fruit-shelves','apple-bin'].includes(kind))
      provision(f,kind,turn%2?d:w,turn%2?w:d);
    else if(kind==='bag-table'){
      for(const t of both)for(const s of both)b(t*.91,0,s*.35,.082,.77,.088,beam);
      b(0,.733,0,w,.081,d,elm);
      b(-.436,.814,0,.64,.288,.38,beam);
      b(-.436,1.102,0,.59,.069,.31,oak);
      for(const t of both)b(-.436+t*.099,1.17,0,.025,.109,.036,beam);
      b(-.436,1.263,0,.22,.034,.044,beam);
      for(let n=0;n<3;n++)b(.33,.814+.067*n,.096,.48,.065,.38,linen);
      for(const t of both){
        r(.79,.814,.13*t,.071,.214,.078,t===1?green:0x813e20);
        r(.79,1.028,.13*t,.078,.067,.036,t===1?green:0x813e20);
        r(.79,1.095,.13*t,.034,.064,.035,elm);
      }
    }else if(kind==='yarn-rail'){
      for(const t of both)b(t*.98,0,0,.093,1.78,.43,oak);
      b(0,1.61,0,2.11,.092,.112,beam);
      for(let i=-4;i<=4;i++){
        const col=[red,linen,flax,blue,green,cream,flax,linen,red][i+4];
        for(const s of both)b(i*.205+.04*s,.78,.089,.049,.881,.073,col);
        for(const h of [.74,1.58])b(i*.205,h,.089,.132,.086,.081,col);
        b(i*.205,1.16,.089,.134,.031,.092,flax);
      }
    }
  }
  surface(0);
}
