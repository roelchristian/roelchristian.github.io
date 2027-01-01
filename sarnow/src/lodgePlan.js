// The village is towards negative x. In both houses v increases away
// from the carriage drive, from the front step to the boundary pier.
export const lodges=[[-459,-17,10,12],[-459,-54,10,12],[-312,331,18,8]];
export const sill=.24, rear=1.47, doorWidth=1.31;
export const lodgeEaves=4.78, lodgeRidge=7.65;
export const porters=lodges.slice(0,2).map(([x,z],i)=>{
  const sign=i?-1:1;
  const fit=[];
  const add=(type,u,v,b,t)=>fit.push({type,u,v,b,t});
  add('stove',0,0,1.08,1.08);
  add('seat',-3.79,.77,1.36,.46);
  add('cupboard',-.04,-5.28,1.54,.56);
  if(!i){
    add('ledger',2.96,-4.96,2.09,.87);
    add('seat',2.99,-4.12,1.19,.41);
    add('supper',3.42,-1.49,1.72,.9);
    add('seat',3.42,-.66,1.67,.43);
    add('bed',-3.94,3.68,1.04,2.14);
    add('bed',-1,3.68,1.04,2.14);
    add('chest',-2.5,5.16,1.61,.63);
    add('supper',3.11,4.91,1.77,.82);
    add('cupboard',3.78,2.03,1.32,.66);
    add('seat',3.1,4.13,1.31,.39);
  }else{
    add('seat',3.1,-5.23,2.29,.49);
    add('supper',2.8,-3.81,1.86,.92);
    add('seat',2.8,-2.97,1.73,.44);
    add('chest',3.76,.77,1.43,.65);
    add('ledger',-2.81,4.91,2.08,.91);
    add('seat',-2.81,4.08,1.1,.39);
    add('cupboard',-3.72,2.08,1.32,.66);
    add('bed',3.9,3.73,1.12,2.16);
    add('chest',1.02,3.94,1.4,.69);
  }
  return {x,z,sign,fit,centre:0,seed:i?8:6,W:4.86,D:5.86,kind:'porter'};
});
export function lodgeDoors(terrain){
  return porters.map(({x,z,sign})=>({x:x-3,z:z-sign*5.87,y:terrain(x,z)+sill,
    dx:0,dz:-sign,width:doorWidth-.04,height:2.49,style:'oak',single:true,lodge:true}));
}
export function lodgeAccess(x,z,mounted,terrain){
  if(Math.abs(x-porters[0].x)>5.38 || z<porters[1].z-6.38 || z>porters[0].z+6.38)return null;
  for(const r of porters){
    const u=x-r.x,v=(z-r.z)*r.sign;
    if(v>6.38||v< -7.15)continue;
    const step=Math.abs(u+3)<.965;
    if(v< -6.38&&!step)continue;
    if(terrain){
      if(Math.abs(u)>5||v>6||v< -6&&!step)continue;
      const y=terrain(r.x,r.z);
      return y+sill*Math.max(0,Math.min(1,(v+6.93)/.72));
    }
    if(mounted)return false;
    if(v< -6.38)return step;
    if(v< -5.44)return Math.abs(u+3)<doorWidth/2-.23;
    if(v>5.44||Math.abs(u)>4.44)return false;
    if(Math.abs(v-rear)<.34 && Math.abs(Math.abs(u)-2.18)>.47)return false;
    if(v>rear && Math.abs(u)<.34)return false;
    if(v< -4.39 && Math.abs(u+3-r.sign*.635)<.25)return false;
    return !r.fit.some(f=>Math.abs(u-f.u)<f.b/2+.23&&Math.abs(v-f.v)<f.t/2+.23);
  }
  return null;
}
