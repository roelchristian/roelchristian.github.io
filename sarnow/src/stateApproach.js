// Piano nobile. The procession turns east from the short gallery, then
// south between the two consoles. All coordinates use the new survey.
const gilt=0xbb9859, wood=0x533529, cream=0xe9dabc, green=0x406361, pair=[-1,1];

function consoleTable({B,R,use},w,d) {
  for(const sign of pair) {
    const x=sign*(w/2-.12);
    for(const z of [-.195,.195]) {
      R(x,z,0,.064,.074,.049,gilt,8);
      R(x,z,.074,.042,.623,.075,wood,8);
      R(x,z,.697,.08,.072,.065,gilt,8);
    }
    B(x,0,.16,.072,.43,.06,wood);
  }
  B(0,0,.16,w-.23,.072,.06,wood);
  B(0,0,.769,w-.1,d-.07,.134,wood);
  use(69);
  B(0,d/2-.028,.796,w-.22,.022,.07,gilt);
  B(0,d/2-.013,.807,w-.255,.009,.048,wood);
  use(131);
  B(0,0,.903,w,d,.066,cream);
  // Paired gilt candlesticks, set well inside the marble edge.
  for(const x of [-.66,.66]) {
    use(69);
    R(x,0,.969,.093,.046,.045,gilt,8);
    R(x,0,1.015,.043,.283,.028,gilt,8);
    R(x,0,1.298,.077,.042,.046,gilt,8);
    use(0);
    R(x,0,1.34,.024,.204,.023,0xffefcb,6);
  }
}

function placingList({B,R,use}) {
  // The plan on a green leather writing surface and two packs of cards.
  use(0);
  const paper=0xf9edcf;
  B(0,0,.79,.324,.45,.004,paper);
  B(0,0,.794,.092,.31,.002,0xb9986b);
  for(const sign of pair) {
    for(let row=0;row<17;row++) {
      B(sign*.096,.019*(row-8),.794,.04+.008*(row%3),.005,.002,wood);
    }
    B(0,sign*.178,.794,.061,.005,.002,wood);
    B(-.325,sign*.065,.79,.111,.073,.029,paper);
    B(-.325,sign*.065,.819,.022,.074,.002,0x875141);
  }
  use(69);
  R(.345,0,.79,.068,.016,.068,gilt,8);
  R(.345,0,.806,.053,.064,.042,0x253033,8);
  R(.345,0,.87,.048,.017,.048,gilt,8);
  B(.258,0,.79,.012,.195,.012,wood);
}

export function stateApproach({place,detail,lamp,rug}) {
  // Anteroom. Only the carpet occupies the turn at (27,18.5).
  rug(27,18.5,5.16,7.44,0x83483b,true,'wilton');
  lamp(27,18.5,true);
  place(27,13.73,'S',3.72,.84,'sofa',green,'damask');
  place(27,13.125,'S',2.9,.072,'picture',0x475951);
  for(const sign of pair) {
    const s=18.5+sign*2.99;
    place(23.53,s,'E',1.98,.62,consoleTable);
    place(23.129,s,'E',1.84,.079,'mirror');
    detail(23.14,s,'E',({B,R,use})=>{
      use(69);
      for(const x of [-.98,.98]) {
        B(x,0,1.056,.087,.102,1.8,gilt);
        B(x,.06,1.114,.038,.026,1.67,cream);
      }
      B(0,0,2.856,2.16,.127,.086,cream);
      B(0,0,2.942,2.22,.134,.032,gilt);
      R(0,0,2.974,.132,.193,.023,gilt,8);
    });
    // Centre on the two piers between the three windows.
    place(30.27,18.5+sign*11/6,'W',.85,.82,'armchair',green,'damask');
  }
  place(24.38,23.28,'N',.97,.92,'stove',0xd8d2b0);
  place(29.64,23.46,'N',1.36,.68,'desk',green);
  detail(29.64,23.46,'N',placingList);

  // South lobby. The two cross-axes and the doors at either end remain
  // clear. The stair's own consoles occupy the opposite side of this wall.
  rug(12,13,11.36,3.42,0x824638,false,'wilton');
  for(const e of [8,16]) {
    lamp(e,13,true);
    place(e,9.68,'S',2.56,.77,'sofa',green,'damask');
    place(e,9.124,'S',2.32,.07,'picture',e===8?0x625844:0x455756);
    place(e,16.877,'N',1.64,.067,'mirror');
  }
  // The gallery is only three metres wide. Keep all joinery on its
  // solid eastern wall, either side of the 2.4 m anteroom portal.
  rug(21.5,18.5,1.88,10.26,0x824638,false,'wilton');
  for(const s of [15.4,21.6]) {
    lamp(21.5,s);
    place(22.878,s,'W',1.88,.065,'picture',s<18?'palace':0x495e5d);
    detail(22.885,s,'W',({B,use})=>{
      use(61);
      B(0,0,.13,3.14,.052,.89,wood);
      B(0,.026,1.02,3.16,.084,.061,gilt);
      B(0,.012,.018,3.16,.074,.112,wood);
      for(const x of [-1,0,1]){
        B(x,.035,.228,.86,.024,.686,gilt);
        B(x,.052,.25,.816,.014,.642,0x754f37);
      }
    });
  }
}
