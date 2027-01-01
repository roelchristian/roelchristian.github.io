import test from 'node:test';
import assert from 'node:assert/strict';
import {levels} from '../src/schemePlan.js';
import {palaceStep} from '../src/palaceAccess.js';
import {galleryDoors,doorMotion,clearDoorLeaves} from '../src/palaceDoors.js';
import {walkingCamera} from '../src/jozefWalk.js';
import {palaceFloor} from '../src/palaceThresholds.js';
import {atticRise} from '../src/backStairPlan.js';
import {storey} from '../src/palaceStairs.js';

test('The gallery turns continuously onto both returns without stray jambs',()=>{
  const plan=levels[2];
  for(const x of [-45.8,-23]) {
    assert.ok(!plan.openings.some(([e,s])=>s===x && e<=.5));
    for(const z of [-9.1,-10,-10.6])for(const dx of [-.1,0,.1])
      assert.ok(palaceStep({palaceRise:atticRise},x+dx,z));
    assert.ok(!palaceStep({palaceRise:atticRise},x,-7));
  }
});

test('Four pairs of doors serve the gallery, with a clear sweep in each direction',()=>{
  assert.equal(galleryDoors.length,4);
  for(const d of galleryDoors){
    assert.ok(d.oak && d.hinges.length===2 && d.rise===atticRise);
    const point=(a,u=0)=>[d.s+(d.east?a:u),-11-d.e-(d.east?u:a)];
    for(const side of [-1,1]){
      assert.ok(!clearDoorLeaves(...point(d.offset+d.swing*.45,side*(d.w/2-.032)),2));
      const [x,z]=point(side*1.1),move=doorMotion();
      const c={x,z,inPalace:true,palaceRise:atticRise,y:palaceFloor+atticRise+1.69,
        yaw:Math.atan2(d.east?side:0,d.east?0:side),pitch:0};
      for(const still of [false,true]){
        const view=walkingCamera()(c,.05,true,still);
        assert.ok(view.walker && side*((d.east?view.x-d.s:-11-view.z-d.e)-d.offset)>.2);
      }
      for(let i=0;i<=44;i++){
        const a=side*(1.1-.05*i),p=point(a);
        assert.ok(palaceStep(c,...p));
        const angle=move(...p,c.palaceRise).get(d);
        if(Math.abs(a)<.35)assert.equal(angle,Math.PI/2);
      }
      assert.ok(!move(...point(0),storey).has(d));
    }
  }
});
