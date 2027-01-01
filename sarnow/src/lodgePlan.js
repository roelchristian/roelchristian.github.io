// The village is towards negative x. In both houses v increases away
// from the carriage drive, from the front step to the boundary pier.
export const lodges=[[-452.5,-3,15,13],[-452.5,-68,15,13],[-312,331,18,8]];
export const sill=.24, rear=1.47, doorWidth=1.31;
export const lodgeEaves=4.78, lodgeRidge=7.95;
export const porters=lodges.slice(0,2).map(([x,z],i)=>{
  const sign=i?-1:1;
  const fit=[];
  const add=(type,u,v,b,t)=>fit.push({type,u,v,b,t});
  add('stove',0,0,1.08,1.08);
  add('seat',-5.79,.77,1.36,.46);
  add('cupboard',-.04,-5.78,1.54,.56);
  add('chest',-5.81,-5.72,1.64,.64);
  if(!i){
    add('files',2.48,-5.76,2.32,.63);
    add('ledger',4.96,-5.46,2.09,.87);
    add('seat',4.99,-4.62,1.19,.41);
    add('supper',5.42,-1.49,1.72,.9);
    add('seat',5.42,-.66,1.67,.43);
    add('bed',-5.94,3.68,1.04,2.14);
    add('bed',-1,3.68,1.04,2.14);
    add('chest',-3.5,5.66,1.61,.63);
    add('supper',4.11,5.41,1.77,.82);
    add('cupboard',5.78,2.03,1.32,.66);
    add('seat',4.1,4.63,1.31,.39);
  }else{
    add('seat',-4.84,-2.49,2.54,.51);
    add('seat',4.1,-5.73,2.29,.49);
    add('supper',3.8,-4.31,1.86,.92);
    add('seat',3.8,-3.47,1.73,.44);
    add('chest',5.76,.77,1.43,.65);
    add('ledger',-4.81,5.41,2.08,.91);
    add('seat',-4.81,4.58,1.1,.39);
    add('cupboard',-5.72,2.08,1.32,.66);
    add('bed',4.08,3.73,1.12,2.16);
    add('bed',5.9,3.73,1.12,2.16);
    add('chest',1.02,3.94,1.4,.69);
  }
  add('wash',i?1.29:-5.85,5.63,1.52,.71);
  return {x,z,sign,fit,centre:0,seed:i?8:6,W:7.36,D:6.36,kind:'porter'};
});
export function lodgeDoors(terrain){
  return porters.map(({x,z,sign})=>({x:x-3,z:z-sign*6.37,y:terrain(x,z)+sill,
    dx:0,dz:-sign,width:doorWidth-.04,height:2.49,style:'oak',single:true,lodge:true}));
}
export function lodgeAccess(x,z,mounted,terrain){
  if(Math.abs(x-porters[0].x)>7.88 || z<porters[1].z-6.88 || z>porters[0].z+6.88)return null;
  for(const r of porters){
    const u=x-r.x,v=(z-r.z)*r.sign;
    if(v>6.88||v< -7.65)continue;
    const step=Math.abs(u+3)<.965;
    if(v< -6.88&&!step)continue;
    if(terrain){
      if(Math.abs(u)>7.5||v>6.5||v< -6.5&&!step)continue;
      const y=terrain(r.x,r.z);
      return y+sill*Math.max(0,Math.min(1,(v+7.43)/.72));
    }
    if(mounted)return false;
    if(v< -6.88)return step;
    if(v< -5.94)return Math.abs(u+3)<doorWidth/2-.23;
    if(v>5.94||Math.abs(u)>6.94)return false;
    if(Math.abs(v-rear)<.34 && Math.abs(Math.abs(u)-2.18)>.47)return false;
    if(v>rear && Math.abs(u)<.34)return false;
    if(v< -4.89 && Math.abs(u+3-r.sign*.635)<.25)return false;
    return !r.fit.some(f=>Math.abs(u-f.u)<f.b/2+.23&&Math.abs(v-f.v)<f.t/2+.23);
  }
  return null;
}
