import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8');

test('Dusk, restored paces, Shift, brackets, touch and sunrise',()=>{
  const element=()=>({style:{},dataset:{},firstChild:{style:{}},setAttribute(){},append(){}});
  const hub=element();
  const document={createElement:element,addEventListener(){},querySelector:s=>s==='#move .hub'?hub:element()};
  const camera={};
  const pads=Function('document','t',source('pads').replace(/^import .*$/gm,'').replace('export function walkingPads','function walkingPads')+'\nreturn walkingPads')(document,x=>x)(camera);
  const fast={footPace:4,horsePace:2};
  pads.restorePaces(fast);
  assert.equal(pads.read(.01).quick,true);
  camera.mapNight=true;
  pads.refreshPace();
  assert.deepEqual(pads.paces(),{footPace:2,horsePace:0});
  pads.restorePaces(fast);
  pads.changeFootPace(1);
  pads.setShift(true,10);
  assert.equal(pads.read(.01).footPace,2);
  pads.setShift(false,20);
  hub.onclick();
  assert.equal(pads.paces().footPace,0);
  pads.setMounted(true);
  pads.changeFootPace(1);
  for(const time of [30,100]) {
    pads.setShift(true,time);
    assert.equal(pads.read(.01).quick,false);
    pads.setShift(false,time+10);
  }
  hub.onclick();
  assert.equal(pads.read(.01).walking,true);
  assert.equal(pads.canSelect(true,2),false);
  camera.mapNight=false;
  pads.refreshPace();
  assert.equal(pads.read(.01).walking,true);
  pads.restorePaces(fast);
  assert.equal(pads.read(.01).galloping,true);
});

test('Carriage drops to trot at dusk and cycles only through walk and trot',()=>{
  const src=source('carriage');
  const camera={carriage:{pace:2},mapNight:true};
  const controls=Function('camera','let pace=2,paces=[1,2,3],labels=()=>{},remember=()=>{};'+
    src.slice(src.indexOf('const paceCount='),src.indexOf('function pause()',src.indexOf('const paceCount=')))+
    'return {refreshPace,changePace}')(camera);
  controls.refreshPace();
  assert.equal(camera.carriage.pace,1);
  controls.changePace(1);
  assert.equal(camera.carriage.pace,0);
  controls.changePace(-1);
  assert.equal(camera.carriage.pace,1);
  camera.mapNight=false;
  controls.refreshPace();
  assert.equal(camera.carriage.pace,1);
  controls.changePace(1);
  assert.equal(camera.carriage.pace,2);
});
