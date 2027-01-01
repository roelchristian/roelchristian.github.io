import assert from 'node:assert/strict';
import {e2Height,e2Plan} from '../src/e2Plan.js';
import {buildE2Interior} from '../src/e2Wings.js';
import {localMesh} from '../src/mesh.js';
import {storey} from '../src/palaceStairs.js';

for(const upper of [false,true])for(const sign of [-1,1]){
  const walk=(s,e)=>assert.equal(e2Height(sign*s,-11-e,upper),upper?storey:0,
    'Blocked at '+[sign*s,e,upper]);
  for(let i=0;i<=500;i++)for(const e of [2.05,2.79,3.53])walk(66+i/20,e);
  for(let i=0;i<=(upper?214:235);i++)for(const s of [75.3,76,76.7])walk(s,2.79-i/20);
  const plan=e2Plan(upper);
  const fixtures=plan.furniture.filter(([,a,,b])=>Math.abs((a+b)/2)<90&&sign*a>0);
  for(const f of fixtures){
    const [l,t,r,b]=f;
    assert.ok(Math.min(Math.abs(t),Math.abs(b))>=66);
    for(const g of [...plan.walls,...fixtures])if(f!==g)
      assert.ok(l>=g[2]||r<=g[0]||t>=g[3]||b<=g[1],JSON.stringify([f,g]));
  }
  console.log(sign,upper,fixtures.length);
}
const {data}=localMesh(buildE2Interior);
assert.ok(data.count>0&&data.count%3===0);
console.log(data.count);
