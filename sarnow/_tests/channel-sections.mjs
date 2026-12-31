import assert from 'node:assert/strict';
import {terrain,wadeDepth} from '../src/estate.js';
import {channels,channelAt,bridges,deck} from '../src/waterways.js';
import {riverRadius,riverX,regionHeight,riverLevel,halfChannel} from '../src/regionPlan.js';

for(const [line,,widths] of channels) {
  assert.equal(line.length,widths.length);
  assert.ok(Math.min(...widths)>=2 && Math.max(...widths)-Math.min(...widths)>.5);
  for(let i=1;i<line.length;i++) {
    const [a,b]=line[i-1],[u,v]=line[i],n=Math.ceil(Math.hypot(a-u,b-v));
    for(let j=0;j<n;j++) {
      const x=a+(u-a)*j/n,z=b+(v-b)*j/n,{level,edge}=channelAt(x,z);
      const depth=level-terrain(x,z);
      assert.ok(edge<0 && depth>.05,'Dry channel at '+[x,z]);
      if(deck(x,z)===null) assert.ok(Math.abs(wadeDepth(x,z)-depth)<.001);
    }
  }
}
for(const [x,z] of bridges) {
  assert.equal(typeof deck(x,z),'number');
  assert.equal(wadeDepth(x,z),null);
}
assert.equal(riverRadius(-2340),3.5);
for(let e=2340;e<=13600;e++) {
  const x=riverX(-e),r=halfChannel(-e),y=riverLevel(e);
  assert.ok(regionHeight(x,-e,-23.85)<y);
  if(e>=2660) for(const sign of [-1,1])
    assert.ok(Math.abs(regionHeight(x+sign*r,-e,0)-y)<.001);
}
