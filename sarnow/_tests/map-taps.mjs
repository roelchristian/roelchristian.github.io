import test from 'node:test';
import assert from 'node:assert/strict';
import {mapHit,palaceZoom} from '../src/map.js';

test('the entire name selects its place even when another dot is closer',()=>{
  const place={x:40,y:80,i:0,box:[50,67,188,93]};
  const neighbour={x:197,y:80,i:1};
  const pins=[neighbour,place];
  assert.equal(mapHit(pins,188,80,'mouse'),place);
  assert.equal(mapHit(pins,189,80,'touch'),place);
  assert.equal(mapHit(pins,196,80,'touch'),neighbour);
  assert.equal(mapHit(pins,40,80,'touch'),place);
  assert.equal(mapHit(pins,115,99,'touch'),place);
  assert.equal(mapHit(pins,115,100,'touch'),null);
  assert.equal(mapHit(pins,115,99,'mouse'),null);
});

test('canvas captions retain their target and hit margins stay fixed in screen pixels',()=>{
  const caption={x:140,y:90,box:[80,78,200,102],target:{x:450,z:-700,label:'Schoolhouse'}};
  for(const k of [.8,1,1.25,2]){
    assert.equal(mapHit([caption],200+5/k,90,'touch',k),caption);
    assert.equal(mapHit([caption],200+7/k,90,'touch',k),null);
    assert.equal(mapHit([caption],140,102+7/k,'touch',k),null);
  }
});

test('unnamed dots choose the nearest visible destination within the pointer radius',()=>{
  const dots=[{x:80,y:150,i:12},{x:51,y:150,i:9}];
  assert.equal(mapHit(dots,63,150,'touch'),dots[1]);
  assert.equal(mapHit(dots,100,150,'touch'),dots[0]);
  assert.equal(mapHit(dots,100,150,'mouse'),null);
  assert.equal(mapHit(dots,103,150,'touch'),null);
  assert.equal(mapHit([],0,0,'touch'),null);
});

test('printed room names retain the surveyed landing when the type is moved off the arrow',async()=>{
  const {indoorMap}=await import('../src/indoorMap.js');
  const {palaceDestinations}=await import('../src/mapRooms.js');
  const library=palaceDestinations.find(v=>v.label==='Library');
  const ctx=new Proxy({measureText:text=>({width:text.length*5.8})},
    {get:(target,key)=>target[key]??(()=>{})});
  const captions=[];
  indoorMap(ctx,library,{},8,false,(room,x,y,r,h)=>captions.push({room,x,y,r,h}));
  const label=captions.find(c=>c.room.name==='Library');
  assert.ok(label);
  assert.equal(label.room.x,library.x);
  assert.equal(label.room.z,library.z);
  assert.notEqual(label.y,library.x*8);
  for(const {room} of captions){
    assert(palaceDestinations.some(v=>v.label===room.name && v.x===room.x &&
      v.z===room.z && v.level===room.level),room.name);
  }
});

test('the whole surveyed room selects its own landing on the displayed floor',async()=>{
  const {roomAtTap}=await import('../src/map.js');
  const {destinations}=await import('../src/mapNav.js');
  const {palaceDestinations}=await import('../src/mapRooms.js');
  for(const room of palaceDestinations){
    assert.equal(destinations[roomAtTap(room.x,room.z,room.palaceRise)],room,room.label);
  }
  const library=palaceDestinations.find(v=>v.label==='Library');
  assert.ok(Math.hypot(library.x+47,library.z+1)>12);
  assert.equal(destinations[roomAtTap(-47,-1,library.palaceRise)],library);
  assert.equal(destinations[roomAtTap(-47,-1,0)].label,'Family archive');
  assert.equal(roomAtTap(-47,60,0),undefined);
});

test('palace plans follow zoom around rooms and stay closed over the grounds',()=>{
  for(const [w,h] of [[393,780],[780,393],[1240,900]]){
    const view=span=>({x:0,z:-11,scale:Math.min(w,h)/span});
    assert.equal(palaceZoom(view(220),w,h),false);
    assert.equal(palaceZoom(view(160),w,h),true);
    assert.equal(palaceZoom(view(180),w,h),false);
    assert.equal(palaceZoom(view(180),w,h,true),true);
    assert.equal(palaceZoom(view(201),w,h,true),false);
    assert.equal(palaceZoom({...view(45),z:75},w,h,true),false);
    for(const x of [-55,55])assert.ok(palaceZoom({...view(45),x,z:-13},w,h));
  }
});
