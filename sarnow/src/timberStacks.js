// Drohobycz road. The open stacking ground has the same six rectangles as
// the collision plan. Each lot is built from the same seed in both passes.
import {terrain} from './estate.js';
import {box,quad,tri,randomStream,tint,TAU,surface} from './mesh.js';

const oak=0x66452e,pine=0xc39866,bark=0x5f4635,weathered=0x85735d,ends=[-1,1];
function sawlog(x,y,z,r,l,seed,detail){
  const rand=randomStream(seed),phase=rand()*TAU;
  const body=tint(bark,.77+rand()*.53),sap=tint(0xd3ac78,.8+rand()*.29);
  const point=(i,s,f=1,d=0)=>{
    const a=phase+i*TAU/9,k=r*f*(1+s*.027+.022*Math.sin(3*a+phase));
    return [x+k*Math.cos(a),y+k*Math.sin(a),z+s*(l+d)];
  };
  if(!detail){
    surface(25);
    for(let i=0;i<9;i++){
      quad(point(i,-1),point(i+1,-1),point(i+1,1),point(i,1),tint(body,.85+rand()*.35));
      for(const s of ends)tri(point(i,s),point(i+1,s),[x,y,z+s*l],sap);
    }
    return;
  }
  surface(0);
  for(const s of ends){
    // Offset heartwood, sapwood rim, radial checks and the occasional
    // paint slash made when the surveyor tallied the consignment.
    const heart=[x+r*.09,y-r*.08,z+s*(l+.006)];
    const p=i=>point(i,s,.69,.005);
    for(let i=0;i<9;i++){
      tri(p(i),p(i+1),heart,tint(sap,.79));
      quad(point(i,s,.94,.004),point(i+1,s,.94,.004),point(i+1,s,1,.004),point(i,s,1,.004),body);
    }
    for(const i of [0,3+rand()*3])tri(point(i,s,.96,.01),point(i+.135,s,.97,.01),point(i-.23,s,.14,.01),oak);
    if(rand()<.23)quad(...[[-.5,-.08],[.44,.37],[.48,.27],[-.39,-.17]].map(([u,v])=>[x+r*u,y+r*v,z+s*(l+.014)]),0x9a4229);
  }
  // Bark stripped away in the skids. Barycentric positions keep the
  // scars on one facet of the taper, even on the thinner poles.
  for(let j=0;j<5;j++){
    const i=Math.floor(rand()*9),u=rand()*.78;
    const edge=(s,t)=>point(i,s,1.022).map((a,k)=>a*(1-t)+point(i+1,s,1.022)[k]*t);
    tri(edge(-1,u),edge(-1,u+.17),edge(2*rand()-1,u+.1),tint(pine,.54+rand()*.47));
  }
}

function shelter(x,y,z,side,detail){
  // Open-sided racks. The drip edge falls away from the covered stock.
  const top=u=>y+3.46+side*u*.16;
  const edge=(u,v,h=0)=>[x+u,top(u)+h,z+v];
  if(!detail){
    surface(25);
    for(const s of ends){
      const u=s*2.29;
      for(const v of [-7.24,-2.4,2.4,7.24]){
        box(x+u,y-.32,z+v,.18,top(u)-y+.17,.18,oak);
        box(x+u,y-.32,z+v,.29,.56,.29,0x85776a);
      }
      box(x+u,top(u)-.19,z,.19,.19,15.5,oak);
    }
    for(const v of [-7.24,-2.4,2.4,7.24])
      quad(edge(-2.51,v),edge(2.51,v),edge(2.51,v,-.18),edge(-2.51,v,-.18),oak);
    surface(61);
    quad(edge(-2.57,-7.9),edge(-2.57,7.9),edge(2.57,7.9),edge(2.57,-7.9),weathered);
    for(const s of ends){
      const v=7.9*s,u=2.57*s;
      quad(edge(-2.57,v),edge(2.57,v),edge(2.57,v,-.11),edge(-2.57,v,-.11),oak);
      quad(edge(u,-7.9),edge(u,7.9),edge(u,7.9,-.11),edge(u,-7.9,-.11),oak);
    }
    return;
  }
  surface(61);
  const rng=randomStream(7743);
  for(let i=0;i<68;i++){
    const v=-7.9+15.8*i/68,w=v+.226;
    quad(edge(-2.57,v,.012),edge(-2.57,w,.012),edge(2.57,w,.012),edge(2.57,v,.012),tint(weathered,.72+rng()*.46));
  }
  surface(25);
  for(const s of ends){
    const u=s*2.29;
    for(const v of [-7.24,-2.4,2.4,7.24]){
      for(const t of ends)if(Math.abs(v+t)<7.5){
        for(const a of [-.074,.074])quad(edge(u+a,v,-.98),edge(u+a,v,-.77),
          edge(u+a,v+t*.72,-.17),edge(u+a,v+t*.96,-.17),oak);
        quad(edge(u-.074,v,-.98),edge(u+.074,v,-.98),edge(u+.074,v+t*.96,-.17),edge(u-.074,v+t*.96,-.17),oak);
      }
      box(x+u+s*.095,top(u)-.16,z+v,.022,.074,.07,0x3b3830);
    }
  }
}

export function timberStacks(x,z,detail=false){
  for(let k=0;k<6;k++){
    const col=k%3,side=k<3?1:-1,a=x-9+8*col,b=z+side*13;
    const y=terrain(a,b),rng=randomStream(188508+k);
    surface(25);
    if(!col){
      const n=side>0?8:10,step=4.5/n,rows=side>0?5:4;
      if(!detail){
        for(const v of [-6.3,-2.1,2.1,6.3])box(a,y-.3,b+v,4.95,.54,.27,oak);
        for(const s of ends)for(const v of [-5.68,.15,5.68]){
          const h=1.62+rng()*.46;
          box(a+s*2.34,y-.26,b+v,.17,h+.26,.21,weathered);
          box(a+s*2.34,y+h-.16,b+v,.195,.065,.23,0x484238);
        }
      }
      for(let row=0;row<rows;row++)for(let j=0;j<n-row;j++){
        const seed=9401+k*500+row*19+j,random=randomStream(seed*907);
        const r=step*(.477+random()*.019);
        sawlog(a+step*(j-(n-row-1)*.5),y+.24+r+step*.85*row,b+(random()-.5)*.33,
          r,6.55+random()*1.03,seed,detail);
      }
    }else{
      const covered=(side===1)===(col===2);
      if(covered)shelter(a,y,b,side,detail);
      const width=covered?4.06:4.74;
      for(const s of ends){
        const c=b+s*3.83,count=covered?(s===1?12:10):(side===s?8:5);
        const height=covered?.132:.235,gap=covered?.051:.063;
        const stock=covered?pine:side>0?0x99724d:weathered;
        if(!detail){
          surface(25);
          for(const v of [-3,0,3])box(a,y-.32,c+v,width+.14,.57,.32,oak);
        }
        surface(61);
        for(let j=0;j<count;j++){
          const h=y+.25+j*(height+gap),length=7.12+rng()*.38,w=width-.05*rng();
          const paint=tint(stock,.78+.34*rng());
          if(!detail){
            box(a,h,c,w,height,length,paint);
            // Three aligned spacer sticks carry each tier.
            if(j<count-1)for(const v of [-3,0,3])
              box(a,h+height,c+v,w+.064,gap,.107,oak);
          }else{
            const n=covered?15:12,grain=randomStream(7801+700*k+j*67+s);
            for(let i=0;i<n;i++){
              const u=a+w*(i/n-.5),v=u+w/n-.013,d=length*.5+.012+grain()*.066;
              const tone=tint(paint,.79+grain()*.46);
              for(const t of ends){
                const f=c+t*d,end=c+t*length*.5;
                // Join each projecting end to its course, including the
                // underside of upper courses as seen through the gaps.
                for(const level of [j>=6?h:h+height])
                  quad([u,level,end],[v,level,end],[v,level,f],[u,level,f],tone);
                if(i===0||i===n-1){
                  const edge=i===0?u:v;
                  quad([edge,h,end],[edge,h+height,end],[edge,h+height,f],[edge,h,f],tone);
                }
                quad([u,h,f],[v,h,f],[v,h+height,f],[u,h+height,f],tone);
                if(grain()<.22)tri([u+.04,h,f+t*.004],[u+.061,h,f+t*.004],[u+.09,h+height*.8,f+t*.004],oak);
                if(j===count-1)quad([u,h+height+.006,c],[v,h+height+.006,c],[v,h+height+.006,f],[u,h+height+.006,f],tone);
              }
            }
          }
        }
      }
    }
    if(detail){
      surface(25);
      const chips=randomStream(17654+k);
      for(let j=0;j<44;j++){
        const u=a+chips()*4.72-2.36,v=b+(j%2?1:-1)*(7.7+chips()*.22);
        const h=terrain(u,v)+.041;
        tri([u-.065,h,v-.034],[u+.118,h+.012,v],[u+.044,h+.034,v+.045],tint(j%3?pine:bark,.64+chips()*.53));
      }
    }
  }
  surface(0);
}
