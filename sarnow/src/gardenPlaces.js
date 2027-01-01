import {westNames} from './westVisits.js';
import {workerNames} from './villageWorkersPlan.js';
import {loggiaStair} from './loggiaPlan.js';
import {northLawnWalk,southLawnWalk} from './lakeLawn.js';
import {lowerZ,lowerEndZ,flights} from './terracePlan.js';
import {flowerApronZ,limeWalkZ} from './towerWalkPlan.js';
// Appended after the existing viewpoints so saved route indices stay stable.
export const gardenPlaces=[
  {label:'Palace prospect',slug:'western-terrace',x:-7,z:719,yaw:.0097,pitch:-.004,aliases:'woodland walks western bank viewing terrace meadow promenada Waldweg'},
  {label:'Breakfast garden',slug:'breakfast-garden',x:136,z:34,yaw:0,pitch:-.17,aliases:'southern lawn coffee'},
  {label:'North lawn',slug:'carpet-bed',x:-102,z:flights[1].top-2,yaw:0,pitch:-.14},
  {label:'Tree nursery trials',slug:'tree-nursery',x:-249,z:-98,yaw:-Math.PI/2,pitch:-.21,aliases:'botanical collection specimens arboretum'},
  {label:'Croquet lawn',slug:'croquet',x:246,z:242,yaw:0,pitch:-.14},
  {label:'North terrace prospect',slug:'terrace-north',x:-4.65,z:8.15,yaw:Math.PI+.026,pitch:-.057},
  {label:'South terrace prospect',slug:'terrace-south',x:4.65,z:8.15,yaw:Math.PI-.026,pitch:-.057},
];
export const gardenAdditions=[
  {label:'Lime lawn',slug:'lime-lawn',x:-130,z:flowerApronZ+7,yaw:Math.PI-.15,pitch:-.035,aliases:'north terrace'},
  {label:'Lower lawns',slug:'lower-lawns',x:0,z:lowerZ,yaw:Math.PI,pitch:-.085},
  {label:'Reading arbour',slug:'reading-arbour',x:122,z:23,yaw:-Math.PI/2,pitch:.06,aliases:'reading pergola Pergola'},
  {label:'South loggia steps',slug:'chapel-rectory',x:loggiaStair.axis,z:loggiaStair.foot+4,yaw:0,pitch:.08}
];
export const flowerView={label:'Flower promenade',slug:'flower-promenade',x:48,z:42,yaw:Math.PI-.065,pitch:-.1,
  aliases:'southern flower walk promenade borders Blumenweg aleja kwiatowa'};
// The garden transfers are on the outer drives. These are request
// stops on a palace outing, independent of the numbered post-road stages.
export const gardenTransfers={
  'chalet-halt':'Swiss cottage',
  'wood-halt':'North wood','meadow-halt':'North meadow',
  'hall-halt':'Seehalle',
  'upper-halt':'Upper Sarnów','lower-halt':'Lower Sarnów','millers-halt':'Mill hamlet',
  'grooms-halt':'Grooms’ cottages','cottages-halt':'Farm cottages',
  'north-terrace':'North terrace halt','south-terrace':'South terrace halt',
  'glasshouse-halt':'Glasshouse halt','north-garden':'North garden halt','south-garden':'South garden halt','south-chapel':'South lawn halt','lake-halt':'Lake walk halt',
  'stable-halt':'Stable yard','household-halt':'Household court','lawn-halt':'South lawn',
  'east-halt':'Eastern park','farm-halt':'Home farm','office-halt':'Estate administration',
  'workers-halt':'Farm labourers’ houses','farm-court-halt':'Home farm court','mill-halt':'Lower mill'
};
const gardenTargets=new Set(['Rose garden','Flower promenade','Reading arbour','Breakfast garden','Croquet lawn']);
export function gardenTransfer(target){
  if(target.slug && ['orange-garden','palm-halt','garden-saloon','cool-house','orchid-house','vinery','nectarine-house','pineapple-house','cut-flowers','propagation-house','warm-house','south-vinery','garden-lodgings','potting-shed'].includes(target.slug)) return 'glasshouse-halt';
  switch(target.slug) {
    case 'swiss-cottage': case 'upper-meadow': return 'chalet-halt';
    case 'foresters-shelter': case 'north-wood': return 'wood-halt';
    case 'north-meadow': return 'meadow-halt';
    case 'games-pavilion': case 'tennis-lawn': case 'croquet': return 'south-garden';
    case 'south-prospect': return 'south-terrace';
    case 'family-loggia': return 'lawn-halt';
    case 'north-tower-terrace': return 'north-terrace';
    case 'south-tower-terrace': return 'south-terrace';
    // Alight on the outer drives and continue along the lime walk.
    // The lower lakeside halts serve only the distant terrace ends.
    case 'north-tower-walk': case 'north-garden-arcade': case 'lime-lawn': case 'beech-walk': return 'north-garden';
    case 'south-tower-walk': case 'south-garden-arcade': case 'chapel-rectory': return 'south-garden';
    case 'north-fountain-garden': case 'north-stair': case 'hornbeam-labyrinth':
    case 'great-lime-walk': return 'north-garden';
    case 'south-fountain-garden': case 'south-stair': case 'green-theatre': return 'south-garden';
    case 'lake-lawn': case 'north-hollow': case 'south-lawn-walk':
    case 'lower-lawns': case 'garden-cascade': return 'lake-halt';
  }
  switch(target.label){
    case 'Upper Sarnów': return 'upper-halt';
    case 'Lower Sarnów': return 'lower-halt';
    case 'Mill hamlet': return 'millers-halt';
    case 'Grooms’ cottages': return 'grooms-halt';
    case 'Farm cottages': return 'cottages-halt';
    case 'Garden pump': case 'Orangery': case 'Palm house': case 'Winter galleries': case 'Peach house':
    case 'Tree nursery trials': case 'Gardener’s house': case 'Stokehouse': case 'Coal store': return 'glasshouse-halt';
    case 'Shore walk': case 'Landing': case 'Lake promenade': case 'Seehalle': case 'Boathouse': return 'hall-halt';
    case 'Marian grotto': return 'lake-halt';
    case 'Fruit walk': case 'Pony meadow': case 'Eastern park': case 'Counting room': return 'east-halt';
    case 'Lower mill': case 'Mill yard': case 'Linseed press': return 'mill-halt';
    case 'Stable yard': case 'Paddock': case 'Stable avenue': case 'Covered riding school': case 'Open manège': case 'North paddock': return 'stable-halt';
    case 'Household court': case 'Servants’ annexe': return 'household-halt';
    case 'Family orchard': case 'South lawn': return 'lawn-halt';
    case 'Estate administration': return 'office-halt';
    case 'Farm labourers’ houses': return 'workers-halt';
    case 'Home farm court': case 'Hryniuks’ former cottage': case 'Wash-house': return 'farm-court-halt';
    case 'Home farm': case 'Farm smithy': case 'Granary': case 'Threshing barn': return 'farm-halt';
  }
  return target.label==='South summer house'||target.label==='South promenade'?'south-chapel':
    gardenTargets.has(target.label)?'south-garden':null;
}
export const gardenNames={
  ...westNames,
  ...workerNames,
  'Upper Sarnów':['Sarnów Górny','Ober-Sarnów'],
  'Lower Sarnów':['Sarnów Dolny','Unter-Sarnów'],
  'School gardens':['Ogrody szkolne','Schulgärten'],
  'Carriers’ yard':['Podwórze furmanów','Fuhrmannshof'],
  'North terrace halt':['Przystanek przy tarasie północnym','Halt an der Nordterrasse'],
  'South terrace halt':['Przystanek przy tarasie południowym','Halt an der Südterrasse'],
  'Lake walk halt':['Przystanek przy promenadzie nad jeziorem','Halt an der Seepromenade'],
  'Beech glade':['Polana bukowa','Buchenlichtung'],
  'Oak shelter':['Altana dębowa','Eichenlaube'],
  'Upper hay walk':['Górna aleja łąkowa','Oberer Wiesenweg'],
  'Deer wicket':['Furtka zwierzyńca','Wildparktürl'],
  'High walk':['Górna promenada','Höhenweg'],
  'Woodland prospect':['Widok z buczyny','Buchenblick'],
  'Beech shelter':['Altana bukowa','Buchenlaube'],
  'Willow cove':['Zatoka wierzbowa','Weidenbucht'],
  'Fruit walk':['Ścieżka sadownicza','Obstbaumweg'],
  'Pony meadow':['Łąka do jazdy konnej','Reitwiese'],
  'Lake and eastern park':['Jezioro i park wschodni','See und Ostpark'],
  'Eastern park':['Park wschodni','Ostpark'],
  'Threshing barn':['Stodoła z boiskiem','Dreschscheune'],
  'Farm smithy':['Kuźnia folwarczna','Hofschmiede'],
  'Flower promenade':['Promenada kwiatowa','Blumenpromenade'],
  'Glasshouse halt':['Przystanek przy szklarniach','Halt an den Gewächshäusern'],
  'North garden halt':['Przystanek przy ogrodzie północnym','Halt am Nordgarten'],
  'South garden halt':['Przystanek przy ogrodzie południowym','Halt am Südgarten'],
  'South lawn halt':['Przystanek przy południowym trawniku','Halt an der Südwiese'],
  'Lime lawn':['Polana lipowa','Lindenwiese'],
  'Reading arbour':['Altana do czytania','Leselaube'],
  'South loggia steps':['Schody południowej loggii','Südliche Loggientreppe'],
  'North lawn':['Trawnik północny','Nordrasen'],
  'South lawn':['Trawnik południowy','Südrasen'],
  'Lower lawns':['Dolne trawniki','Untere Rasenflächen'],
  'Palace prospect':['Widok na pałac','Schlossblick'],
  'Breakfast garden':['Ogród śniadaniowy','Frühstücksgarten'],
  'Carpet bed':['Kwietnik dywanowy','Teppichbeet'],
  'Tree nursery trials':['Szkółka drzew ozdobnych','Versuchsbeet der Baumschule'],
  'Croquet lawn':['Trawnik do krokieta','Krocketplatz'],
  'North terrace prospect':['Widok z północnej części tarasu','Nördlicher Terrassenausblick'],
  'South terrace prospect':['Widok z południowej części tarasu','Südlicher Terrassenausblick']
};

// New walks are appended after all previously saved destinations.
export const westernViews=[
  {label:'Lime stair',slug:'lime-stair',x:-58,z:limeWalkZ,yaw:Math.PI,pitch:-.33,aliases:'west garden steps'},
  {label:'North promenade',slug:'beech-walk',x:-84,z:flowerApronZ,yaw:-.515,pitch:-.145,aliases:'terrace lawn'},
  {label:'South promenade',slug:'chapel-promenade',x:84,z:flights[1].top-2,yaw:2.18,pitch:-.14,aliases:'terrace lawn'},
  {label:'Lake promenade',slug:'lake-promenade',x:0,z:299.65,yaw:Math.PI,pitch:-.14,aliases:'landing lanterns shore'}
];
Object.assign(gardenNames,{
  'Lime stair':['Schody lipowe','Lindentreppe'],
  'North promenade':['Promenada północna','Nordpromenade'],
  'South promenade':['Promenada południowa','Südpromenade'],
  'Lake promenade':['Promenada nad jeziorem','Seepromenade']
});

// Keep the two bend viewpoints on the gravel as the underlying sections
// change. Store the sampled stations once, outside the minimap paint loop.
function lawnBend(line,x,z,label,slug,aliases){
  const distance=([u,v])=>(x-u)**2+(z-v)**2;
  const [u,v]=line.reduce((best,p)=>distance(p)<distance(best)?p:best);
  return {label,slug,aliases,x:u,z:v,yaw:Math.atan2(-u,v-315),pitch:-.11};
}
const [shoreX,shoreZ]=northLawnWalk.at(-1);
export const lakeLawnViews=[
  {label:'Great Lake Lawn',slug:'lake-lawn',x:0,z:lowerEndZ-2,yaw:Math.PI,pitch:-.08,
    aliases:'pleasure grounds lake lawn brow park krajobrazowy Landschaftspark'},
  lawnBend(northLawnWalk,-65,248,'Northern hollow','north-hollow','north walk wąwóz północny Nordweg'),
  lawnBend(southLawnWalk,55,251,'South lawn walk','south-lawn-walk','southern descent aleja południowa Südweg'),
  {label:'Shore walk',slug:'lawn-shore',x:shoreX,z:shoreZ,yaw:0,pitch:.1,aliases:'return view widok na pałac Schlossblick'}
];
Object.assign(gardenNames,{
  'Great Lake Lawn':['Wielka Polana nad Jeziorem','Große Seewiese'],
  'Northern hollow':['Północna kotlina','Nördliche Mulde'],
  'South lawn walk':['Ścieżka po południowym stoku','Südlicher Wiesenweg'],
  'Shore walk':['Aleja nadbrzeżna','Uferweg']
});
