import test from 'node:test';
import assert from 'node:assert/strict';
import {ground,terrain} from '../src/estate.js';
import {lift} from '../src/gradeField.js';
import {limeDrive,millLink,millRoad,terraceLinks,inlandArc,northDrive,southDrive} from '../src/parkroads.js';
import {highWalk,woodReturn,highSeat,woodSeat,alderLink,returnSweep,ponyRide} from '../src/parkWalks.js';
import {roads,seeBranch} from '../src/grounds.js';
import {eastDrive} from '../src/eastPark.js';

const world=(x,z)=>ground(x,z)+lift(x,z);
function steepest(line){
  const y=[];
  let start=0,worst=0;
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],u=line[i][0]-x,v=line[i][1]-z,d=Math.hypot(u,v);
    for(;start<d;start++){
      const h=world(x+start*u/d,z+start*v/d);
      if(y.length>=12)worst=Math.max(worst,Math.abs(h-y.at(-12))/12);
      y.push(h);
    }
    start-=d;
  }
  return worst;
}
test('Finished road and walking grades include the terrain lift over a 12 m run',()=>{
  const arrival=[...limeDrive.filter(([x])=>x>=-459),...roads[0][0].slice(1)];
  for(const [name,line,limit] of [
    ['arrival',arrival,.075],['return',returnSweep,.06],['east',eastDrive,.08],
    ['guest',seeBranch,.08],['ice rise',inlandArc.slice(0,20),.085],
    ['south',southDrive,.095],['north',northDrive,.11],['mill',millLink,.09],
    ['mill turn',millRoad.slice(0,16),.09],['north terrace',terraceLinks[0],.09],
    ['south terrace',terraceLinks[1],.09],
    ['high walk',highWalk,.08],['wood return',woodReturn,.095],
    ['alder link',alderLink,.075],['pony',ponyRide,.05]]){
    const grade=steepest(line);
    assert(grade<=limit,name+' grade '+grade+' exceeds '+limit);
  }
});
test('Bench heights, dry shelf and the carriage view at the limes',()=>{
  assert(Math.abs(terrain(...highSeat)-19.2)<.2);
  assert(Math.abs(terrain(...woodSeat)-24.7)<.2);
  assert(Math.abs(terrain(181,631)-1.35)<.02);
  // The ground still conceals the entrance step until the last limes.
  function clearance(z){
    const eye=world(0,z)+2.34;
    let gap=Infinity;
    for(let j=z;j<=-99.5;j++)
      gap=Math.min(gap,eye+(28.96-eye)*(j-z)/(-44.5-z)-world(0,j));
    return gap;
  }
  assert(clearance(-227.5)<-.35);
  assert(clearance(-147.5)>0);
});
