import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sameMapScale,roadBand,contourBand} from '../src/map.js';

test('Cached maps cannot straddle a road or detail cut during pinch or automatic zoom',()=>{
  for(const mini of [false,true]){
    const roads=[.024,.06,.12,.24,...(mini?[.34,.8,1.65]:[360/700,360/350,2.4])];
    const detail=[.06,.12,.24,360/700,360/350,2.4].map(s=>mini?s*1.25:s);
    for(const cut of [...roads,...detail]){
      const a=cut*.9999,b=cut*1.0001;
      assert.equal(sameMapScale(a,b,mini),false);
      assert.equal(sameMapScale(b,a,mini),false);
      assert.ok(sameMapScale(a,a,mini));
    }
    assert.ok(sameMapScale(.097,.099,mini));
    assert.equal(roadBand(.1,mini),2);
    assert.equal(roadBand(3,mini),7);
    assert.notEqual(contourBand(1.1999),contourBand(1.2));
    assert.equal(sameMapScale(1.1999,1.2,mini,true),false);
  }
});
