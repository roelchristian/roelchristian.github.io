import assert from 'node:assert/strict';
const src=new URL("../src/",import.meta.url).href;
const {ponds}=await import(src+'ponds.js'), {drawWater,pondsInFrame}=await import(src+'mapWater.js'), {pondDrop,updatePonds}=await import(src+'pondClimate.js');
globalThis.Path2D=class {
 constructor(){this.points=[]}
 moveTo(...args){this.points.push(args)}
 lineTo(...args){this.points.push(args)}
 quadraticCurveTo(x,z,u,v){this.points.push([u,v])}
 closePath(){this.closed=true}
 addPath(){}
};
const c={save(){},restore(){},scale(){},translate(){},stroke(){},setLineDash(){},clip(){},fill(p){if(!p.closed || !['wet','ice'].includes(this.fillStyle))return;this.rings.push(p)}};
const palette={water:'wet',ice:'ice'};
let samples=[];
for(const day of [93,233,93]){
 updatePonds({dateEdits:day,day,minutes:60,weather:{lunarDay:day,wet:0,snowLoss:0,ice:0,temp:22,sky:[0,0]}});
 const area=[];
 for(const [i,{x,z}] of ponds.entries()){
  const frame={x,z,scale:2.5,w:200,h:200};
  assert(pondsInFrame(frame));
  const measure=(ice)=>{
   c.rings=[];
   drawWater(c,frame,palette,ice,200,200);
   const ring=c.rings.find(({points})=>points.every(([u,v])=>Math.abs(u+z)<100&&Math.abs(v-x)<(i===7?190:100)));
   if(!ring)return 0;
   const {points}=ring;
   return Math.round(Math.abs(points.reduce((s,[a,b],i)=>s+a*points.at(i-1)[1]-b*points.at(i-1)[0],0))/2);
  };
  area.push(measure(false));assert.equal(area.at(-1),measure(true));
 }
 samples.push(area);
}
console.log(samples);
assert.deepEqual(samples[0],samples[2]);assert(samples[0].every((v,i)=>v>samples[1][i]));
assert.deepEqual(samples[1].slice(5,7),[0,0]);
