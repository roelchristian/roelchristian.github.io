import {snowGaits} from './snowGaits.js';
import {plantedBed} from './terracePlan.js';

// Three samples per metre, covering both banks and all three parterres.
// One byte per cell, fading by one unit every two estate minutes. Keep a
// compact list of live cells so an idle garden costs no raster scan.
export function gardenWear(){
  let data,live,count=0,revision=0,previous,epoch;
  let left=512,top=512,right=0,bottom=0;
  function dirty(i){
    const x=i&511,z=i>>9;
    left=Math.min(left,x);top=Math.min(top,z);
    right=Math.max(right,x+1);bottom=Math.max(bottom,z+1);
  }
  function tread(foot,x,z,yaw){
    if(!plantedBed(x,z))return;
    if(!data){
      data=new Uint8Array(512*512);
      live=new Uint32Array(data.length);
    }
    const u=256+x*3,v=(z-16)*3,c=Math.cos(yaw),s=Math.sin(yaw);
    for(let j=Math.floor(v)-2;j<=v+2;j++)for(let i=Math.floor(u)-2;i<=u+2;i++){
      const dx=i+.5-u,dz=j+.5-v;
      const r=((dx*c+dz*s)/1.48)**2+((dx*s-dz*c)/1.96)**2;
      if(r>=1)continue;
      const k=j*512+i,amount=Math.round(135*(1-r));
      if(!amount||data[k]===255)continue;
      if(!data[k])live[count++]=k;
      data[k]=Math.min(255,data[k]+amount);
      dirty(k);
    }
    revision++;
  }
  const gait=snowGaits(tread);
  function update(camera,clock,enabled,dt){
    const now=Math.floor(((clock.weather.lunarDay??clock.day)*1440+clock.minutes)/2);
    const reset=epoch!==clock.dateEdits||now<previous;
    if(reset)gait(camera,false);
    if(count&&(reset||now>previous)){
      const elapsed=reset?255:now-previous;
      let n=0;
      for(let j=0;j<count;j++){
        const k=live[j];
        data[k]=Math.max(0,data[k]-elapsed);
        if(data[k])live[n++]=k;
        dirty(k);
      }
      count=n;revision++;
    }
    epoch=clock.dateEdits;previous=now;
    gait(camera,enabled&&!camera.mounted&&!camera.carriage&&Math.abs(camera.x)<83&&camera.z>20&&camera.z<178,dt);
  }
  function sample(x,z){
    if(!count||Math.abs(x)>82||z<20||z>178)return 0;
    const u=x*3+255.5,v=(z-16)*3-.5,i=Math.floor(u),j=Math.floor(v);
    const k=j*512+i,a=u-i,b=v-j;
    return Math.min(1,((1-b)*(data[k]*(1-a)+data[k+1]*a)+b*(data[k+512]*(1-a)+data[k+513]*a))/135);
  }
  return {update,sample,get active(){return count>0},get revision(){return revision},
    get data(){return data},get x(){return left},get z(){return top},
    get width(){return right-left},get height(){return bottom-top},
    uploaded(){left=top=512;right=bottom=0}};
}
