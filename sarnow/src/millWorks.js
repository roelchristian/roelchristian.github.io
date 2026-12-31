// One horizontal engine turns the line shaft above the cart passage.
// The frame saw takes a log lengthwise, the smaller bench trims boards across it.
import {quad,tri,box,ring,surface,TAU,tint,randomStream} from './mesh.js';



const iron=0x383935,black=0x202321,steel=0x91948a,green=0x3f5548,red=0x853f2e,
  brass=0xc5904b,copper=0x995535,oak=0x785133,deal=0xc39660,brick=0x964d36,
  hide=0x593a25,signs=[-1,1];

export function millWorks(x,y,z,detail=false){
  const b=(a,h,c,w,t,d,col,angle)=>box(x+a,y+h,z+c,w,t,d,col,angle);
  const r=(a,h,c,radius,t,col)=>ring(x+a,y+h,z+c,radius,t,radius,col,12);
  const pt=(a,h,c)=>[x+a,y+h,z+c];
  // A rod in a vertical plane, with thickness in the shaft direction.
  function bar(a,h,u,v,c,w,d,col){
    const f=.5*w/Math.hypot(u-a,v-h),dx=(h-v)*f,dy=(u-a)*f;
    const p=(i,j)=>pt(a+i*dx,h+i*dy,c+j*d/2),q=(i,j)=>pt(u+i*dx,v+i*dy,c+j*d/2);
    for(const i of signs){
      quad(p(i,-1),p(i,1),q(i,1),q(i,-1),col);
      quad(p(-1,i),p(1,i),q(1,i),q(-1,i),col);
    }
  }
  function axle(a,h,c,radius,d,col,n=12,hole=0){
    const p=(i,s,k=radius)=>pt(a+k*Math.cos(i*TAU/n),h+k*Math.sin(i*TAU/n),c+s*d/2);
    for(let i=0;i<n;i++){
      quad(p(i,-1),p(i,1),p(i+1,1),p(i+1,-1),col);
      if(hole)quad(p(i,-1,hole),p(i,1,hole),p(i+1,1,hole),p(i+1,-1,hole),iron);
      for(const s of signs){
        if(hole)quad(p(i,s),p(i+1,s),p(i+1,s,hole),p(i,s,hole),col);
        else tri(p(i,s),p(i+1,s),p(0,s,0),col);
      }
    }
  }
  function wheel(a,h,c,k,d,col){
    axle(a,h,c,k,d,iron,24,k*.87);
    for(let j=0;j<6;j++)bar(a,h,a+k*.9*Math.cos(j*TAU/6),h+k*.9*Math.sin(j*TAU/6),c,k*.09,d*.66,col);
    axle(a,h,c,k*.21,d+.08,col);
  }
  function drive(a,h,c,k,top){
    axle(.5,4.95,c,top,.26,iron,16);
    const dx=a-.5,dy=h-4.95;
    const angle=Math.atan2(dy,dx),arc=Math.acos((top-k)/Math.hypot(dx,dy));
    for(const s of signs){
      const u=Math.cos(angle+arc*s),v=Math.sin(angle+arc*s);
      bar(.5+u*top,4.95+v*top,a+u*k,h+v*k,c,.028,.2,hide);
    }
  }
  if(!detail){
    surface(0);
    axle(.5,4.95,-1.5,.073,20,steel,8);
    for(const c of [-11.25,-5,0,5,8.1]){
      for(const s of signs)bar(.5+s*.12,4.88,.5+s*.42,6.23,c,.065,.13,iron);
      b(.5,4.8,c,.39,.25,.22,green);
      b(.5,6.14,c,1.14,.11,.23,iron);
    }
    // Brick setting, riveted shell, fire door and ash pit.
    surface(16);
    b(4,0,8.3,3,1.55,6.32,brick);
    b(4,0,11.95,1.39,1.22,1.1,brick);
    surface(0);
    axle(4,1.57,8.3,1.24,6.42,iron,20);
    for(let i=0;i<6;i++)axle(4,1.57,5.33+i*1.19,1.277,.082,black,20,1.225);
    axle(4,1.57,5.07,1.11,.1,green,20);
    b(4,.12,5.04,1.32,.4,.27,black);
    b(4,.65,4.98,1.07,.77,.19,black);
    b(4,.71,4.86,.93,.65,.085,iron);
    r(4,2.63,8.1,.42,.63,iron);
    r(4,3.26,8.1,.49,.095,brass);
    r(4,3.35,8.1,.113,.59,copper);
    bar(4,3.88,-5.53,3.88,8.1,.16,.16,copper);
    r(-5.53,1.55,8.1,.085,2.33,copper);
    // Slide bed, cylinder, exposed connecting rod and cast flywheel.
    surface(16);
    b(-3.5,0,7.4,6.34,.36,2.64,0x6a6252);
    surface(0);
    b(-3.5,.36,7.66,6.11,.33,1.59,green);
    b(-5.45,.69,7.69,1.78,1.23,1.38,green);
    for(const a of [-6.32,-4.58])b(a,.65,7.69,.14,1.34,1.5,iron);
    b(-3.86,1.26,7.63,1.41,.125,.125,steel);
    b(-3.21,1.13,7.63,.35,.37,.48,green);
    bar(-3.21,1.31,-1.38,1.74,7.63,.16,.15,steel);
    for(const c of [7.25,8.05])b(-1.55,.69,c,.6,.74,.29,green);
    axle(-1.55,1.4,7.23,.118,2.21,steel);
    wheel(-1.55,1.4,6.37,.99,.29,red);
    drive(-1.55,1.4,6.37,.99,.32);
    axle(-1.55,1.4,7.43,.46,.18,red);
    axle(-1.38,1.74,7.6,.115,.36,brass);
    // Log truck on rails beneath a reciprocating sash.
    surface(25);
    for(let j=-6;j<=6;j++)b(-2,0,-10+j,1.65,.15,.2,oak);
    surface(0);
    for(const s of signs){
      b(-2+s*.61,.15,-10,.092,.085,12.8,steel);
      b(-2+s*1.09,0,-10,.34,3.74,.81,green);
      b(-2+s*1.09,0,-10,.59,.37,1.34,iron);
      b(-2+s*.76,.56,-10,.13,2.67,.22,red);
      b(-2+s*.55,.29,-9.8,.13,.21,8.1,iron);
      for(const c of [-13,-11,-8,-6])b(-2+s*.33,.49,c,.146,.253,.22,oak);
    }
    for(const c of [-13,-11,-8,-6])b(-2,.22,c,1.47,.27,.24,green);
    b(-2,3.38,-10,2.82,.38,1.13,green);
    for(const h of [.49,2.89])b(-2,h,-10,1.62,.13,.22,red);
    for(let j=-4;j<=4;j++)b(-2+j*.15,.62,-10,.019,2.27,.16,steel);
    b(.19,0,-10,.41,.76,.7,green);
    axle(.19,1.06,-10,.08,.91,steel);
    wheel(.19,1.06,-10,.63,.26,red);
    drive(.19,1.06,-10,.63,.29);
    bar(.06,1.37,-1.24,2.96,-9.47,.115,.092,iron);
    axle(.06,1.37,-9.72,.101,.61,brass);
    axle(-1.24,2.96,-9.72,.083,.61,red);
    surface(25);
    axle(-2,1.11,-9.75,.47,7.68,0x604530,13);
    for(const s of signs)axle(-2,1.11,-9.75+s*3.846,.423,.022,deal,13);
    // Crosscut bench. Blade and driven pulley share the spindle.
    for(const a of [3.11,6.7])for(const c of [-9.12,-8.18])b(a,0,c,.17,.92,.17,oak);
    b(4.9,.84,-8.65,4.39,.11,1.35,deal);
    b(4.9,.95,-9.22,4.39,.16,.078,oak);
    surface(0);
    axle(4.92,.72,-8.48,.448,.029,steel,32);
    axle(4.92,.72,-8.82,.051,1.57,iron);
    axle(4.92,.72,-9.42,.247,.24,red);
    drive(4.92,.72,-9.42,.247,.4);
    b(4.92,.41,-8.97,.24,.43,.37,green);
    b(4.92,.41,-8.16,.24,.43,.24,green);
    // Filing bench, sorting rack, fuel crib and tally desk.
    surface(25);
    for(const c of [-13.46,-10.1,-6.74])for(const a of [-7.01,-6.09])b(a,0,c,.16,.85,.17,oak);
    b(-6.55,.85,-10.1,1.35,.13,7.33,deal);
    b(-7.13,.98,-10.1,.125,1.22,7.33,oak);
    for(const a of [4.01,6.84])for(const c of [-15.6,-14])b(a,0,c,.16,2.6,.16,oak);
    for(let i=0;i<4;i++){
      b(5.4,.19+i*.62,-14.8,3.15,.11,1.89,oak);
      for(let j=0;j<3-i%2;j++)b(5.3,.3+i*.62+j*.093,-14.7,2.41+.14*j,.09,1.24,tint(deal,.82+.06*j));
    }
    for(const a of [-6.91,-4.89])b(a,0,13.8,.18,1.02,4.49,oak);
    for(let j=0;j<12;j++)b(-5.9,0,11.87+j*.35,1.85,.67+.04*Math.sin(j*4.2)**2,.35,tint(oak,.94+j*.03));
    for(const a of [-3.31,-.09])for(const c of [15.06,16.14])b(a,0,c,.15,.98,.15,oak);
    b(-1.7,.98,15.6,3.78,.1,1.38,oak);
    b(-1.7,1.08,16.19,3.78,.36,.16,oak);
  }else{
    const rng=randomStream(8970);
    surface(0);
    for(let j=0;j<24;j++){
      const t=TAU*j/24;
      axle(4+Math.cos(t)*1.04,1.57+Math.sin(t)*1.04,5.01,.034,.051,steel,6);
    }
    for(const h of [.81,1.24]){
      b(3.66,h,4.8,.49,.082,.07,black);
      r(3.43,h-.06,4.79,.041,.19,steel);
    }
    b(4.51,1.04,4.76,.36,.055,.06,brass);
    for(let i=-3;i<=3;i++)b(4+i*.153,.15,4.89,.036,.34,.05,iron);
    r(4,2.38,5.29,.043,.88,brass);
    axle(4,3.1,5.18,.25,.23,brass,20);
    axle(4,3.1,5.058,.212,.02,0xe0d6bb,20);
    for(let j=-5;j<=5;j++){
      const t=j*.42;
      bar(4+.16*Math.sin(t),3.1+.16*Math.cos(t),4+.2*Math.sin(t),3.1+.2*Math.cos(t),5.042,.011,.014,black);
    }
    bar(4,3.1,3.91,3.22,5.039,.023,.017,red);
    for(const a of [3.44,4.56]){
      r(a,2.45,5.4,.05,.56,copper);
      axle(a,2.93,5.22,.036,.43,brass);
      wheel(a,2.93,4.99,.155,.047,red);
    }
    for(let j=0;j<7;j++)r(-5.53,2+j*.28,8.1,.117,.04,brass);
    for(const a of [-6.28,-4.61])for(const h of [.81,1.15,1.48,1.83])axle(a,h,6.92,.052,.065,steel,6);
    for(const c of [7.25,8.05]){
      b(-1.55,1.42,c,.58,.09,.31,brass);
      r(-1.55,1.5,c,.076,.13,brass);
    }
    // Adjustable dogs on the truck, bolts on the sash and toothed saw edge.
    for(const s of signs){
      for(const c of [-13,-11,-8,-6]){
        b(-2+s*.51,.46,c,.1,.71,.12,black);
        b(-2+s*.398,1.13,c,.32,.068,.128,steel);
        b(-2+s*.61,.226,c,.19,.1,.34,iron);
      }
      for(let i=0;i<9;i++)axle(-2+s*1.09,.55+i*.33,-9.56,.045,.1,steel,6);
      for(let i=0;i<5;i++)axle(-2,1.11,-9.75+s*3.864,.052+.072*i,.007,0x93643c,14,.041+.072*i);
    }
    for(let i=0;i<48;i++){
      const p=(j,k)=>pt(4.92+Math.cos(j*TAU/48)*k,.72+Math.sin(j*TAU/48)*k,-8.48);
      tri(p(i,.44),p(i+.77,.47),p(i+1,.44),steel);
    }
    surface(25);
    for(let j=0;j<3;j++)b(5.61,.952+j*.067,-8.89,2.51-j*.18,.065,.32,tint(deal,1+j*.07));
    for(let j=0;j<15;j++)for(let k=0;k<2+(j%3===1);k++)
      b(-5.9,.657+k*.113,12+j*.256,1.5+rng()*.32,.113,.24,tint(deal,.59+rng()*.48),rng()*.09-.045);
    for(let j=0;j<115;j++){
      const a=-2+(rng()>.5?1:-1)*(.45+rng()*1.51),c=-10+(rng()-.5)*3.1;
      tri(pt(a,.052,c),pt(a+.12,.057,c+.045),pt(a+.06,.06,c-.05),tint(deal,.73+rng()*.46));
    }
    surface(0);
    for(let j=0;j<8;j++){
      const c=-12.86+j*.79;
      b(-7.02,1.83,c,.14,.1,.08,black);
      b(-6.93,1.53,c,.054,.44,.09,deal);
      b(-6.93,1.13,c,.04,.41,j%2?.065:.187,steel);
    }
    b(-6.06,.98,-9.1,.33,.22,.71,green);
    for(const c of [-9.29,-9.03])b(-6.06,1.19,c,.44,.13,.08,iron);
    b(-6.03,1.3,-9.16,.048,.35,1.58,steel);
    b(-6.04,1.65,-9.16,.071,.081,1.74,oak);
    for(let j=0;j<5;j++)b(-6.4,.983+j*.032,-11.36,.44,.029,2.8-j*.17,tint(deal,.81+j*.05));
    // The tally book, ink, folded dockets and a rule.
    b(-2.09,1.08,15.64,.75,.085,.57,hide,-.11);
    b(-2.09,1.167,15.64,.709,.021,.53,0xe0d3ae,-.11);
    for(let j=0;j<10;j++)b(-2.09,1.19,15.44+.04*j,.59,.004,.01,0x6b5742,-.11);
    r(-1.49,1.08,15.69,.081,.112,black);
    b(-.95,1.08,15.61,.39,.063,.57,0xd5c9a6,.24);
    b(-2.83,1.08,15.65,.068,.029,.89,deal,.31);
  }
  surface(0);
}
