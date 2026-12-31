// X increases southwards and Z westwards. Each sight line ends at a
// landmark or street junction, independently of the two ground elevations.
export function addProspects(views,terrain) {
  for(const [i,slug] of [[4,'estate-survey'],[26,'village-survey']]) {
    const v=views[i];
    Object.assign(v,{slug,agl:v.y-terrain(v.x,v.z),aerial:true});
  }
  function prospect(slug,label,x,z,agl,u,v) {
    const y=terrain(x,z)+agl;
    views.push({slug:'air-'+slug,label,x,z,agl,y,aerial:true,
      yaw:Math.atan2(u-x,z-v),pitch:Math.atan2(terrain(u,v)-y,Math.hypot(u-x,v-z))});
  }
  prospect('estate','Sarnów demesne',415,510,410,0,130);
  prospect('environs','Sarnów environs',-1080,520,670,-305,-80);
  prospect('belweder','Belweder from above',1035,-445,185,769,-286);
  prospect('valley','Lower valley and monastery',-380,-4150,395,25,-4500);
  prospect('lisznia','Lisznia from above',1450,-6120,275,1810,-6320);
  prospect('approach','Eastern approach',3000,-8650,520,3777,-9390);
  prospect('south','Southern district',4880,-2030,890,2810,-260);
  prospect('north','Northern district',-5370,-6070,880,-4310,-5090);
  prospect('drohobycz','Drohobycz panorama',3510,-9780,750,4270,-10980);
  prospect('rynek','Historic centre',4130,-10392,220,4380,-10550);
  prospect('saltworks','Saltworks and western suburbs',4680,-9930,170,4510,-10070);
  prospect('stryjska','Stryjska and railway',4550,-11750,350,4200,-12320);
  prospect('station','Station yard from above',4200,-12820,120,4020,-12930);
}

// Look straight down at the selected point, without shifting the eye
// beyond the district edge when the target is near the perimeter.
export function overPoint({x,z},camera,terrain,inside) {
  if(!Number.isFinite(x)||!Number.isFinite(z)||!inside(x,z))return null;
  const agl=camera.agl??220;
  return {x,z,agl,y:terrain(x,z)+agl,yaw:camera.yaw,pitch:-Math.PI/2,label:'Survey',aerial:true};
}
