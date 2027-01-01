export const westPier={label:'Western landing',slug:'western-landing',x:80,z:660.5,yaw:0,pitch:-.07,launchZ:655.7};
// Keep the existing directory indices stable. Heights come from the shared
// ground query, including the deck and the ravine bridge.
export const westVisits=[
  {label:'Swiss cottage',slug:'swiss-cottage',x:178,z:1545,yaw:Math.PI,pitch:.17,aliases:'chalet domek szwajcarski Schweizerhaus'},
  {label:'Forester’s house',slug:'foresters-house',x:-274,z:1422,yaw:Math.PI,pitch:.15,aliases:'leśniczówka Forsthaus'},
  {label:'Alder ravine',slug:'alder-ravine',x:-114,z:905,yaw:2.82,pitch:-.13},
  westPier,
  {label:'Western ridge',slug:'western-ridge',x:82,z:1920,yaw:-.04,pitch:-.04},
  {label:'North ride fork',slug:'north-ride-fork',x:-211.625,z:1020.275,yaw:2.8,pitch:0},
  {label:'South ride fork',slug:'south-ride-fork',x:366.75,z:771.125,yaw:-.3,pitch:0},
  {label:'Upper meadow',slug:'upper-meadow',x:113,z:1400,yaw:-.08,pitch:-.055},
  {label:'Breakfast pavilion',slug:'breakfast-pavilion',x:80,z:687,yaw:Math.PI,pitch:.1}
];
export const westNames={
  'Western ridge':['Grzbiet zachodni','Westkamm'],
  'North ride fork':['Północne rozstaje','Nördliche Weggabelung'],
  'South ride fork':['Południowe rozstaje','Südliche Weggabelung'],
  'Swiss cottage':['Domek szwajcarski','Schweizerhaus'],
  'Forester’s house':['Leśniczówka','Forsthaus'],
  'Alder ravine':['Wąwóz Olszowy','Erlenschlucht'],
  'Western landing':['Przystań zachodnia','Westlicher Anleger'],
  'Upper meadow':['Górna łąka','Obere Wiese'],
  'Breakfast pavilion':['Pawilon śniadaniowy','Frühstückspavillon'],
  'Western park circuit':['Przejażdżka po parku zachodnim','Westparkrundfahrt']
};
