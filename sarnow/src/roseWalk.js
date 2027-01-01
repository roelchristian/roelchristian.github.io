// The walk turns from the south loggia into the long axis of the enclosure.
import {palaceFloor,gardenAxis} from './palaceThresholds.js';

export const roseLevel=20.72,roseAxis=84,roseCentre=192,roseWidth=2.1;
export const roseGate=107,roseEnd=153,roseCross=130,roseLeft=roseCentre-12,roseRight=roseCentre+12;
export const roseSeats=[118,142].map(z=>({x:roseCentre-2.05,z}));
// A small splay at each corner gives room to turn towards the chapel
// without cutting across the turf. The plan uses the same kerb lines.
export const cornerRadius=2.45;
export const roseCorners=[];
for(const sx of [-1,1]) for(const sz of [-1,1]) {
  const x=roseCentre+sx*roseWidth/2,z=roseCross+sz*roseWidth/2;
  const arc=Array.from({length:13},(_,i)=>{
    const a=i*Math.PI/24;
    return [x+sx*cornerRadius*(1-Math.cos(a)),z+sz*cornerRadius*(1-Math.sin(a))];
  });
  roseCorners.push([[x,z],...arc]);
}
// The family chapel keeps its existing centre line. Tighten the sweep
// from the new loggia and turn towards the arbour beyond the pavilion.
export const roseOrigin=70,roseRadius=roseAxis-roseOrigin,roseTangent=4.8+roseRadius;
export const approachLength=5;
export function rosePoint(s,offset=0){return [roseCentre+offset,roseGate-approachLength+s];}
export const sideFork=[gardenAxis,4.8];
export const roseApproach=[rosePoint(0),rosePoint(approachLength)];
