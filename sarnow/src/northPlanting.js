// Southings and westings from the palace. The three groups on the Lower
// Walk have open sides towards the two seats. Retain the grass beyond
// the last group as far as the meeting with the formal lime drive.
import {terrain,trees,treeWithin} from './estate.js';
import {estateTree} from './estateTrees.js';
import {reserve} from './parkGroves.js';
import {surface} from './mesh.js';

const spread={beech:.32,hornbeam:.24,oak:.42,alder:.25,willow:.42};
export const northTrees=[
  // The Seehaus bend, the far side of the nursery and the final rise.
  [-238,162,23.8,'beech'],[-245,157,27.8,'beech'],[-253,148,21.9,'beech'],
  [-231,153,23.7,'hornbeam'],[-241,148,22.9,'hornbeam'],
  [-231,-34,20.5,'oak'],[-224,-44,19.3,'oak'],[-217,-51,20.6,'beech'],[-218,-35,20.8,'hornbeam'],
  [-200,-128,17.9,'oak'],[-202,-137,26.2,'beech'],[-207,-149,22.2,'beech'],
  [-193,-142,20,'beech'],[-190,-135,21.3,'hornbeam'],

  // The outer side of the gate bend. Leave the birches in front and
  // let the ground between the next two clumps show from the avenue.
  [-431,-119,13,'hornbeam'],[-426,-132,18,'oak'],[-415,-128,23,'beech'],
  [-408,-135,19,'beech'],[-404,-123,21,'oak'],[-416,-115,15,'hornbeam'],
  [-395,-131,17,'oak'],[-420,-142,19,'beech'],[-403,-144,12,'hornbeam'],

  [-399,-231,15,'hornbeam'],[-392,-244,19,'beech'],[-380,-242,26,'beech'],
  [-368,-239,22,'oak'],[-377,-227,23,'oak'],[-364,-226,14,'hornbeam'],
  [-378,-251,19,'beech'],[-386,-219,17,'oak'],[-368,-255,12,'beech'],

  [-333,-313,20,'beech'],[-329,-325,17,'hornbeam'],[-320,-331,16,'oak'],
  [-313,-321,21,'oak'],[-311,-308,17,'beech'],[-322,-299,23,'oak'],
  [-337,-295,14,'hornbeam'],[-324,-314,24,'beech'],

  // Outlying standards. The eastern hay ground and the gap over the
  // ha-ha remain open, as does the lower meadow on the mill side.
  [-343,-203,23,'oak'],[-325,-265,19,'oak'],[-268,-315,22,'oak'],[-405,-202,16,'oak'],

  // The wet shelves beyond the two openings at the ornamental pool.
  // The upper bank rises to hornbeam above the alders.
  [-105,651,13,'alder'],[-110,661,11,'willow'],[-132,745,14,'alder'],
  [-143,772,12,'alder'],[-134,777,10,'willow'],[-144,782,16,'alder'],
  [-128,817,14,'alder'],[-150,825,18,'hornbeam']
].map(([x,z,h,kind])=>[x,z,h,kind,h*spread[kind]]);

const underwood=[
  [-432,-129,1.8,'hazel'],[-430,-136,1.4,'elder'],[-410,-117,1.7,'hazel'],
  [-396,-236,1.5,'hazel'],[-391,-229,2.1,'elder'],[-383,-225,1.8,'hazel'],
  [-337,-304,2.2,'hazel'],[-332,-300,1.7,'hazel'],[-326,-306,1.5,'elder'],
  [-105,657,1.2,'dogwood'],[-134,781,1.4,'dogwood'],[-116,803,1.7,'dogwood'],
  [-134,772,1.3,'dogwood'],[-146,777,1.5,'dogwood'],[-148,832,1.1,'dogwood']
];

// The map can use the planned crowns before the estate has finished
// loading. Afterwards the fifth field of the collision row records the
// crown of each surviving tree. Stools remain part of the understorey.
export let northReady=false;
export function buildNorthPlanting({clear,put}=reserve(true)){
  // Reuse the grove index. Also check the live tree grid for specimens
  // set out between the first groves and this last planting pass.
  for(const [x,z,h,kind,radius] of northTrees){
    if(!clear(x,z)||treeWithin(x,z,5.5))continue;
    const w=h*(kind==='oak'?.031:.021);
    put(x,z,x,z,3.7);
    trees.push([x,z,w+.37,undefined,radius]);
    estateTree(x,terrain(x,z),z,h,w,kind);
  }
  for(const [x,z,h,kind] of underwood){
    if(!clear(x,z)||treeWithin(x,z,3.7))continue;
    put(x,z,x,z,2.5);
    estateTree(x,terrain(x,z),z,h,.043,kind);
  }
  surface(0);
  northReady=true;
}
