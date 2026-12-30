import assert from 'node:assert/strict';
import {vegetationBudget} from '../src/frameBudget.js';

const budget=vegetationBudget();
let now=0;
function frames(n,ms,active=true) {
  for(let i=0;i<n;i++) {
    budget.submit(now,active);
    now+=ms;
    budget.ready(now);
  }
}
frames(240,33);
frames(119,16);
assert.equal(budget.limit,84000);
frames(1,16);
assert.equal(budget.limit,105000);
frames(300,16);
assert.equal(budget.limit,126000);
frames(1,33);
assert.equal(budget.limit,126000);
frames(1,33);
assert.equal(budget.limit,84000);
frames(180,16);
assert.equal(budget.limit,84000);
frames(130,16);
assert.equal(budget.limit,105000);
frames(300,16,false);
assert.equal(budget.limit,84000);
frames(119,16);
now+=1000;
frames(3,16);
assert.equal(budget.limit,84000);
