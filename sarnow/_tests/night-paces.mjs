import {forecast,localWind,defaults,poorTravelVisibility} from '../src/weather.js';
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
  camera.paceLimited=true;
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
  camera.paceLimited=false;
  pads.refreshPace();
  assert.equal(pads.read(.01).walking,true);
  pads.restorePaces(fast);
  assert.equal(pads.read(.01).galloping,true);
});

test('Carriage drops to trot at dusk and cycles only through walk and trot',()=>{
  const src=source('carriage');
  const camera={carriage:{pace:2},paceLimited:true};
  const controls=Function('camera','let pace=2,paces=[1,2,3],labels=()=>{},remember=()=>{};'+
    src.slice(src.indexOf('const paceCount='),src.indexOf('function pause()',src.indexOf('const paceCount=')))+
    'return {refreshPace,changePace}')(camera);
  controls.refreshPace();
  assert.equal(camera.carriage.pace,1);
  controls.changePace(1);
  assert.equal(camera.carriage.pace,0);
  controls.changePace(-1);
  assert.equal(camera.carriage.pace,1);
  camera.paceLimited=false;
  controls.refreshPace();
  assert.equal(camera.carriage.pace,1);
  controls.changePace(1);
  assert.equal(camera.carriage.pace,2);
});

test('Visibility follows the current front and wind, independently of darkness',()=>{
  function limited(mode,speed=4,temp=null) {
    const w=forecast({temp:6,cycle:[]},{},mode,{start:0},0,temp);
    return poorTravelVisibility(localWind(w,0,7,defaults,mode,{speed}));
  }
  for(const mode of ['fog','heavy','storm','blizzard']) assert.equal(limited(mode),true,mode);
  for(const mode of ['clear','mist','haze','drizzle','showers','light','flurries','snow','sleet'])
    assert.equal(limited(mode),false,mode);
  assert.equal(limited('fog',55),false);
  assert.equal(limited('blizzard',4,10),true);
  assert.equal(poorTravelVisibility({sky:[1,.69,0,.52]}),true);
  assert.equal(poorTravelVisibility({sky:[1,0,.64,.48],condition:'Heavy snow'}),true);
  assert.equal(poorTravelVisibility({sky:[1,0,.4,.72],condition:'Heavy snow'}),false);
});

test('A storm can outlast sunrise and clearing after sunset leaves the night limit in force',()=>{
  const src=source('main'),camera={},daylightHours={rise:360,set:1080};
  const block=src.slice(src.indexOf('    camera.mapNight='),src.indexOf('    camera.lakeFrozen=clock.weather.frozen'));
  let changes=0;
  const control={refreshPace(){changes++;},open:()=>false};
  const tick=Function('camera','daylightHours','clock','minutes','poorTravelVisibility','pads','coach','modes',block);
  for(const [minutes,rain,expected] of [[300,0,true],[400,.9,true],[500,0,false],[1000,.9,true],[1100,0,true]]) {
    tick(camera,daylightHours,{weather:{sky:[1,rain,0,.7]}},minutes,poorTravelVisibility,control,control,control);
    assert.equal(camera.paceLimited,expected);
    assert.equal(camera.mapNight,minutes<360 || minutes>1080);
  }
  assert.equal(changes,6);
});
