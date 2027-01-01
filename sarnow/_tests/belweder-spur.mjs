import assert from 'node:assert/strict';
import {terrain,canStand} from '../src/estate.js';
import {watercourse,valleyChannels} from '../src/valleyWater.js';
import {hillStops} from '../src/hillWalk.js';

const height=(x,z)=>348+terrain(x,z);
assert.equal(height(770,-287),580);
// Check the lower contours in the cross-section through the summit.
// The 400 m contour used to turn back before z=130.
assert.ok(height(770,200)>400 && height(770,350)<400);
assert.ok(height(770,-450)>470);
for(let z=85;z<=305;z+=5) {
  const fall=height(770,z)-height(770,z+5);
  assert.ok(fall>=0 && fall<1.35,'Western bank at '+z);
}
// The saddle remains connected to the lower ridge, whose toe now
// turns south-west towards the brook.
for(const [x,z,min,max] of [[1000,-150,470,500],[1156,-108,460,490],
    [1140,162,440,465],[1303,284,425,450],[1412,366,395,420]]) {
  const h=height(x,z);
  assert.ok(h>=min && h<=max,'Ridge at '+[x,z,h]);
}
const brook=valleyChannels[2][0];
for(let i=2;i<brook.length;i++){
  const [a,b]=brook[i-1],[c,d]=brook[i];
  for(let j=0;j<100;j++){
    const x=a+(c-a)*j/100,z=b+(d-b)*j/100;
    assert.ok(terrain(x,z)<watercourse(x,z).level,'Brook at '+[x,z]);
  }
}
const {x,z}=hillStops['south-west-spur'];
assert.ok(canStand(x,z));
