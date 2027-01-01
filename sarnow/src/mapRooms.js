import {terraceLabels} from './estateWingsMap.js';
import {e2Plan} from './e2Plan.js';
// Survey markers double as tested landing points. No floor mesh or
// per-frame path search is required to open the directory.
import {palaceFloors,rooms} from './indoorMap.js';
import {firstRooms} from './palaceFirst.js';
import {atticPlan} from './atticPlan.js';
import {cellarPlan,cellarHeight} from './cellarPlan.js';
import {storey} from './palaceStairs.js';
import {atticRise} from './backStairPlan.js';
import {placeText} from './placeText.js';

const terms={
  'Upper lake drawing room':'over the great saloon lake salon sitting room widok na jezioro Seesalon',
  'Józef’s closet':'Józef WC toilet lavatory water closet toaleta Abort',
  'Count’s washroom and closet':'Count WC toilet lavatory water closet toaleta Abort',
  'Closets':'WC toilet lavatory water closet toaleta Abort',
  'Countess’s bath and closet':'Countess WC toilet lavatory water closet toaleta Abort',
  'Map room':'map-room globe maps globus kartensaal mapy',
  'Library':'books shelves biblioteka',
  'Family archive':'archives records archiwum archiv',
  'Józef’s private saloon':'Józef suite apartment salon sitting room apartament Józefa Wohngemächer Józefs',
  'Józef’s bedroom':'Józef lake view',
  'Władysław’s sitting room':'Władysław suite apartment salon apartament Władysława',
  'Count’s audience room':'count study audience',
  'Private study':'Count’s study count gabinet hrabiego Arbeitszimmer des Grafen',
  'Business room':'Count’s business room',
  'Great saloon':'grand salon ballroom',
  'State staircase':'stairs grand staircase schody treppe',
  'North back stair':'stairs north staircase',
  'South back stair':'stairs south staircase',
  'Private stair':'stairs private staircase'
};
const words=s=>[s,...(placeText[s]??[])].join(' ');
const headings={
  'Upper lake drawing room':Math.PI,
  'Picture gallery':-1.46,'Muniment gallery':-1.43,'Music room':-2.25,'Billiard room':Math.PI,
  'Porcelain cabinet':2.82,'Breakfast room':0,'Family dining room':0,'Reading room':0,'Tapestry room':0,
  'Józef’s reading room':2.16,'Józef’s anteroom':0,
  'Józef’s bedroom':-.32,'Józef’s private saloon':Math.PI,'Józef’s study and books':-1.4,
  'Map room':-2.96,'Family archive':Math.PI,'Library':-1.5,'Library gallery':1.29,
  'State staircase':-Math.PI/2,'North back stair':Math.PI,'South back stair':Math.PI,'Private stair':Math.PI
};
export const palaceDestinations=[];
const ground=[...rooms,...e2Plan(false).labels];
// Offer the public end, beside the map room, before the inner repositories.
const entrance=ground.findLastIndex(r=>r[3]==='Family archive');
ground.splice(ground.findIndex(r=>r[3]==='Family archive'),0,...ground.splice(entrance,1));
for(const [index,entries] of [cellarPlan.rooms,ground,[...firstRooms,...e2Plan(true).labels,...terraceLabels,[-5.64,-19.42,'8','Library gallery']],atticPlan.rooms].entries()) {
  const floor=palaceFloors[index],occurrences=new Map();
  for(const [e,x,number,label] of entries) {
    const n=(occurrences.get(label)??0)+1;
    occurrences.set(label,n);
    const section=entries.some(r=>r[3]===label && (r[0]!==e || r[1]!==x))?['I','II','III','IV','V'][n-1]:'';
    const palaceRise=[cellarHeight(x),0,storey,atticRise][index];
    const aliases=[words(label),words(floor),index===3?'mansard attic poddasze mansarda Dachgeschoss Mansarde':'',terms[label],number,'room '+number,'pokój '+number,'Zimmer '+number].join(' ');
    palaceDestinations.push({x,z:-11-e,label,aliases,number,section,floor,level:index-1,inPalace:true,palaceRise,
      yaw:headings[label]??(index===3?(e<0?Math.PI:0):(e>0?Math.PI:0)),pitch:label==='Library gallery'?-.71:-.15});
  }
}

// Use the surveyed floor labels for both map destinations and bookmarked
// views. Legacy attic addresses continue to land on this floor.
export const secondFloorViews={};
for(const {x,z,level,number,label,yaw,pitch,palaceRise} of palaceDestinations) {
  if(level!==2) continue;
  const view=[-11-z,x,yaw,pitch,palaceRise];
  if(parseInt(number,10)>=21) {
    const slug=label.toLowerCase().replaceAll('’','').replaceAll(' ','-');
    secondFloorViews[slug]=view;
  }
  if(label==='Upper lake drawing room') secondFloorViews['second-floor']=secondFloorViews.attic=view;
  if(label==='Visiting valets') secondFloorViews['attic-valets']??=view;
  if(label==='Airing linen') secondFloorViews['attic-linen']??=view;
  if(label==='Boxroom') secondFloorViews['attic-boxroom']??=view;
  if(label==='Blue dressing room') secondFloorViews['attic-wardrobes']=view;
}
