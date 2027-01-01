// Appended after the existing viewpoints so saved route indices stay stable.
export const gardenPlaces=[
  {label:'Palace prospect',slug:'western-terrace',x:-7,z:719,yaw:.0097,pitch:-.004,aliases:'woodland walks western bank viewing terrace meadow promenada Waldweg'},
  {label:'Breakfast garden',slug:'breakfast-garden',x:118,z:54,yaw:0,pitch:-.17,aliases:'southern lawn coffee'},
  {label:'Carpet bed',slug:'carpet-bed',x:-32,z:150,yaw:Math.PI,pitch:-.27,aliases:'carpet bedding orangery'},
  {label:'Tree nursery trials',slug:'tree-nursery',x:-241.76,z:37,yaw:Math.PI/2,pitch:-.21,aliases:'botanical collection specimens arboretum'},
  {label:'Croquet lawn',slug:'croquet',x:113.5,z:64,yaw:Math.PI,pitch:-.14},
  {label:'North terrace prospect',slug:'terrace-north',x:-4.65,z:8.15,yaw:Math.PI+.026,pitch:-.057},
  {label:'South terrace prospect',slug:'terrace-south',x:4.65,z:8.15,yaw:Math.PI-.026,pitch:-.057},
];
export const gardenAdditions=[
  {label:'Lime lawn',slug:'lime-lawn',x:-130,z:111,yaw:Math.PI-.15,pitch:-.035,aliases:'old terrace copper beech'},
  {label:'Lower lawns',slug:'lower-lawns',x:0,z:145,yaw:Math.PI,pitch:.04},
  {label:'Reading arbour',slug:'reading-arbour',x:122,z:23,yaw:-Math.PI/2,pitch:.06,aliases:'reading pergola Pergola'},
  {label:'Rectory',slug:'chapel-rectory',x:122,z:146,yaw:0,pitch:-.12}
];
export const flowerView={label:'Flower promenade',slug:'flower-promenade',x:60,z:42,yaw:Math.PI-.065,pitch:-.1,
  aliases:'southern flower walk promenade borders Blumenweg aleja kwiatowa'};
// The two carriage transfers are on the outer drive. These are request
// stops on a palace outing, independent of the numbered post-road stages.
export const gardenTransfers={
  'south-garden':'South garden halt','south-chapel':'Chapel halt','lake-halt':'Lake walk halt',
  'east-halt':'Eastern park','farm-halt':'Home farm','office-halt':'Estate administration',
  'workers-halt':'Farm labourers’ houses'
};
const gardenTargets=new Set(['Rose garden','Flower promenade','Reading arbour','Breakfast garden','Croquet lawn']);
export function gardenTransfer(target){
  switch(target.label){
    case 'Landing': case 'Lake promenade': case 'Seehalle': case 'Boathouse': case 'Marian grotto': return 'lake-halt';
    case 'Fruit walk': case 'Pony meadow': case 'Eastern park': case 'Counting room': return 'east-halt';
    case 'Estate administration': return 'office-halt';
    case 'Farm labourers’ houses': case 'Hryniuks’ former cottage': return 'workers-halt';
    case 'Home farm': case 'Farm smithy': case 'Granary': case 'Threshing barn': return 'farm-halt';
  }
  return target.label==='Chapel'||target.label==='Rectory'||target.label==='Chapel promenade'?'south-chapel':
    gardenTargets.has(target.label)?'south-garden':null;
}
export const gardenNames={
  'Lake walk halt':['Przystanek przy promenadzie nad jeziorem','Halt an der Seepromenade'],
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
  'South garden halt':['Przystanek przy ogrodzie południowym','Halt am Südgarten'],
  'Chapel halt':['Przystanek przy kaplicy','Halt an der Kapelle'],
  'Lime lawn':['Polana lipowa','Lindenwiese'],
  'Reading arbour':['Altana do czytania','Leselaube'],
  'Rectory':['Kapelania','Kaplanshaus'],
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
  {label:'Lime stair',slug:'lime-stair',x:-98.3,z:96,yaw:-2.439,pitch:-.33,aliases:'winter gallery steps'},
  {label:'Beech walk',slug:'beech-walk',x:-65.4,z:152.23,yaw:-.515,pitch:-.145,aliases:'circular seat shade'},
  {label:'Chapel promenade',slug:'chapel-promenade',x:80,z:170,yaw:2.18,pitch:-.14,aliases:'trellis roses'},
  {label:'Lake promenade',slug:'lake-promenade',x:0,z:299.65,yaw:Math.PI,pitch:-.14,aliases:'landing lanterns shore'}
];
Object.assign(gardenNames,{
  'Lime stair':['Schody lipowe','Lindentreppe'],
  'Beech walk':['Aleja bukowa','Buchenweg'],
  'Chapel promenade':['Promenada przy kaplicy','Kapellenpromenade'],
  'Lake promenade':['Promenada nad jeziorem','Seepromenade']
});
