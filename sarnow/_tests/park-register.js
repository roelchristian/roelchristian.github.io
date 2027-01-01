import assert from 'node:assert/strict';
import {parkSteps} from '../src/park.js';
import {batches} from '../src/mesh.js';
import {trees} from '../src/estate.js';

// These tests read the planted estate, collisions and perches. Run the same
// builders in the same order as the walk, releasing static triangles at
// each yield. Tests inspecting the actual meshes must still use buildPark().
let ready=false;
export function registerPark() {
  if(ready)return;
  const before=trees.length;
  for(const _ of parkSteps()) batches.clear();
  batches.clear();
  assert.ok(trees.length>before,'Park construction must populate the tree register');
  ready=true;
}
