import {indoorWings,deckLabels,deckLabel} from './estateWingsMap.js';
import {e2Room,e2Plan} from './e2Plan.js';
import {upperLoggia} from './loggiaPlan.js';
import {CASTLE} from './castlePlan.js';
import {castleMap} from './castleTower.js';
const towerRooms=['Vaulted chamber','Count’s cabinet','Instrument room','Viewing gallery','Star charts','Observatory'];
import {sanitaryFittings} from './waterPlan.js';
import {t} from './i18n.js';
import {villageRooms,upper as upstairs,stair as apothecaryStair} from './villageRoomsPlan.js';
import {openingAt,court,apronDepth,courtGoing,courtFoot,stepFoot} from './palaceThresholds.js';
import {libraryLevel,deck,galleryEdge,libraryWell,spiral as librarySpiral} from './libraryGallery.js';
import {orangeTubs,esplanadeSeats,esplanadeYews,esplanadeUrns} from './garden-detail.js';
import {glassRoom,palm,yardKinds,gardenMap,doors as glassDoors,perron,landingDepth,tubsOutside} from './glassPlan.js';
import {millBounds,levels as millLevels,rise as millRise,levelOf} from './millPlan.js';
import {innBounds} from './innPlan.js';
import {yardPlans} from './yardPlan.js';
import {serviceMap,servicePlan,flight} from './servicePlan.js';
import {house} from './grounds.js';
import {seeMap} from './seeAccess.js';
import {atBelvedere,centre,benches,spiral} from './belvedere.js';
import {shedFloor} from './boathouse.js';
import {chapel,porch,sacristy,chapelRect} from './chapelPlan.js';
import {chapelWalls,chapelCants,chapelFurniture} from './familyChapel.js';
import {groundPlan,groundFurniture,firstFurniture} from './palacePlan.js';
import {firstPlan,firstRooms} from './palaceFirst.js';
import {cellarRise,atticRise} from './backStairPlan.js';
import {stairWells,flights,runs,storey} from './palaceStairs.js';
import {cellarPlan} from './cellarPlan.js';
import {atticPlan} from './atticPlan.js';
import {palaceLevel} from './palaceAccess.js';
import {shaftU,shaftV,bellU,bellV} from './belfry.js';
import {cryptWalls,cryptFurniture} from './gardenCrypt.js';
import {vaultWalls,vaultFurniture,vaultStair} from './familyVault.js';
import {funeralWalls,funeralFurniture} from './funeraryChapel.js';
import {latin,greek,pewRows,family,chapelDoors,crypt,funeral,vault} from './churchPlan.js';

// Localise only at display time. Floor previews and saved zoom use the
// original names as keys, including the palace room number and separator.
export function placeName(label) {
  return label?.includes(' · ')?label.split(' · ').map(t).join(' · '):t(label);
}

// Ground-floor schedule, Plate XXXI. Keys can occur more than once.
import {extensionLabels} from './stateApartments.js';
export const rooms=[
  [7.18,0,'1','Entrance hall'],
  [7.41,8.11,'2','Cloakroom'],
  [-6.23,0,'3','Garden hall'],
  [-5.2,13.52,'4','Blue room'],
  [-2.58,22.64,'5','Small dining room'],
  [7.78,24.69,'6','Waiting room'],
  [13.37,31.02,'7','Table linen'],
  [-5.21,-15.3,'8','Library'],
  [-4.46,-24.24,'9','Map room'],
  [-6.51,-39.17,'10','Family archive'],
  [2.76,-39.12,'10','Family archive'],
  [-1.13,-39.08,'10','Family archive'],
  [5.2,-31.72,'10','Family archive'],
  [-5.37,-30.93,'10','Family archive'],
  [5.52,-24.33,'11','Librarian’s room'],
  [5.68,14.53,'12','Business room'],
  [5.22,19.24,'13','Secretary'],
  [-9.16,30.67,'14','Private study'],
  [-3.66,31.59,'15','Cabinet'],
  [-8.34,36.36,'16','Bedroom'],
  [-9.85,39.98,'16a','Count’s washroom and closet'],
  [-4.69,36.39,'17','Dressing room'],
  [-0.23,40.2,'18','Valet'],
  [13.27,-30.86,'19','Steward'],
  [17.98,-32.81,'20','Senior servants’ table'],
  [18.93,-36.98,'21','Servants’ hall'],
  [28.15,-30.05,'22','Duty footman'],
  [25.46,31.07,'23','Housekeeper'],
  [25.59,39.72,'24','Serving pantry'],
  [17.06,39.17,'25','Silver and glass'],
  [19.28,31.21,'26','Coffee room'],
  [3.31,24.77,'27','Warming pantry'],
  [32.15,-31.1,'28','Closets'],
  [32.25,31.23,'28','Closets'],
  [1.78,37.59,'29','Cellar entry'],
  [31.69,39.37,'30','Head footman'],
  [31.73,-39.63,'31','Corner bedroom'],
  [27.21,-39.61,'32','Dressing room'],
  [11.48,8.55,'33','Retiring room'],
  [24.22,-31.19,'34','Boot room'],
  [5.59,-11.45,'A','State staircase'],
  [11.81,-38.71,'B','North back stair'],
  [11.81,38.71,'C','South back stair'],
  [-3.01,40.21,'D','Private stair'],
];

for(const room of rooms) if(Math.abs(room[1])>=28) room[1]+=20*Math.sign(room[1]);
rooms.push(...extensionLabels(false));

// Close only the door lines when assigning names. A narrow passage beside a
// large room must not acquire its neighbour's label through the plaster.
const labels=[];
const stride=640;
const cell=(e,s)=>Math.floor((s+63)*10)*stride+Math.floor((e+13)*10);
function roomLabels({walls,openings},rooms) {
  const grid=new Uint8Array(stride*1260);
  function seal(e,s,u,v) {
    for(let y=Math.floor(10*(s+63));y<=Math.floor(10*(v+63));y++)
      grid.fill(255,y*stride+Math.floor((e+13)*10),y*stride+Math.floor((u+13)*10)+1);
  }
  for(const wall of walls) seal(...wall);
  for(const [e,s,axis,width] of openings) {
    const a=axis==='E'?width/2:0,b=axis==='S'?width/2:0;
    seal(e-a,s-b,e+a,s+b);
  }
  const queue=new Int32Array(grid.length);
  rooms.forEach(([e,s],i)=>{
    const seed=cell(e,s);
    if(grid[seed]) return;
    grid[seed]=i+1;
    queue[0]=seed;
    let end=1;
    for(let j=0;j<end;j++) {
      const k=queue[j];
      for(const n of [k-1,k+1,k-stride,k+stride]) if(grid[n]===0) {
        grid[n]=i+1;
        queue[end++]=n;
      }
    }
  });
  return grid;
}
export function palaceRoom(x,z,rise=0) {
  if(palaceLevel(rise)===1 && upperLoggia(x,z)) {
    const r=deckLabel(x,z);
    return r[2]+' · '+r[3];
  }
  if(Math.abs(x)>=62 && (palaceLevel(rise)===0 || palaceLevel(rise)===1)) {
    const r=e2Room(x,z,palaceLevel(rise)===1);
    if(r)return r[2]+' · '+r[3];
  }
  const library=libraryLevel(x,z,rise);
  if(library) return '8 · '+library;
  const level=palaceLevel(rise)+1;
  // Walls close the label grid. In an open reveal, use the room on
  // the inner side so that crossing a sill does not flash “Passage”.
  const entry=level===1 && openingAt(x,z);
  if(entry) {
    x=entry.x-entry.dx*(entry.depth+.12);
    z=entry.z-entry.dz*(entry.depth+.12);
  }
  const plan=plans[level],keys=plan.rooms;
  labels[level]??=roomLabels(plan,keys);
  const room=keys[labels[level][cell(-11-z,x)]-1];
  return room?room[2]+' · '+room[3]:'Palace · Passage';
}

const plans=[cellarPlan,{...groundPlan,rooms,furniture:groundFurniture},
  {...firstPlan,rooms:firstRooms,furniture:firstFurniture},atticPlan];
function galleryPlan(ctx,c,active,scale) {
  ctx.save();
  ctx.fillStyle=c.route;
  ctx.globalAlpha=active?.61:.17;
  for(const [e,s,u,v] of deck) ctx.fillRect(e,s,u-e,v-s);
  ctx.globalAlpha=1;
  ctx.strokeStyle=c.route;
  ctx.lineWidth=Math.max(.09,.85/scale);
  if(!active) ctx.setLineDash([.3,.19]);
  ctx.beginPath();
  for(const [e,s] of galleryEdge) ctx.lineTo(e,s);
  ctx.stroke();
  ctx.setLineDash([]);
  const {e,s,r,count}=librarySpiral;
  ctx.beginPath();ctx.arc(e,s,r,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=c.halo;
  ctx.lineWidth=.064;
  for(let j=0;j<count;j+=scale<8?4:2) {
    const a=j*2*Math.PI/count;
    ctx.beginPath();ctx.moveTo(e,s);ctx.lineTo(e+r*Math.cos(a),s+r*Math.sin(a));ctx.stroke();
  }
  ctx.fillStyle=c.dot;
  ctx.beginPath();ctx.arc(e,s,.17,0,Math.PI*2);ctx.fill();
  const dir=active?1:-1, y=s-dir*1.11;
  ctx.beginPath();ctx.moveTo(e-.58,y+dir*.35);
  ctx.lineTo(e-.88,y-dir*.26);ctx.lineTo(e-.28,y-dir*.26);ctx.fill();
  ctx.restore();
}

// Retain only a few rectangles for the occupied room. A room can wrap
// round a stair or project into the return, so a bounding box is unsafe.
const washes=new WeakMap();
function roomWash(ctx,c,plan,camera) {
  const level=palaceLevel(camera.palaceRise)+1;
  const grid=labels[level]??=roomLabels(plan,plan.rooms);
  const id=grid[cell(-11-camera.z,camera.x)];
  if(!id || id===255) return;
  const seed=plan.rooms[id-1];
  if(!washes.has(seed)) {
    const parts=[];
    let last;
    for(let start=grid.indexOf(id);start>=0;) {
      let end=start+1;
      while(grid[end]===id) end++;
      const e=start%stride,s=Math.floor(start/stride),width=end-start;
      if(last && last[0]===e && last[1]+last[3]===s && last[2]===width) last[3]++;
      else parts.push(last=[e,s,width,1]);
      start=grid.indexOf(id,end);
    }
    washes.set(seed,parts);
  }
  ctx.save();
  ctx.globalAlpha=.21;
  ctx.fillStyle=c.arrow;
  for(const [e,s,w,h] of washes.get(seed)) ctx.fillRect(e/10-13,s/10-63,w/10,h/10);
  ctx.restore();
}

const apartmentNames={'Upper lake drawing room':'Lake salon','Józef’s bedroom':'Józef','Władysław’s bedroom':'Władysław'};
const principal=new Set(['Upper lake drawing room','Old schoolroom','Children’s playroom','School library',
  'Entrance hall','Garden hall','Library','Map room','Family archive','Great saloon',
  'Józef’s bedroom','Władysław’s bedroom','Countess’s bedroom','Great dining room','Reserve wines',
  'Picture gallery','Music room','Billiard room','Muniment gallery','Bottling room','Lamp store','Airing linen','Boxroom','Luggage','Chambermaids']);
function annotations(ctx,c,keys,camera,scale,inset,caption) {
  if(inset && scale<5.5 || !inset && scale<2.1) return;
  // Work in CSS pixels so key numbers stay legible on a fitted phone plan.
  // The small map is cached and may rotate, so it carries only the keys.
  ctx.save();
  ctx.scale(1/scale,1/scale);
  const used=[],written=new Set();
  if(!camera.isFloorPreview) {
    const x=(-11-camera.z)*scale,y=camera.x*scale;
    used.push([x-10,y-9,x+10,y+9]);
  }
  const size=inset?9:scale<4.5?10:scale<10?11:12;
  ctx.font='600 '+size+'px "IBM Plex Sans", sans-serif';
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.lineJoin='round';
  ctx.lineWidth=3;
  ctx.strokeStyle=c.halo;
  function write(x,y,text,colour,room) {
    const w=ctx.measureText(text).width/2+3,h=size/2+2;
    if(used.some(([a,b,r,d])=>x+w>a && y+h>b && x-w<r && y-h<d)) return false;
    used.push([x-w,y-h,x+w,y+h]);
    ctx.fillStyle=colour;
    ctx.strokeText(text,x,y);
    ctx.fillText(text,x,y);
    if(room && caption) caption(room,x,y,w,h);
    return true;
  }
  // Equipment has no room number or teleport target. Reserve space at
  // survey scale only, so the lettered stairs still read at wing scale.
  if(!inset && scale>=18) {
    const level=palaceLevel(camera.palaceRise);
    for(const [storey,e,s,label] of sanitaryFittings)
      if(storey===level) write(e*scale,s*scale,t(label),c.route);
  }
  for(const rank of [0,1,2]) for(const [e,s,key,name] of keys) {
    const stair=key>='A',major=principal.has(name);
    if(rank!==(stair?0:major?1:2)) continue;
    const x=e*scale,y=s*scale,room=caption && {x:s,z:-11-e,name,level:palaceLevel(camera.palaceRise)};
    if(!inset && (major || scale>=12) && (!written.has(name) || scale>=12)) {
      // At wing scale show the occupants instead of long room names.
      const title=t(scale<12 && apartmentNames[name] || name);
      if(ctx.measureText(title).width<=Math.max(78,scale*8.5) &&
         (write(x,y,title,c.dot,room) || (major && scale>=3 && !camera.isFloorPreview &&
           Math.hypot(x+(11+camera.z)*scale,y-camera.x*scale)<18 &&
           write(x,y+(y<camera.x*scale?-1:1)*(size+7),title,c.dot,room)))) {
        written.add(name);
        continue;
      }
    }
    if(stair || scale>=7 || major && scale>=5.5 && !written.has(name)) write(x,y,key,stair?c.route:c.dot,room);
  }
  ctx.restore();
}

function palace(ctx,c,camera,scale,inset,caption) {
  const rise=camera.palaceRise;
  const level=palaceLevel(rise),upper=level===1;
  const {walls,windows,openings,outerDoors,columns,thickness:t,furniture,rooms:keys}=plans[1+level];
  ctx.fillStyle=c.halo;
  ctx.fillRect(-9,-48,19,96);
  ctx.fillRect(-12,-13,25,26);
  for(const s of [-62,48]) ctx.fillRect(-12,s,12+(plans[level+1].eastLimit??49),14);
  if(!camera.isFloorPreview && Math.abs(camera.x)<62 && camera.z<=1) roomWash(ctx,c,plans[level+1],camera);
  ctx.fillStyle=c.wall;
  for(const [a,b,u,v] of walls) ctx.fillRect(a,b,Math.max(.23,u-a),Math.max(.23,v-b));
  for(const [a,b] of columns) {
    ctx.beginPath();ctx.arc(a,b,.44,0,Math.PI*2);ctx.fill();
  }
  function marks(list,colour) {
    ctx.fillStyle=colour;
    for(const [e,s,side,w] of list) {
      if(side==='E'||side==='W') ctx.fillRect(side==='E'?e-t:e,s-w/2,t,w);
      else ctx.fillRect(e-w/2,side==='S'?s-t:s,w,t);
    }
  }
  marks(windows,c.glass);
  marks(outerDoors,c.route);
  // Contrast the clear width of a door with the much finer furniture.
  ctx.save();
  ctx.fillStyle=c.route;
  ctx.globalAlpha=.68;
  for(const [e,s,axis,width,depth] of openings) {
    const d=Math.max(depth??.2,1.5/scale),w=Math.max(width,2/scale);
    if(axis==='E') ctx.fillRect(e-w/2,s-d/2,w,d);
    else ctx.fillRect(e-d/2,s-w/2,d,w);
  }
  ctx.restore();
  if(level===0) {
    const plane=-11-court.z;
    ctx.fillStyle=c.halo;
    ctx.fillRect(plane-court.depth,-court.width/2,court.depth,court.width);
    ctx.fillRect(plane,-3.18,courtFoot,6.36);
    ctx.fillStyle=c.stone;
    for(const d of [stepFoot-courtGoing,stepFoot]) ctx.fillRect(plane+d-.05,-3.18,.05,6.36);
    for(const s of [-1,1]) ctx.fillRect(plane+apronDepth-.72,s*3.54-.36,.72,.72);
    ctx.fillStyle=c.stone;
    for(const s of [-1,1]) for(const x of [2.025,2.66])
      ctx.fillRect(plane+.69,s*x-.31,.62,.62);
  }
  ctx.fillStyle=c.stone;
  for(const [e,s,u,v] of furniture) ctx.fillRect(e,s,u-e,v-s);
  if(upper) {
    const [l,b,r,t]=libraryWell;
    ctx.fillStyle=c.stone;
    ctx.fillRect(l,b,r-l,t-b);
  }
  if(level===0 || upper) galleryPlan(ctx,c,upper,scale);
  // Give the flights that can be entered on this floor more contrast.
  flights.forEach((group,i)=>{
    const backStair=i===1 || i===2;
    if(!backStair && (level<0 || level>1)) return;
    const [,,east,south]=stairWells[i];
    for(const [left,right,back] of group) {
      const open=backStair?(back?level>-1:level<2):back===upper;
      ctx.fillStyle=open?c.route:c.stone;
      for(let j=0;j<9;j++) {
        const u=(j+.5)*runs[i]/9;
        if(i===0) ctx.fillRect(left,south-u,right-left,.18);
        else ctx.fillRect(east-u,left,.18,right-left);
      }
    }
  });
  // Only show arrows on flights that can be taken from this landing.
  // The upper and lower arrows describe the change of level.
  if(scale>=3.4) {
    ctx.save();
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font='bold '+Math.max(9/scale,Math.min(1.9,14/scale))+'px sans-serif';
    ctx.strokeStyle=c.halo;ctx.fillStyle=c.route;ctx.lineWidth=2.2/scale;
    flights.forEach((group,i)=>{
      const backStair=i===1 || i===2;
      if(!backStair && (level<0 || level>1)) return;
      const [,,east,south]=stairWells[i];
      for(const [left,right,back] of group) {
        if(backStair?(back?level===-1:level===2):back!==upper) continue;
        const mid=(left+right)/2, x=i?east-runs[i]/2:mid, y=i?mid:south-runs[i]/2;
        const mark=back?'↓':'↑';
        ctx.strokeText(mark,x,y);
        ctx.fillText(mark,x,y);
      }
    });
    ctx.restore();
  }
  if(level===0||upper) {
    indoorWings(ctx,c,upper,scale);
    annotations(ctx,c,[...keys,...e2Plan(upper).labels,...(upper?deckLabels:[])],camera,scale,inset,caption);
  } else annotations(ctx,c,keys,camera,scale,inset,caption);
}

function burialMap(ctx,c,site) {
  const below=site===crypt;
  const rect=([x,z,u,v])=>ctx.fillRect((below?crypt.z:0)-v,x-(below?crypt.x:0),v-z,u-x);
  ctx.fillStyle=c.halo;
  if(below) ctx.fillRect(-2.75,-2.75,5.5,5.5);
  else ctx.fillRect(-4.5,-3,9,6);
  ctx.fillStyle=c.wall;
  (below?cryptWalls:site===vault?vaultWalls:funeralWalls).forEach(rect);
  ctx.fillStyle=c.stone;
  (below?cryptFurniture:site===vault?vaultFurniture:funeralFurniture).forEach(rect);
  ctx.fillStyle=c.route;
  if(below) rect(chapelRect([82.5,27.74,83.4,28.66]));
  else {
    rect(vaultStair);
    if(site===funeral) rect([-.82,4.08,.82,4.5]);
  }
}

function chapelMap(ctx,c,loft) {
  const shape=points=>{
    ctx.beginPath();
    for(const [x,z] of points) ctx.lineTo(family.z-z,x-family.x);
    ctx.closePath();
    ctx.fill();
  };
  const rect=([x,z,u,v])=>ctx.fillRect(family.z-v,x-family.x,v-z,u-x);
  ctx.fillStyle=c.halo;
  for(const footprint of [chapel,porch,sacristy]) shape(footprint);
  ctx.fillStyle=c.wall;
  chapelWalls.forEach(rect);
  chapelCants.forEach(shape);
  ctx.fillStyle=c.stone;
  if(loft) {
    rect(chapelRect([79.54,36.54,82.46,37.45]));
    rect(chapelRect([77.55,35.45,84.45,35.61]));
  } else chapelFurniture.forEach(rect);
  ctx.fillStyle=c.route;
  ctx.beginPath();ctx.arc(-4.51,-2.48,.83,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=c.halo;ctx.lineWidth=.056;
  for(let i=0;i<12;i++) {
    const angle=i*Math.PI/6;
    ctx.beginPath();ctx.moveTo(-4.51,-2.48);
    ctx.lineTo(-4.51+Math.cos(angle)*.83,-2.48+Math.sin(angle)*.83);
    ctx.stroke();
  }
  if(loft) return;
  ctx.fillStyle=c.route;
  rect(chapelRect([82.73,27.74,83.87,28.66]));
  for(const {x,z,sign} of chapelDoors) {
    const r=sign>0?.82:.53;
    ctx.fillRect(family.z-z-(sign<0?.55:0),x-family.x-r,.55,2*r);
  }
}

function towerStair(ctx,c) {
  ctx.save();
  ctx.translate(shaftU,shaftV);
  ctx.beginPath();ctx.arc(0,0,1.13,0,Math.PI*2);
  ctx.fillStyle=c.house;ctx.fill();
  ctx.lineWidth=.08;ctx.strokeStyle=c.wall;ctx.stroke();
  for(let i=0;i<14;i++) {
    ctx.rotate(Math.PI/7);
    ctx.beginPath();ctx.moveTo(.16,0);ctx.lineTo(1.1,0);ctx.stroke();
  }
  ctx.restore();
}
function tower(ctx,c) {
  ctx.fillStyle=c.halo;ctx.fillRect(-17.5,-3.8,6.6,7.6);
  ctx.strokeStyle=c.wall;ctx.lineWidth=.38;ctx.strokeRect(-17.3,-3.6,6.2,7.2);
  ctx.fillStyle=c.roof;ctx.fillRect(bellU-1.25,bellV-1.1,2.5,2.2);
  ctx.fillStyle=c.stone;ctx.beginPath();ctx.arc(bellU,bellV,.95,0,Math.PI*2);ctx.fill();
  ctx.fillStyle=c.wall;ctx.fillRect(bellU-1.26,bellV-.13,2.52,.26);
  towerStair(ctx,c);
  ctx.fillStyle=c.route;ctx.fillRect(shaftU+1.1,shaftV+.27,.26,.96);
}
function church(ctx,c,site) {

  const wood=site===greek;
  const shape=wood?[[-14,4],[-6,4],[-6,6],[6,6]]:[[-17.5,3.8],[-13.28,3.8],[-13.28,2.6],[-10.7,2.6],[-10.7,5.6],[13.4,5.6]];
  ctx.beginPath();
  for(const [u,v] of shape) ctx.lineTo(u,v);
  for(const [u,v] of shape.reverse()) ctx.lineTo(u,-v);
  ctx.closePath();ctx.fillStyle=c.halo;ctx.fill();
  ctx.strokeStyle=c.wall;ctx.lineWidth=.45;ctx.stroke();
  ctx.fillStyle=c.roof;
  if(wood) {
    ctx.fillRect(3.9,-5.8,.52,11.6);
    ctx.fillRect(.88,-.45,.84,.9);
    for(const s of [-1,1]) ctx.fillRect(2.4,s*2.63-.3,.6,.6);
  } else {
    towerStair(ctx,c);
    ctx.fillStyle=c.route;ctx.fillRect(shaftU+.22,shaftV+1.08,1,.23);
    ctx.fillStyle=c.roof;
    for(const u of pewRows) for(const v of [-3.8,1.24]) ctx.fillRect(u-.28,v,.53,2.56);
    ctx.fillRect(11.84,-5.42,.35,10.84);
  }
  ctx.fillStyle=c.route;
  ctx.fillRect(site.door-.34,-1.22,.68,2.44);
}

// Only the expanded plan uses these overrides. The live camera and the
// small map keep the real stair progress, even at a half-landing.
export const palaceFloors=['Cellars','Ground floor','First floor','Second floor'];
export function mapFloors(camera,survey) {
  if(survey || camera.boat) return null;
  if(camera.inCastle) return {
    current:camera.castleLevel,
    levels:['Ground','Cabinet','Instruments','Viewing gallery','Star charts','Observatory'].map((label,castleLevel)=>({
      label,title:'Old tower · '+towerRooms[castleLevel],state:{castleLevel}
    }))
  };
  if(camera.inPalace) return {
    current:palaceLevel(camera.palaceRise)+1,
    levels:[cellarRise,0,storey,atticRise].map((palaceRise,i)=>({
      label:['Cellars','Ground','First','Second'][i],title:'Palace · '+palaceFloors[i],state:{palaceRise}
    }))
  };
  if(camera.inSee) return {
    current:(camera.seeLevel??0)+1,
    levels:[
      {label:'Cellar',state:{seeLevel:-1}},
      {label:'Principal',state:{seeLevel:0}},
      {label:'Upper',state:{seeLevel:1}}
    ]
  };
  if(camera.service==='apothecary') return {
    current:+upstairs(camera),levels:[{label:'Shop',state:{serviceRise:0}},
      {label:'Lodging',state:{serviceRise:apothecaryStair.rise}}]
  };
  if(camera.service==='mill') return {
    current:levelOf(camera),
    levels:millLevels.map((label,i)=>({label,state:{serviceRise:i*millRise}}))
  };
  if(camera.service==='kitchen') return {
    current:servicePlan(camera).attic?2:Number(servicePlan(camera).upper),
    levels:[{label:'Ground',state:{serviceRise:0}},{label:'First',state:{serviceRise:4.48}},
      {label:'Attic',state:{serviceRise:8.4}}]
  };
  if(camera.service==='annexe') return {
    current:servicePlan(camera).attic?2:Number(servicePlan(camera).upper),
    levels:[{label:'Ground',state:{serviceRise:0}},{label:'Women’s floor',state:{serviceRise:flight}},
      {label:'Attic',state:{serviceRise:2*flight}}]
  };
  if(camera.parish===funeral || camera.parish===vault) return {
    current:camera.parish===vault?0:1,
    levels:[{label:'Vault',state:{parish:vault}},{label:'Chapel',state:{parish:funeral}}]
  };
  if(camera.parish===family || camera.parish===crypt) return {
    current:camera.parish===crypt?0:camera.loft?2:1,
    levels:[
      {label:'Crypt',state:{parish:crypt,loft:false}},
      {label:'Chapel',title:family.label,state:{parish:family,loft:false}},
      {label:'Organ loft',state:{parish:family,loft:true}}
    ]
  };
  if(camera.parish===latin) return {
    current:camera.belfry || camera.stair?.tower?1:0,
    levels:[{label:'Nave',state:{belfry:false}},{label:'Belfry',state:{belfry:true}}]
  };
  if(atBelvedere(camera.x,camera.z)) return {
    current:camera.gallery?1:0,
    levels:[{label:'Ground',state:{gallery:false}},{label:'Upper gallery',state:{gallery:true}}]
  };
  return null;
}

export function indoorTitle(camera,survey) {
  if(survey || camera.boat) return null;
  if(camera.inCastle) return 'Old tower · '+towerRooms[camera.castleLevel];
  const garden=glassRoom(camera.x,camera.z);
  if(garden) return garden.name;
  if(atBelvedere(camera.x,camera.z)) return camera.stair?'Spiral stair':camera.gallery?'Upper gallery':'Belvedere';
  if(camera.service==='mill') return 'Lower mill · '+millLevels[levelOf(camera)];
  if(villageRooms.has(camera.service))return villageRooms.get(camera.service).label;
  if(camera.service==='inn') return 'Village inn';
  if(yardPlans.has(camera.service)) return yardPlans.get(camera.service).label;
  if(camera.service) return camera.service==='kitchen'?(servicePlan(camera).attic?'Kitchen · Attic':servicePlan(camera).upper?'Kitchen · First floor':'Kitchen · Ground floor'):servicePlan(camera).attic?'Annexe · Attic':servicePlan(camera).upper?'Annexe · Women’s floor':'Annexe · Ground floor';
  if(camera.inSee) return camera.seeLevel===1?'Seehaus · Upper rooms':camera.seeLevel===-1?'Seehaus · Cellar':'Seehaus · Principal floor';
  if(camera.inPalace) return libraryLevel(camera.x,camera.z,camera.palaceRise) || palaceFloors[palaceLevel(camera.palaceRise)+1];
  if(camera.parish===family) {
    if(camera.stair) return 'Organ stair';
    if(camera.loft) return 'Organ loft';
    if(camera.x<family.x-3.7) return 'Sacristy';
  }
  if(camera.stair?.tower) return 'Belfry stair';
  if(camera.belfry) return 'Latin church · Belfry';
  if(camera.inChurch) return camera.parish.label;
  if(camera.z>=299.5 && shedFloor(camera.x,camera.z)!==null) return 'Boathouse';
  return null;
}
function belvedere(ctx,c,upper) {
  const circle=(x,y,r,col)=>{
    ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  };
  circle(0,0,5.94,c.wall);
  circle(0,0,5.63,c.halo);
  for(let i=0;i<10;i++) {
    const a=i*Math.PI/5;
    circle(-5.26*Math.sin(a),5.26*Math.cos(a),.46,c.wall);
  }
  if(!upper) {
    ctx.fillStyle=c.route;
    ctx.fillRect(5.35,-1,1.66,2);
    ctx.fillStyle=c.stone;
    for(const b of benches) {
      ctx.save();ctx.translate(centre.z-b.z,b.x-centre.x);ctx.rotate(b.a);
      ctx.fillRect(-1.06,-.29,2.12,.58);
      ctx.restore();
    }
  }
  const u=centre.z-spiral.z,v=spiral.x-centre.x;
  circle(u,v,spiral.r,c.route);
  ctx.strokeStyle=c.halo;ctx.lineWidth=.08;
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/6;
    ctx.beginPath();ctx.moveTo(u,v);
    ctx.lineTo(u+spiral.r*Math.cos(a),v+spiral.r*Math.sin(a));ctx.stroke();
  }
}
function shed(ctx,c,camera,inset) {
  ctx.fillStyle=c.water;
  if(inset) ctx.fillRect(-40,-40,40,80);
  else ctx.fillRect(-20,-5,9,10);
  ctx.fillStyle=c.halo;
  ctx.fillRect(-11,-5,11,10);
  for(const y of [-4.4,0,4.4]) ctx.fillRect(-20,y-.56,9,1.12);
  ctx.fillStyle=c.wall;
  for(const y of [-5,4.7]) ctx.fillRect(-19,y,19,.3);
  for(const y of [-5,1.13]) ctx.fillRect(-.3,y,.3,3.87);
  if(camera.boats?.some(boat=>boat.inside && boat.home)) {
    ctx.fillStyle=c.roof;
    ctx.beginPath();ctx.ellipse(-16.5,2.2,2.96,.94,0,0,2*Math.PI);ctx.fill();
  }
}

// Include the formal garden up to the transverse walk facing the glass.
// In the north-up plan, width spans the east-west axis (world z).
export function indoorBounds(camera,survey) {
  const title=indoorTitle(camera,survey);
  if(!title) return null;
  if(camera.inCastle) {
    const size=camera.castleLevel===5?6:camera.castleLevel===4?8:12;
    return {title,x:CASTLE.x,z:CASTLE.z,width:size,height:size};
  }
  if(glassRoom(camera.x,camera.z)) return {title:'Orangery and gardens',garden:true,
    ...(['vine','peach',...yardKinds].includes(glassRoom(camera.x,camera.z).key) ? {x:-225,z:-36,width:99,height:48} : {x:palm.x+8,z:palm.z,width:72,height:41})};
  if(camera.service) {
    if(camera.service==='mill') return {title,...millBounds};
    if(villageRooms.has(camera.service)) return {title,...villageRooms.get(camera.service).bounds};
    if(camera.service==='inn') return {title,...innBounds};
    const yard=yardPlans.get(camera.service);
    if(yard) return {title,x:yard.x,z:yard.z,width:yard.d,height:yard.w};
    if(camera.service==='kitchen' && !servicePlan(camera).upper && !servicePlan(camera).attic)
      return {title,x:95.5,z:-45,width:32,height:31};
    const p=servicePlan(camera);
    return {title,x:p.north+p.d/2,z:p.west-p.w/2,width:p.w,height:p.d};
  }
  if(camera.inPalace) return {title:'Palace · '+title,x:0,z:5,width:135,height:298};
  if(camera.inSee) {
    const c=Math.abs(Math.cos(house.angle)),s=Math.abs(Math.sin(house.angle));
    return {title,x:house.x,z:house.z,width:20.8*c+51*s,height:51*c+20.8*s};
  }
  if(camera.parish===crypt) return {title,x:crypt.x,z:crypt.z,width:5.5,height:5.5};
  if(camera.parish===funeral || camera.parish===vault) return {title,x:funeral.x,z:funeral.z,width:9,height:6};
  if(camera.parish===family) return {title,x:family.x-1.75,z:family.z,width:16,height:11.5};
  if(camera.belfry || camera.stair?.tower) return {title,x:latin.x,z:latin.z+14.2,width:6.6,height:7.6};
  if(camera.inChurch) {
    const {x,z,door}=camera.parish;
    const end=camera.parish===greek?6:13.4;
    return {title,x,z:z-(door+end)/2,width:end-door,height:12};
  }
  if(atBelvedere(camera.x,camera.z)) return {title,...centre,width:14,height:14};
  return {title,shed:true,x:-31,z:309.5,width:20,height:10};
}

// Both plans use metres from the same wall. At walking scale the
// landing and its three flights read as one compact stone silhouette.
export function gardenFrontage(ctx,c,camera,scale) {
  const {x,z,width,depth,flight,tread}=perron;
  const run=landingDepth,half=width/2;
  ctx.fillStyle=c.stone;
  ctx.fillRect(-z-half,x,width,run);
  ctx.fillRect(-z-flight/2,x+run,flight,2*tread);
  if(scale>4) {
    ctx.fillStyle=c.ink;
    const pen=.7/scale;
    for(let i=0;i<=2;i++) {
      ctx.fillRect(-z-flight/2,x+depth-i*tread-pen/2,flight,pen);
      for(const side of [-1,1]) ctx.fillRect(-z+side*(half-i*tread)-pen/2,x,pen,run);
    }
  }
  // Keep the side and service flights legible from either side of the
  // threshold. The broad rear paving ends at the nursery walk.
  if(scale>1.1) for(const door of glassDoors) {
    const {site,side,x:a,z:b,opening}=door;
    if(door.inside) continue;
    if(site.key==='palm' && side<0) {
      ctx.fillStyle=c.stone;
      ctx.fillRect(-b-2.54,a-2.3,5.08,2.3);
      if(scale>4) {
        ctx.fillStyle=c.ink;
        for(const t of [.88,1.26,1.64]) ctx.fillRect(-b-2.54,a-t,5.08,.65/scale);
      }
    } else if(site.key==='wing') {
      ctx.fillStyle=c.stone;
      ctx.fillRect(-b-Math.max(0,side*1.04),a-opening/2,1.04,opening);
      if(scale>4) {
        ctx.fillStyle=c.ink;
        for(const t of [.35,.70,1.04]) ctx.fillRect(-b-side*t,a-opening/2,.65/scale,opening);
      }
    }
  }
  if(scale<=2.5) return;
  const symbols=(points,r,fill,stroke,weight)=>{
    ctx.fillStyle=fill;ctx.strokeStyle=stroke;ctx.lineWidth=weight/scale;
    for(const [a,b] of points) {
      ctx.beginPath();ctx.arc(-b,a,r,0,2*Math.PI);ctx.fill();ctx.stroke();
    }
  };
  if(tubsOutside(camera)) symbols(orangeTubs,.58,c.hedge,c.stone,.55);
  symbols(esplanadeYews,.82,c.hedge,c.ink,.4);
  symbols(esplanadeUrns,.53,c.gravel,c.ink,.7);
  ctx.fillStyle=c.ink;
  for(const [a,b] of esplanadeSeats) ctx.fillRect(-b-1.15,a-.29,2.3,.58);
}

// The caller places the origin at the visitor on either canvas. The
// floor and its contents then use the same metres as the surrounding map.
export function indoorMap(ctx,camera,c,scale,inset=false,caption) {
  const site=camera.parish;
  ctx.save();
  ctx.scale(scale,scale);
  if(glassRoom(camera.x,camera.z)) {
    gardenMap(ctx,c,camera,scale,inset,placeName);
    // The expanded plan already carries the outdoor garden beneath it.
    if(inset) gardenFrontage(ctx,c,camera,scale);
    ctx.restore(); return;
  }
  if(camera.service) { serviceMap(ctx,c,camera); ctx.restore(); return; }
  if(camera.inCastle) { castleMap(ctx,c,camera); ctx.restore(); return; }
  if(camera.inSee) { seeMap(ctx,c,camera); ctx.restore(); return; }
  const island=atBelvedere(camera.x,camera.z);
  const eastOrigin=island?centre.z:camera.inPalace?-11:site?.z??299.5;
  const southOrigin=island?centre.x:camera.inPalace?0:site?.x??-31;
  ctx.translate(camera.z-eastOrigin,southOrigin-camera.x);
  if(island) belvedere(ctx,c,camera.gallery);
  else if(camera.inPalace) palace(ctx,c,camera,scale,inset,caption);
  else if(site===crypt || site===funeral || site===vault) burialMap(ctx,c,site);
  else if(site===family) chapelMap(ctx,c,camera.loft);
  else if(camera.belfry || camera.stair?.tower) tower(ctx,c);
  else if(site) church(ctx,c,site);
  else shed(ctx,c,camera,inset);
  ctx.restore();
}
