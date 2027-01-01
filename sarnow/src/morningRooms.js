// Ground-floor survey axes. The two doors on the court passage lead to
// separate rooms, with an internal doorway at e=27 on the cross-wall.
import {tea,linen,cover,breadDish,compote,diningChair,posy} from './salons.js';
import {curtains} from './stateDining.js';
import {cup,coffee,reading,bound} from './jozefEffects.js';
import {writingDesk,bookcase} from './southCount.js';
import {display} from './stateApartments.js';

const wood=0x714631,ivory=0xffefd6,brass=0xb38a45,blue=0x486779,green=0x4b6655;
const pair=[-1,1];

// Porcelain with a blue band, a silver tray, a hot-water urn and two
// small canisters. The spigot projects towards the front of the slab.
function teaTray(f) {
  const {B,R,use}=f;
  use(69);
  B(0,0,.95,1.39,.56,.019,0xbeb5a4);
  B(0,0,.969,1.34,.51,.004,0x817c70);
  for(const i of pair)B(i*.706,0,.958,.061,.195,.018,brass);
  const x=-.424;
  R(x,0,.973,.118,.028,.119,brass,12);
  R(x,0,1.001,.055,.104,.08,brass);
  R(x,0,1.105,.08,.061,.144,brass,12);
  R(x,0,1.166,.144,.18,.122,0xc8a362,12);
  R(x,0,1.346,.135,.046,.035,brass,12);
  R(x,0,1.392,.019,.034,.024,wood);
  for(const i of pair){
    B(x+i*.161,0,1.247,.069,.034,.024,brass);
    B(x+i*.19,0,1.226,.029,.051,.064,wood);
    R(.376+i*.089,-.11,.973,.071,.135,.071,blue,8);
    R(.376+i*.089,-.11,1.108,.073,.019,.073,brass,8);
  }
  B(x,.172,1.172,.026,.128,.027,brass);
  B(x,.224,1.141,.028,.027,.049,brass);
  B(x,.188,1.199,.074,.022,.018,wood);
  use(0);
  cup(f,-.083,.068,.973);
  cup(f,.177,.068,.973);
  // A squat porcelain pot. The lid and finial clear the canisters.
  R(.48,.118,.973,.064,.034,.092,ivory,12);
  R(.48,.118,1.007,.092,.067,.065,ivory,12);
  R(.48,.118,1.074,.067,.008,.067,blue,12);
  R(.48,.118,1.082,.066,.022,.016,ivory,12);
  R(.48,.118,1.104,.013,.019,.018,brass,8);
  for(let i=0;i<6;i++){
    const r=.027-i*.002;
    R(.408-.013*i,.118,1.018+.012*i,r,.016,r,ivory,8);
  }
  for(const y of [1.003,1.055])B(.58,.118,y,.074,.014,.014,ivory);
  B(.611,.118,1.003,.014,.014,.065,ivory);
}

function china({place,detail},e,s,face,w) {
  place(e,s,face,w,.66,display,'china');
  detail(e,s,face,({B})=>B(0,0,0,w-.084,.6,.04,wood));
}

function breakfast({place,detail,rug,lamp}) {
  lamp(27,17.5,true);
  rug(27,17.5,4.07,5.8,0x7b5943,false,'wilton');
  for(const s of [15.25,19.75])detail(30.68,s,'W',f=>curtains(f,0x97754b));
  place(27,17.5,'S',1.66,3.54,(f,w,d)=>{
    for(const i of pair)for(const j of pair)f.B(i*.649,j*1.46,0,.104,.104,.741,wood);
    linen(f,w,d,false);
    compote(f,0,.822);
    for(const i of pair)breadDish(f,i*.924);
  });
  function setting(e,s,face,reverse,de,ds){
    place(e,s,face,.51,.55,diningChair);
    detail(e+de,s+ds,reverse,f=>{
      cover(f);
      f.use(0);
      cup(f,.319,.038,.822);
    });
  }
  for(const i of pair){
    for(const j of [-1,0,1])setting(27+i*1.17,17.5+j*1.04,i>0?'W':'E',i>0?'E':'W',-i*.61,0);
    setting(27,17.5+i*2.115,i>0?'N':'S',i>0?'S':'N',0,-i*.622);
  }
  place(24.29,13.77,'S',.98,.96,'stove',0xe7d8b6);
  place(27.68,13.57,'S',3.56,.79,'chest',wood);
  place(27.68,13.14,'S',2.18,.07,'mirror');
  detail(27.68,13.57,'S',f=>{
    teaTray(f);
    f.use(0);
    for(const i of pair){
      f.R(i*1.18,0,.95,.135,.083,.149,ivory,12);
      f.R(i*1.18,0,1.033,.151,.009,.151,blue,12);
    }
  });
  china({place,detail},24.62,21.47,'N',1.98);
  place(29.43,21.4,'N',1.77,.77,writingDesk,green);
  detail(29.43,21.4,'N',coffee);
  place(29.43,21.86,'N',1.56,.072,'picture','palace');
}

function courtTea(kit) {
  const {place,detail,rug,lamp}=kit;
  lamp(28.46,25.625,true);
  for(const s of [23.8125,27.4375])detail(30.68,s,'W',f=>curtains(f,green));
  rug(28.46,25.625,3.69,4.68,0x79503e,true,'wilton');
  place(30.03,25.625,'W',2.04,.84,'sofa',green,'damask');
  place(28.46,25.625,'W',1.07,1.07,tea);
  for(const i of pair)place(28.46,25.625+1.28*i,i>0?'N':'S',.8,.78,'armchair',green,'damask');
  // The old settee stood across the breakfast-room door.
  place(24.31,22.76,'S',.96,.94,'stove',0xe7d8b6);
  place(24.6,28.69,'N',2.45,.73,'chest',wood);
  detail(24.6,28.69,'N',teaTray);
  place(24.6,29.11,'N',1.84,.078,'mirror');
  china(kit,28.69,28.72,'N',2.45);
  place(28.86,22.14,'S',1.69,.072,'picture',0x615a47);
}

function lakeTea(kit) {
  const {place,detail,rug,lamp}=kit;
  lamp(-9.75,62.5,true);
  lamp(-2.92,62.5);
  for(const s of [60.75,64.25])detail(-12.68,s,'E',f=>curtains(f,blue));
  for(const e of [-10.75,-6.25])detail(e,65.68,'N',f=>curtains(f,blue));
  rug(-9.75,62.5,4.86,4.44,0x586d75,true,'wilton');
  place(-9.75,62.5,'E',1.07,1.07,tea);
  place(-9.75,60.89,'S',2.48,.86,'sofa',blue,'velvet');
  for(const i of pair)place(-9.75+i*.88,63.93,'N',.81,.79,'armchair',blue,'velvet');
  place(-10.22,59.14,'S',2.19,.077,'picture',0x585e43);
  // A dedicated tray stand on the pantry side, beyond the door leaves.
  place(-3.67,59.57,'S',2.53,.76,'chest',wood);
  detail(-3.67,59.57,'S',teaTray);
  place(-3.67,59.14,'S',1.93,.074,'mirror');
  place(-.24,60.32,'W',1.04,.96,'stove',0xbecab8);
  place(-.02,64.67,'W',1.63,.56,bookcase,wood);
  rug(-2.92,63.14,3.79,3.55,0x795440,false,'wilton');
  place(-2.92,63.31,'N',1.67,.86,writingDesk,green);
  detail(-2.92,63.31,'N',f=>{
    // The bookmark falls over the front edge of this deeper desk.
    const advance=fn=>(x,z,...rest)=>fn(x,z+.117,...rest);
    reading({...f,p:advance(f.p),B:advance(f.B)});
    bound(f,.516,-.048,.8,.283,.353,.046,0x734131);
  });
  place(-2.92,62.33,'S',.59,.59,'chair',blue);
  place(-2.99,65.41,'N',2.37,.73,'chest',wood);
  detail(-2.99,65.41,'N',f=>posy(f,.95));
  place(-2.99,65.86,'N',1.96,.07,'picture','palace');
}
export function morningRooms(kit) {
  breakfast(kit);
  courtTea(kit);
  lakeTea(kit);
}
