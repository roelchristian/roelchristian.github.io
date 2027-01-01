import {curtainRound,curtainState} from './curtains.js';
import {schoolClock} from './ridingFittings.js';
import {basinFreeze,clearedDistance,gardenCap,gardenWalk,stagScale} from './terracePlan.js';
import {districtLoad} from './districtLoad.js';
import {approachPoint} from './mobileTravel.js';
import {lift as gradeLift} from './gradeField.js';
import {nearNahujChurch} from './nahujParish.js';
import {nahujShelter} from './districtVillages.js';
import {worksShelter} from './workingRooms.js';
import {iceShelter} from './iceVault.js';
import {officeShelter} from './economyWorksPlan.js';
import {surveyHeight,softwareHorizon} from './airVisibility.js';
import {pondPass} from './pondRender.js';
import {pondRevision} from './pondClimate.js';
import {estateDoors,doorwayView} from './estateDoors.js';
import {houseStandard} from './houseStandard.js';
import {feastScenes} from './feastScenes.js';
import {CASTLE} from './castlePlan.js';
import {gardenMask} from './gardenYear.js';
import {marketMask} from './market.js';
import {moonlight,guideStars} from './sky.js';
import {cl,sl,islandFeast} from './seasons.js';
import {rosePlantings,flowerVisible} from './rose-detail.js';
import {basinLight} from './fountain.js';
import {softwareCrops} from './cultivation.js';
import {glassRoom} from './glassPlan.js';
import {landMask} from './landPlan.js';
import {mountainWeather,mountainDrift,softwareRidges} from './carpathians.js';
import {mountainWeight} from './outerHills.js';
import {palaceFloor,pavilionEnd,pavilionWest} from './palaceThresholds.js';
import {windFrame,windOffset,windMargin} from './wind.js';
import {villageRooms} from './villageRoomsPlan.js';
import {buildVillageRooms} from './villageRooms.js';
import {household} from './household.js';
import {roadPatches} from './roadHazards.js';
import {createBirds} from './birds.js';
import {fireView} from './fireView.js';
import {plumes,softwareSmoke} from './hearths.js';
import {roadSheet,roadSection} from './roadSurface.js';
import {skiffTrail,wakeStrips} from './wake.js';
import {dropLight} from './ripples.js';
import {softTurf} from './turf.js';
import {aggregate} from './shoreline.js';
import {softwareWear} from './roadWear.js';
import {harvestVisible} from './harvestSeason.js';
import {laundryOut} from './laundry.js';
import {currentMap,currentLight,pondLight,skyTexture,strokes} from './current.js';
import {palacePortals} from './palacePortals.js';
import {lakeRibbons,fireworkFlash,flashStrength,fireworkFrame,fireworkBounds,softwareFireworks} from './fireworks.js';
import {hillSheet,hillMask,inset} from './hillWalk.js';
import {leafSheet,spray} from './canopy.js';
import {raster} from './raster.js';
import {footShade} from './footShade.js';
import {randomStream,treeWind,leafTile,sceneSteps,finishSteps,loadSteps,localMesh,cross,ring,tri,surface} from './mesh.js';
import {windowLights,palacePane,householdLamp} from './illumination.js';
import {daylight} from './daylight.js';
import {viewTest} from './visibility.js';
import {lakeHalfWidth,lakeStone} from './parkSurface.js';
import {terrain} from './estate.js';
import {bindings} from './library.js';
import {farmyards,roadMask,finish,wicketLeaves,house,fromHill,seeSheltered} from './grounds.js';
import {gateAngle,gateX,gateZ,hinge} from './parkGate.js';
import {wicketAngles} from './roseWall.js';
import {sapling,spacing} from './woodland.js';
import {clearCentre,valleyLimit} from './forestPlan.js';
import {buildInterior} from './palaceInterior.js';
import {courtViewer,visibleFromPalace} from './courtPlan.js';
import {palaceVisibility,palaceWindows,doorDistance} from './palaceRender.js';
import {palaceDoors} from './palaceDoors.js';
import {buildCrypt} from './gardenCrypt.js';
import {buildFamilyVault} from './familyVault.js';
import {buildFuneraryInterior,altarpiece} from './funeraryChapel.js';
import {family,funeral,crypt,vault,funeralSite} from './churchPlan.js';
import {buildFamilyChapel} from './familyChapel.js';
import {poseBuffer,poseStud,bindStud,padStud,studPoint,firstJoint} from './studMotion.js';
import {buildMillRooms,rotors,axlePose,driveBounds} from './millRooms.js';
import {buildInn} from './inn.js';
import {yardPlans} from './yardPlan.js';
import {buildYard} from './yardRooms.js';
import {buildService} from './serviceInterior.js';
import {upperHouse,northCellar} from './seeLevels.js';
import {skiffParts,skiffPose,skiffHome,boathouseHome} from './landing.js';
import {model as horseModel} from './horse.js';
import {COATS} from './coats.js';

// Pixel tags 243–254 belong to water, the distant ridges and snow.
// Keep the raised garden gravel below that range in both passes.
const gravelTag=242,shovelledTag=241,basinTag=240;

// Compact the procedural meshes once. Small contiguous runs retain their
// world bounds, so most rooms and distant ornament never reach projection.
function prepare({data},rigs=[],currents) {
  // The landscape hands off its packed buffers permanently. Shared meshes
  // still need a private copy because current IDs overwrite vertex colours.
  const {count,bytes:source}=data;
  const bytes=currents && source.length===count*20 ? source : source.slice(0,count*20);
  const xyz=new Float32Array(bytes.buffer),normals=new Int8Array(bytes.buffer);
  const runs=[],sizes=new Float32Array(count/3);
  for(let start=0;start<count;start+=192) {
    const end=Math.min(start+192,count);
    let l=Infinity,n=Infinity,b=Infinity,r=-Infinity,f=-Infinity,t=-Infinity,max=0,low=6,high=0;
    for(let i=start;i<end;i+=3) {
      const k=i*5,kind=bytes[i*20+19],pad=kind===250?1.5:kind===6?9.3:kind===8||kind===9?7:kind>=80&&kind<88?4:windMargin(kind,bytes[i*20+15]);
      if(kind===7 && currents) {
        const id=currents.push(currentMap(xyz,bytes,i))-1;
        bytes[i*20+16]=id>>8;
        bytes[i*20+17]=id&255;
      }
      let size=0;
      for(let j=k;j<k+15;j+=5) {
        const x=xyz[j],y=xyz[j+1],z=xyz[j+2],rise=gradeLift(x,z);
        low=Math.min(low,rise);high=Math.max(high,rise);
        l=Math.min(l,x-pad);r=Math.max(r,x+pad);b=Math.min(b,y-(kind===6?9.3:pad>0 && pad<1?.12:0));t=Math.max(t,y+(kind===6?9.3:kind===250?.56:0));
        n=Math.min(n,z-pad);f=Math.max(f,z+pad);
        size=Math.max(size,Math.abs(x-xyz[k]),Math.abs(y-xyz[k+1]),Math.abs(z-xyz[k+2]));
      }
      // A missing ground triangle reveals the sky (or the level plane of
      // the lake) when viewed from the high path, even below pixel size.
      sizes[i/3]=kind===1 || kind===7 || kind===253 ? Infinity : size;
      max=Math.max(max,sizes[i/3]);
    }
    runs.push({l,r,b,t,n,f,start,end,max,low,high});
  }
  if(rigs.length) padStud({runs},bytes);
  return {xyz,bytes,normals,runs,sizes,bounds:enclose(runs),rigs};
}
function enclose(runs) {
  const bounds={l:Infinity,n:Infinity,b:Infinity,r:-Infinity,f:-Infinity,t:-Infinity,low:6,high:0};
  for(const run of runs) {
    bounds.low=Math.min(bounds.low,run.low);bounds.high=Math.max(bounds.high,run.high);
    bounds.l=Math.min(bounds.l,run.l);bounds.n=Math.min(bounds.n,run.n);bounds.b=Math.min(bounds.b,run.b);
    bounds.r=Math.max(bounds.r,run.r);bounds.f=Math.max(bounds.f,run.f);bounds.t=Math.max(bounds.t,run.t);
  }
  return bounds;
}
const byte=x=>Math.max(0,Math.min(255,x))|0;
const rgb=(r,g,b)=>byte(r)|(byte(g)<<8)|(byte(b)<<16)|0xff000000;
// Match WebGL's linear sampling at texel centres. Fade each survey
// into the wider one along its margins to keep road widths continuous.
function coverage(mask,size,u,v) {
  const x=Math.floor(u),y=Math.floor(v);
  if(x<0 || y<0 || x>=size-1 || y>=size-1) return 0;
  const i=y*size+x,j=i+size;
  const a=mask[i]+(u-x)*(mask[i+1]-mask[i]);
  const b=mask[j]+(u-x)*(mask[j+1]-mask[j]);
  return (a+(v-y)*(b-a))/255;
}
// Compacted hollows lose direct light but retain some blue skylight.
function pressedSnow(colour,depth) {
  return rgb((colour&255)*(1-.40*depth),((colour>>8)&255)*(1-.33*depth),
    ((colour>>16)&255)*(1-.24*depth));
}
function smooth(t) {
  return t<=0?0:t>=1?1:t*t*(3-2*t);
}
// Mean deposition on each facet. The WebGL passes break this same
// profile into smaller patches with a world-space texture.
export function roofSnowAmount(amount,nx,ny,nz,breeze,flakes,swept,wet) {
  const slope=Math.abs(ny);
  if(!amount || slope<=.12)return 0;
  const lee=(nx*breeze[0]+nz*breeze[1])*Math.sign(ny)*breeze[2]*flakes;
  const load=amount-.42*(.81-slope)+.19*lee;
  return smooth(amount/.14)*smooth((load-.06)/.5)*smooth((slope-.12)/.52)*
    (swept?.19*(1-.67*wet):1);
}
export function bankHeight(x,z,path,depth) {
  const fold=.55*Math.sin(.51*x+.38*z)+.45*Math.cos(.89*z-.27*x);
  const bank=4*path*(1-path);
  const load=(1+.62*fold)*(1-.93*path)+bank*(.78+.42*fold);
  return Math.min(.52,depth*load)*smooth(depth/.045);
}
function pathCover(x,z,walks,drive,roads,regional,hill) {
  const near=Math.max(Math.abs(x-12),Math.abs(z));
  let alpha=0;
  if(near>96) {
    const edge=Math.max(Math.abs(x+190),Math.abs(z-172));
    if(edge<798) alpha=coverage(roads,1440,719.5+(x+190)*.9,719.5+(z-172)*.9);
    if(edge>739) {
      const f=768/valleyLimit;
      const track=coverage(regional,1536,767.5+x*f,767.5+z*f);
      alpha+=(track-alpha)*smooth((edge-739)/59);
    }
  }
  if(near<107) {
    const path=coverage(walks,2048,1023.5+(x-12)*(2048/216),1023.5+z*(2048/216));
    alpha+=(path-alpha)*smooth((107-near)/11);
  }
  // The Seehaus carriage circle lies beyond the palace sheet.
  if(x<house.x+72) {
    const u=x-house.x,v=z-house.z,edge=Math.max(Math.abs(u),Math.abs(v));
    if(edge<71) {
      const path=coverage(drive,1024,511.5+u*(1024/144),511.5+v*(1024/144));
      alpha+=(path-alpha)*smooth((71-edge)/8);
    }
  }
  if(z>=289.09 && z<314) {
    const distance=Math.abs(x);
    alpha=Math.max(alpha,smooth((lakeHalfWidth(z)+.24-distance)/.45));
  }
  if(Math.max(Math.abs(x-inset.x),Math.abs(z-inset.z))<inset.span/2-1) {
    const n=1024*inset.side,k=n/inset.span;
    alpha=Math.max(alpha,coverage(hill,1024,n/2-.5+(x-inset.x)*k,1023.5-n/2+(z-inset.z)*k));
  } else if(Math.abs(x-hillSheet.x)<hillSheet.span*.5 && Math.abs(z-hillSheet.z)<hillSheet.span*.5 &&
    (x>hillSheet.x+hillSheet.span*(inset.side-.5)+1 || z<hillSheet.z+hillSheet.span*(.5-inset.side)-1))
    alpha=Math.max(alpha,coverage(hill,1024,511.5+(x-hillSheet.x)*1024/hillSheet.span,511.5+(z-hillSheet.z)*1024/hillSheet.span));
  return alpha;
}
function turn(x,z,angle) {
  const c=Math.cos(angle),s=Math.sin(angle);
  return [c,0,-s,0,0,1,0,0,s,0,c,0,x-c*x-s*z,0,z+s*x-c*z,1];
}
function grove(i,j) {
  return localMesh(()=>{
    for(let a=0;a<12;a++) for(let b=0;b<12;b++) {
      const tree=sapling(i*12+a,j*12+b);
      if(!tree) continue;
      const {x,z,scale:s,fir,species}=tree,y=terrain(x,z);
      const oak=species==='oak',beech=species==='beech';
      if(species==='stump') {
        surface(39);
        ring(x,y-s,z,.44*s,1.39*s,.32*s,0x574533,5);
        ring(x,y+.39*s,z,.29*s,.012*s,.29*s,0xb18a56,5);
        continue;
      }
      const alder=species==='alder',birch=species==='birch';
      const h=(species==='spruce'?26:fir?25:oak?19:beech?22:alder?17:birch?16:15)*s;
      const r=(species==='spruce'?3.8:fir?4.3:oak?6.1:beech?5.3:alder?4.2:birch?3.1:3.7)*s;
      const turn=.78*x+.57*z,leaf=70+Math.floor(10*((.3187*x+.2131*z)%1+1)%10);
      treeWind(species,y,h,()=>{
        surface(39);
        ring(x,y-2*s,z,(oak?.52:birch?.21:.41)*s,h*.86+s,.07*s,beech?0x777267:birch?0xcac3af:0x604731,4);
        if(turn%3>1.7 || turn%3< -1.7) treeWind('fern',y,1,()=>{
          const X=x+1.13*Math.cos(turn),Z=z+1.13*Math.sin(turn);
          spray(X,y+.29,Z,1.31,1.22,0x637539,turn+.39,.41,3,leaf);
          spray(X,y+.28,Z,1.21,1.19,0x556933,turn+1.94,-.45,3,leaf);
        });
        for(let j=0;j<5;j++) {
          const a=turn+2.4*j,c=Math.cos(a),d=Math.sin(a);
          const u=r*(fir?.89-.16*j:.73-.09*j),v=y+h*(fir?.26+.145*j:.48+.09*j);
          const b=y+h*(fir?.25+.145*j:.29+.09*j);
          tri([x-d*.14,b,z+c*.14],[x+d*.14,b,z-c*.14],[x+c*u,v,z+d*u],0x604731);
          if(fir) spray(x,v,z,u*2.6,h*.34,0x395938,a,.31,1);
          else spray(x+c*u*.6,v,z+d*u*.6,r*1.74,h*.53,oak?0x637637:beech?0x516c34:alder?0x475f36:birch?0x87984c:0x718541,a+1.35,.32,0,leaf);
        }
      });
    }
  });
}

export function softwareRenderer(canvas,ctx,buildScene,meter) {
  const p=new Float64Array(9),rooms=new Map(),woods=new Map(),leaves=new Map();
  const ridgeContrast=new Float32Array(7);
  const hearthView=fireView(terrain,block=>({...prepare(block),hearth:true}),()=>{});
  const smoke=plumes(),foliage=leafSheet();
  // Project a fixed sidereal field in the fallback. Only visible points
  // need a cloud sample, with no extra full-screen sky pass.
  const stars=new Float32Array((4608+guideStars.length)*5),starSeed=randomStream(1895);
  for(let i=0;i<4608*5;i+=5) {
    const h=starSeed()*2-1,r=Math.sqrt(1-h*h),a=starSeed()*2*Math.PI;
    stars[i]=r*Math.cos(a);
    stars[i+1]=h;
    stars[i+2]=r*Math.sin(a);
    stars[i+3]=.19+.81*starSeed()**4;
    stars[i+4]=starSeed();
  }
  stars.set(guideStars.flat(),4608*5);
  const breeze=new Float32Array(4),windShift=new Float32Array(3);
  const treeResponse=[1,2,3,4,5,6,7,4,6,7,5,3];
  let wear,sections,materials;
  const section=new Float32Array(2),chips=new Uint8Array(256*256*4);
  aggregate(chips);
  // Reuse the spare red channel for the same repeating grain as WebGL.
  const iceSeed=randomStream(18);
  for(let i=0;i<chips.length;i+=4) chips[i]=iceSeed()*256;
  function iceGrain(x,z) {
    const u=x-.5,v=z-.5,a=Math.floor(u),b=Math.floor(v);
    const l=(a&255)*4,r=((a+1)&255)*4,t=(b&255)*1024,h=((b+1)&255)*1024;
    const first=chips[t+l]+(u-a)*(chips[t+r]-chips[t+l]);
    const next=chips[h+l]+(u-a)*(chips[h+r]-chips[h+l]);
    return (first+(v-b)*(next-first))/255;
  }
  const turfMap=softTurf(),trackSkiff=skiffTrail();
  const shadeField=footShade();
  function shingle(x,z) {
    const k=4*((Math.floor(89*x)&255)+256*(Math.floor(89*z)&255));
    return .32*(chips[k+2]-128)+.23*(chips[k+3]-128);
  }
  let image,pixels,buffer,land,walks,drive,roads,regional,hill,craft,doors,portals,entryLeaves,drawLeaf,horse,last='';
  const curtains=curtainRound();
  const lights=new Float32Array(61*3);
  const bones=poseBuffer(),moved=new Float64Array(3);
  const drawClock=schoolClock(prepare);
  const staff=household(mesh=>({...prepare(mesh),staff:true}));
  const patches=roadPatches(terrain);
  const birds=createBirds(undefined,true);
  let movingStud=false,lastStud=0;
  const chapel=funeralSite(terrain);
  // One reduced copy of the shared icon sheet (1 MiB), fetched only
  // beside the timber churches. Flat colour remains the offline fallback.
  let icons,iconRequested=false;
  function loadIcons(){
    iconRequested=true;
    const art=new Image();
    art.decoding='async';
    art.onload=()=>{
      const tile=document.createElement('canvas');
      tile.width=tile.height=512;
      const paint=tile.getContext('2d');
      if(!paint)return;
      paint.drawImage(art,0,0,512,512);
      icons=paint.getImageData(0,0,512,512);
      tile.width=tile.height=1;
      last='';
    };
    art.src=new URL('../paintings.webp',import.meta.url).href;
  }
  let panel,requested=false;
  // Only the final tile is needed for the funerary chapel. Sample it
  // after the depth test, so the altar cross and candles stay in front.
  function loadPanel() {
    requested=true;
    const art=new Image();
    art.onload=()=>{
      const tile=document.createElement('canvas');
      const {left,top,right,bottom}=altarpiece;
      const u=art.width/255,v=art.height/255;
      tile.width=Math.round((right-left)*u);
      tile.height=Math.round((bottom-top)*v);
      const paint=tile.getContext('2d');
      if(!paint) return;
      paint.drawImage(art,left*u,top*v,(right-left)*u,(bottom-top)*v,0,0,tile.width,tile.height);
      panel=paint.getImageData(0,0,tile.width,tile.height);
      last='';
    };
    art.src=new URL('../stations.webp',import.meta.url).href;
  }
  // Decode only on approaching rooms that display the artwork. Crop the existing atlas
  // once at reading resolution, keeping the large source images off the
  // software renderer’s permanent heap and out of the outdoor path.
  let plates,libraryLoaded=false,sharedArtLoaded=false;
  function libraryPrints(diningOnly=false) {
    plates??=[];
    const load=(name,regions)=>{
      const art=new Image();
      art.decoding='async';
      art.onload=()=>{
        const tile=document.createElement('canvas');
        for(const [id,x,y,w,h,scale] of regions) {
          tile.width=Math.round(w*scale);
          tile.height=Math.round(h*scale);
          const paint=tile.getContext('2d',{willReadFrequently:true});
          if(!paint) return;
          paint.imageSmoothingQuality='high';
          paint.drawImage(art,x,y,w,h,0,0,tile.width,tile.height);
          plates[id]=paint.getImageData(0,0,tile.width,tile.height);
          if(id===101) {
            // The faded dyes follow the wool finish in the WebGL view.
            const {data}=plates[id];
            for(let k=0;k<data.length;k+=4) {
              const yarn=.26*data[k]+.61*data[k+1]+.13*data[k+2];
              data[k]=.63*data[k]+.2*yarn+21;
              data[k+1]=.63*data[k+1]+.2*yarn+18;
              data[k+2]=.63*data[k+2]+.2*yarn+14;
            }
          }
        }
        tile.width=tile.height=1;
        last='';
      };
      art.src=new URL('../'+name+'.webp',import.meta.url).href;
    };
    if(!sharedArtLoaded) {
      sharedArtLoaded=true;
      load('ancestors',[185,186,187].map((id,i)=>[id,i*384+2,2,380,476,.625]));
      load('collections',[[101,3,1027,506,1018,.5],[131,1,2,2046,1019,.375],
        [104,516,1028,760,760,.625],[105,1284,1412,760,376,.625],[108,1284,1028,760,376,.5]]);
    }
    if(diningOnly) return;
    libraryLoaded=true;
    load('folios',[188,189,190,191].map((id,i)=>[id,(i%2)*512,Math.floor(i/2)*672,512,672,.75]));
    load('berghaus',[[103,0,0,2048,1024,.5]]);
    load('surveys',[[68,5,4,1014,989,.75],[102,1029,4,1014,926,.625]]);
  }
  function room(id,build) {
    if(!rooms.has(id)) {
      if(villageRooms.get(id)?.holding!==undefined){
        for(const key of rooms.keys())if(villageRooms.get(key)?.holding!==undefined)rooms.delete(key);
      }
      if(yardPlans.has(id)) {
        const old=[...rooms.keys()].filter(key=>yardPlans.has(key));
        if(old.length>=3) rooms.delete(old[0]);
      }
      const rigs=[],mesh=localMesh(()=>build(rigs));
      bindStud(mesh.data,rigs);
      rooms.set(id,prepare(mesh,rigs));
    }
    return rooms.get(id);
  }
  let drawRoses;
  let fields;
  const predict=approachPoint();
  let districts,unsorted=false;
  const range=({bounds:v})=>Math.max(0,-v.r,v.l,-v.f,v.n);
  function prepareDistrict(block) {
    const parts=Array.from(block.data.pages(),data=>prepare({data},[],currents));
    if(parts.length)land.push({parts,layer:block.layer,bounds:enclose(parts.map(part=>part.bounds)),order:block.order});
    block.data=null;
    unsorted=true;
  }
  function orderLand(){
    if(!unsorted)return;
    land.sort((a,b)=>range(a)-range(b)||a.order-b.order);
    unsorted=false;
  }
  function* outside(initial) {
    if(land) return;
    const blocks=yield* sceneSteps(buildScene);
    let index=0;
    drawRoses=rosePlantings(build=>({...prepare(localMesh(build)),rose:true}));
    land=[];
    districts=districtLoad(initial,prepareDistrict,true);
    for(const block of blocks) {
      // Keep one culling and sort key for the original spatial cell.
      // Reading its pages in order avoids coalescing the whole landscape.
      block.order=index;
      if(!districts.defer(block,1)) prepareDistrict(block);
      if(++index%32===0) yield 70+22*index/blocks.length;
    }
    // Draw the palace and garden before the distant woods. Sort only once
    // so coplanar details always have the same order as the camera turns.
    orderLand();
    yield 92;
    walks=roadMask(2048,216,12,0);
    drive=roadMask(1024,144,house.x,house.z);
    ({cover:roads,finish:materials}=roadMask(1440,1600,-190,172,'software'));
    yield 95;
    wear=softwareWear(coverage);
    sections=roadSheet();
    hill=hillMask(1024);
    yield 98;
    regional=roadMask(1536,2*valleyLimit,0,0);
    fields=landMask(1024,4800,farmyards);
    craft=[skiffHome,boathouseHome].map(home=>Object.fromEntries(
      Object.entries(skiffParts(home)).map(([key,mesh])=>[key,prepare(mesh)])));
  }
  const currents=[];
  const drift=mountainDrift(),drawCrops=softwareCrops(terrain);
  const drawPonds=pondPass(prepare);
  let lastMill=-Infinity,lastWater=-Infinity,visibleWater=false;
  const standard=houseStandard(mesh=>prepare(mesh));
  const feasts=feastScenes(prepare);
  function needsOutside({inPalace,service,parish,y},threshold) {
    const enclosed=inPalace||service||parish===family||parish===crypt||parish===funeral||parish===vault;
    return !enclosed || threshold || (inPalace && y>=palaceFloor-.1);
  }
  const render=(camera,seconds,still,minutes,running,weather)=>{
    const {width:w,height:h}=canvas;
    const {x,y,z,yaw,pitch,inPalace,service,parish,mounted,coat}=camera;
    const nahujNearby=nearNahujChurch(x,z);
    if(nahujNearby && !iconRequested && typeof Image!=='undefined')loadIcons();
    if(parish===funeral && !requested) loadPanel();
    if(inPalace && !sharedArtLoaded && x>38 && x<49 && z> -13 && z<1) libraryPrints(true);
    if(inPalace && !libraryLoaded && x< -17 && x> -66 && z> -14 && z<1) libraryPrints();
    const threshold=doorwayView(camera);
    const shift=threshold?.service?threshold.y-threshold.insideY:0;
    const worldY=y+(service?shift:0),eyeLift=gradeLift(x,z),waterEye=worldY+eyeLift;
    const enclosed=inPalace||service||parish===family||parish===crypt||parish===funeral||parish===vault;
    const fireworks=enclosed && !inPalace?null:fireworkFrame(camera.fireworks,still,12);
    const agl=surveyHeight(camera);
    const patchVersion=patches.update(camera,weather);
    const key=[agl,patchVersion,pondRevision(),camera.snowMarks?.revision,camera.gardenWear?.revision,w,h,x,y,z,yaw,pitch,camera.fov,coat,mounted,camera.stride,inPalace,service,parish?.label,
      camera.boat?.stroke,weather.day,Math.floor(minutes*10),weather.temp,weather.ice,weather.glaze,weather.cold,weather.cycle[3],weather.rime,weather.windSpeed,weather.windFrom,weather.fog,weather.sky,weather.fx,camera.lightning?.power,still,fireworks].join();
    const now=performance.now();
    if(meter.enabled) meter.poll(now,false);
    const nearMill=service==='mill'||(!enclosed&&Math.abs(x+495.27)<55&&Math.abs(z-130.43)<55);
    const millDue=nearMill && !still && seconds-lastMill>=1/12;
    const waterDue=visibleWater && !still && seconds-lastWater>=1/10;
    if(!image || image.width!==w || image.height!==h) {
      image=ctx.createImageData(w,h);
      pixels=new Uint32Array(image.data.buffer);
      buffer=raster(w,h,pixels);
    }
    const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
    const forward=[sy*cp,sp,-cy*cp],right=[cy,0,sy],up=cross(right,forward);
    const focal=.5*Math.min(h,Math.sqrt(w*h))/Math.tan((camera.fov??57)*Math.PI/360);
    const halfX=w/(2*focal),halfY=h/(2*focal);
    const side=Math.min(w,h);
    // Keep local room levels for material and aperture tests. The frustum
    // and depth buffer use the raised surface, including through doorways.
    function raisedView(level) {
      const test=viewTest([x,level+eyeLift,z],forward,right,up,2*focal/(camera.scope?side:w),2*focal/(camera.scope?side:h));
      const box={};
      return a=>{
        box.l=a.l;box.r=a.r;box.n=a.n;box.f=a.f;
        box.b=a.b+(a.low??0);box.t=a.t+(a.high??6);
        return test(box);
      };
    }
    const seen=raisedView(worldY);
    const approach=!courtViewer(camera) && !agl && !enclosed && !camera.inSee && !parish && (doorDistance(camera)<(still?10:6) || (Math.abs(x)>60 && Math.abs(x)<96 && z> -21 && z<10));
    const visible=inPalace || approach?palaceVisibility(camera,seen):seen;
    const throughWindow=inPalace?palaceWindows(camera,seen):threshold?seen:null;
    const staffDue=staff.update(camera,seconds,minutes,weather,still,enclosed?throughWindow:seen);
    const birdDue=birds.update(camera,seconds,minutes,weather,still,enclosed?throughWindow:seen,now);
    const windDue=!still && !parish && !camera.inSee && (!enclosed || throughWindow) && seconds-lastWater>=1/12;
    if(districts?.count) {
      if(!districts.advance(camera,w/h,predict(camera,now)))return false;
      orderLand();
    }
    if(last===key && !hearthView.due(still,seconds-lastWater) && !staffDue && !windDue && !waterDue && !birdDue && !millDue && !meter.needsFrame && !(movingStud && !still && seconds-lastStud>=1/12)) return true;
    windFrame(weather,seconds,enclosed && !throughWindow,breeze);
    const travel=drift(seconds,breeze),[snowLine,cloudBase,scud,pool]=mountainWeather(weather);
    movingStud=false;
    visibleWater=false;
    lastWater=seconds;
    if(!land && needsOutside(camera,threshold)) finishSteps(outside(camera));
    if(!enclosed || throughWindow) shadeField.update(x,z);
    const ribbons=new Float32Array(72);
    const ribbonCount=lakeRibbons(fireworks,still,x,z,ribbons);
    const flash=fireworkFlash(fireworks,still);
    const gardens=gardenMask(weather,minutes/60);
    const sky=daylight(minutes,weather.day,weather),drying=laundryOut(weather,minutes/60);
    const blossom=smooth((weather.day-110)/11)*smooth((138-weather.day)/11);
    const fruit=smooth((weather.day-186)/26)*smooth((282-weather.day)/23);
    const ripeness=smooth((weather.day-203)/44);
    const {sun,ambient,beam,dusk}=sky;
    const party=islandFeast(weather.day,Number.isFinite(camera.fireworks));
    const curtainMask=curtains(sky,weather);
    if(dusk) windowLights(sky,lights,Number.isFinite(camera.fireworks),weather.day);
    const {sky:[cloud,rain,flakes,haze],wet,roof,storm,mist}=weather,snow=weather.cycle[3];
    const pulse=camera.lightning?.power??0;
    function cloudAt(dx,dy,dz) {
      const scale=2.6/(dy+.08);
      const texture=skyTexture(dx*scale-.0028*travel[0],dz*scale-.0028*travel[1]);
      return smooth((texture+.49*cloud-.16)*3.6)*smooth(dy/.16);
    }
    const [mx,my,mz]=sky.moon;
    const lunar=moonlight(sky,weather,my>0?cloudAt(mx,my,mz):1);
    if(sky.solar[1]<-.035) for(let i=0;i<3;i++) beam[i]*=lunar.direct;
    for(let i=0;i<3;i++) {
      ambient[i]=ambient[i]*(1-cloud*(.19-.04*i)-storm*(.31-.04*i))+pulse*(.53+.09*i);
      beam[i]*=1-.87*storm;
    }
    const depthMetres=weather.snowDepth??0,deep=smooth((depthMetres-.008)/.202);
    const glaze=weather.glaze??0;
    const iceStrength=smooth(glaze/.21)*(1-.94*snow);
    function iceFinish(face,wx,wz,inv) {
      const field=.54*iceGrain(wx*.61,wz*.61)+.31*iceGrain(wx*1.74,wz*1.74)+.15*iceGrain(wx*8.3,wz*8.3);
      const edge=field-(.77-.32*glaze);
      if(edge<=-.04) return face;
      const sheet=iceStrength*smooth((edge+.04)/.075)*(1-smooth((1/inv-19)/15));
      const rim=1-smooth(Math.abs(edge)/.054);
      const tint=sheet*(.72+.27*rim),k=1-.46*sheet;
      return rgb((face&255)*k+122*ambient[0]*tint,((face>>8)&255)*k+163*ambient[1]*tint,
        ((face>>16)&255)*k+212*ambient[2]*tint);
    }
    const freeze=basinFreeze(weather);
    const snowTint=snow>0?rgb(208*ambient[0],214*ambient[1],222*ambient[2]):0;
    const bedWear=camera.gardenWear?.active?camera.gardenWear:null;
    const marks=snowTint && camera.snowMarks?.active?camera.snowMarks:null;
    const roadSnow=marks ? .5*smooth((snow-.28)/.68)*(1-.45*wet) : 0;
    const high=smooth(((agl||y)-50)/59),horizon=softwareHorizon(y,agl,high);
    // Match the hilltop WebGL haze in the eyepiece, including wet days.
    const hazeRange=Math.min(152/(weather.fog||.001),camera.scope?4490/(1+haze*3):(740+high*2540)/(1+haze*2.2+.35*cloud*cloud));
    // Carry clear-air relief below lake level on the road to Drohobycz.
    // Reuse the existing visibility budget and keep wet weather opaque.
    const clarity=1-smooth((haze+rain+flakes+6*(weather.fog||0)+.44*cloud-.04)/.61);
    const hazeScale=1/(hazeRange*(1+.74*clarity*(1-high)));
    // Use a common colour at the skyline and at the visibility limit.
    // The ambient light already incorporates storm darkening and flashes.
    const deck=smooth((cloud-.49)/.47),wetAir=rain+flakes;
    const fogBank=weather.fog||0;
    const frontStrength=smooth((haze+wetAir+.21*deck+fogBank-.08)/.50);
    function airChannel(clear,grey,shower,white,fog,index) {
      let tone=clear+(grey-clear)*deck;
      tone+=(shower-tone)*rain;
      tone+=(white-tone)*flakes;
      tone+=(fog-tone)*fogBank;
      return (clear+(tone-clear)*frontStrength)*ambient[index];
    }
    const hazeR=airChannel(198,194,178,247,221,0);
    const hazeG=airChannel(211,202,187,249,224,1);
    const hazeB=airChannel(217,209,194,252,227,2);
    const clip=camera.scope?2.4:.12;
    buffer.begin(focal,clip);
    const transforms=[];
    if(nearMill) {
      lastMill=seconds;
      transforms[6]=axlePose(seconds);
    }
    // turn uses the opposite XZ convention to the GLSL gate matrix.
    const opening=gateAngle(x,z,still);
    for(const side of [-1,1]) transforms[side<0?8:9]=turn(gateX,gateZ+side*hinge,-side*opening);
    const angles=wicketAngles(x,z,still);
    wicketLeaves.forEach((g,i)=>transforms[i+80]=turn(g.x,g.z,g.swing*angles[g.index]));
    let projectY=worldY;
    function project(k,a,b,c,rise=gradeLift(a,c)) {
      a-=x;b+=rise-eyeLift-projectY;c-=z;
      const d=sy*a-cy*c;
      p[k]=cy*a+sy*c;p[k+1]=cp*b-sp*d;p[k+2]=sp*b+cp*d;
    }
    // Project a conservative box around a run. Only skip a run when every
    // pixel it could cover already has a closer surface in this frame.
    const depth=buffer.depth,midX=(w-1)*.5,midY=(h-1)*.5;
    const ay=Math.abs(sy),by=Math.abs(cy),ap=Math.abs(sp);
    function hidden(run) {
      const low=run.low??0,high=run.high??6;
      const a=(run.r+run.l)*.5-x,b=(run.t+run.b+low+high)*.5-projectY-eyeLift,c=(run.f+run.n)*.5-z;
      const u=(run.r-run.l)*.5,v=(run.t-run.b+high-low)*.5,q=(run.f-run.n)*.5;
      const d=sy*a-cy*c,radius=ay*u+by*q;
      const center=sp*b+cp*d,dz=ap*v+cp*radius;
      const near=center-dz-.001;
      if(near<=clip) return false;
      const far=center+dz+.001;
      const dx=by*u+ay*q,dy=cp*v+ap*radius;
      const px=cy*a+sy*c,py=sp*d-cp*b;
      const left=Math.max(0,Math.floor(midX+focal*(px-dx)/(px<dx?near:far)));
      const right=Math.min(w-1,Math.ceil(midX+focal*(px+dx)/(px> -dx?near:far)));
      const top=Math.max(0,Math.floor(midY+focal*(py-dy)/(py<dy?near:far)));
      const bottom=Math.min(h-1,Math.ceil(midY+focal*(py+dy)/(py> -dy?near:far)));
      // Bound the cost of the depth query. Large spans go straight to
      // the rasteriser, as do transformed doors and skiffs.
      if((right-left+1)*(bottom-top+1)>4096) return false;
      const inv=1/near;
      for(let row=top;row<=bottom;row++) {
        for(let i=row*w+left,end=row*w+right;i<=end;i++) if(depth[i]<=inv) return false;
      }
      return true;
    }
    const roomSeen=shift?raisedView(worldY-shift):seen;
    const exteriorSeen=seen;
    function drawLand(cutCellar,throughGlass) {
      const colours=standard(throughWindow||seen,weather,minutes,seconds,still);
      if(colours) draw(colours,null,false,throughGlass);
      for(const cell of land) if((!inPalace || visibleFromPalace(cell,camera)) && seen(cell.bounds))
        for(const mesh of cell.parts) draw(mesh,null,cutCellar,throughGlass);
    }
    function draw(mesh,matrix,cutCellar=false,throughGlass=false,roomView=false) {
      const seen=projectY===worldY?exteriorSeen:roomSeen;
      if(!matrix && (!mesh.runs.length || !seen(mesh.bounds))) return;
      const inside=roomView || (enclosed && !throughGlass);
      const test=throughGlass?throughWindow:visible;
      const {xyz,bytes,normals,runs,sizes}=mesh;
      if(mesh.rigs.length) {
        movingStud=poseStud(mesh.rigs,seconds,still,seen,bones);
        lastStud=seconds;
      }
      let total=0;
      for(const run of runs) {
        if(!matrix && !seen(run)) continue;
        const distance=matrix?0:Math.max(0,x-run.r,run.l-x,projectY+eyeLift-run.t-run.high,run.b+run.low-projectY-eyeLift,z-run.f,run.n-z);
        const limit=distance*(distance>100?1.4-.66*high:.64)/focal;
        if(run.max<limit || distance>horizon) continue;
        if(!matrix && (hidden(run) || ((roomView || inPalace) && !test(run)))) continue;
        for(let i=run.start;i<run.end;i+=3) {
          if(sizes[i/3]<limit && bytes[i*20+15]!==122) continue;
          const a=i*20,cloth=bytes[a+19]===244;
          if(cloth && curtainState(curtainMask,bytes[a+18])!==bytes[a+16]) continue;
          const kind=cloth?(roomView?158:15):bytes[a+19];
          const fitted=weather.day>=288 || weather.day<105;
          if((kind===245 && !fitted) || (inside && kind===246 && fitted)) continue;
          if(throughGlass && inPalace) {
            const k=i*5, h=xyz[k+1];
            // The E2 exterior pane gives way to a clear view from the rooms.
            if(kind===15 && bytes[a+15]===3 && Math.abs(xyz[k])>=62 && Math.abs(xyz[k])<pavilionEnd+.1 &&
               xyz[k+2]>-24.2 && xyz[k+2]<-11-pavilionWest+.1 && h>palaceFloor+.65 && h<palaceFloor+10.2)continue;
            if(Math.abs(xyz[k])<67.1 && xyz[k+2]>-78 && xyz[k+2]<3.6 &&
              ((kind===15 && bytes[a+15]!==121 && h>palaceFloor+.65 && h<palaceFloor+10.2) || (y>palaceFloor+11.12 && h>palaceFloor+11.04))) continue;
          }
          if(!inside && ((kind===247 && (weather.day<134 || weather.day>275)) ||
            (kind===121 && !drying) ||
            (kind>=118 && kind<=120 && !harvestVisible(kind,weather.day)) ||
            (kind===246 && (weather.day<82 || weather.day>127)) ||
            (kind===249 && (weather.day<134 || weather.day>155)) ||
            (kind===103 && (weather.day<56 || weather.day>294)) ||
            (kind===104 && (weather.day<153 || weather.day>252)) ||
            (kind===105 && (weather.day<126 || weather.day>220)) ||
            (kind===90 && (weather.day<123 || weather.day>285)) ||
            (kind>=70&&kind<80&&weather.cycle[0]<(kind-69.5)*.1) ||
            ((kind===33 || kind===92) && !flowerVisible(kind,normals[a+15],weather.day)) ||
            ((kind===93 || kind===102) && (weather.day<135||weather.day>278)) ||
            ((kind===107 || kind===101) && weather.day>=135 && weather.day<=278) ||
            (kind===21 && (weather.temp<=0||(freeze>.01 && Math.abs(xyz[i*5])<38 && xyz[i*5+2]>48 && xyz[i*5+2]<174)||weather.day<106||weather.day>304)) || kind===22)) continue;
          if(cutCellar && run.b<house.floor-.02 && xyz[i*5+1]<house.floor-.02) {
            const [u,v]=fromHill(xyz[i*5],xyz[i*5+2]);
            if(u< -5.25 && u> -25.5 && v<-.2 && v> -10.4) continue;
          }
          const m=matrix||(!inside && transforms[kind]);
          let age=0,launch=0;
          if(kind===250) {
            if(!nearMill) continue;
            age=((seconds*strokes+bytes[a+16]/256)%1)/strokes;
            launch=1.05+1.92*bytes[a+17]/255;
            if(age>launch/4.905) continue;
          }
          const tag=normals[a+15];
          const winterWalk=(snow>0 || glaze>.005) && !inside && (
            (tag===gardenWalk && (kind===5 || kind===14 || kind===16 || kind===67)) ||
            (kind===16 && Math.abs(xyz[i*5])<=6.46 && xyz[i*5+2]>=13.97 && xyz[i*5+2]<19.32) ||
            (kind===5 && xyz[i*5+2]>=12.5 && xyz[i*5+2]<20.5 && Math.abs(xyz[i*5])<=49));
          const islandLamp=kind===0 && tag>=122 && tag<=124 && xyz[i*5+2]>393 && xyz[i*5+2]<495;
          if(islandLamp && tag!==122 && !party) continue;
          if(!inside && tag<=-64 && tag>=-94 && (kind<=36 || kind===61) &&
              !(gardens & (1<<(-64-tag)))) continue;
          if(!inside && kind===0 && tag<0 && tag>=-31 && !(marketMask & (1<<(-1-tag)))) continue;
          let sprayX=0,sprayY=0,sprayZ=0;
          if(!inside && kind===21 && tag>0) {
            if(distance>38) continue;
            const h=1.02+(tag%11)*.102;
            const age=(seconds*4.905/h+tag/127)%1*h/4.905;
            sprayX=age*(.68*Math.cos(tag*2.4)+2.6*age*breeze[0]*breeze[2]);
            sprayY=age*(h-4.905*age);
            sprayZ=age*(.68*Math.sin(tag*2.4)+2.6*age*breeze[1]*breeze[2]);
          }
          const mask=kind>=69 && kind<80 || kind===93 || kind===107;
          const tile=tag<0 && mask?leafTile(tag):-1;
          const tree=tag<=-6 && (kind===39 || kind===249 || mask);
          const herb=tag>0 && (kind===3 || (kind>=70&&kind<80) || kind===92 || kind===93);
          const sway=!inside && breeze[2]>0 && ((tree && distance<128)||(herb && distance<46));
          const profile=sway?(tree?treeResponse[Math.floor((-6-tag)/10)]:8+Math.floor((tag-1)/31)):0;
          const plant=bedWear&&!inside&&(kind===34||kind===92||kind===3);
          let flattened=0;
          for(let j=0,k=i*5;j<9;j+=3,k+=5) {
            const u=xyz[k],v=xyz[k+1],q=xyz[k+2];
            if(plant&&Math.abs(u)<82&&q>20&&q<178){
              const rise=gradeLift(u,q),h=v+rise-(q<100?26.3:q<140?21.5:15.5);
              const press=bedWear.sample(u,q)*(1-smooth((h-.97)/.33));
              flattened+=press/3;
              project(j,u,v-Math.max(0,h-.15)*press*(kind===34?.72:.92),q,rise);
            } else if(kind===1 && depthMetres>0 && !inside) {
              const outside=Math.max(Math.abs(u)-85,Math.abs(q-96)-85);
              const rise=bankHeight(u,q,pathCover(u,q,walks,drive,roads,regional,hill),depthMetres);
              project(j,u,v+rise*(.06+.94*smooth(outside/5)),q);
            } else if(islandLamp && tag===122 && distance>115) {
              const lift=2.7*dusk*smooth((distance-115)/340);
              project(j,u+(u-Math.sign(u)*1.53)*lift,v+(v-1.75)*lift,q+(q-489.47)*lift);
            } else if(profile) {
              const value=normals[k*4+15];
              const bend=tree?((-6-value)%10)/9:((value-1)%31)/30;
              windOffset(windShift,u,v,q,x,z,profile,bend,breeze);
              project(j,u+windShift[0],v+windShift[1],q+windShift[2]);
            } else if(sprayY) project(j,u+sprayX,v+sprayY,q+sprayZ);
            else if(kind===250) {
              project(j,u-age*(.56+1.41*bytes[a+17]/255),v+age*(launch-4.905*age),q+age*1.18*(bytes[a+18]/255-.5));
            } else if(movingStud && mesh.rigs.length && kind>=firstJoint) {
              studPoint(bones,kind,bytes[k*4+15]/127,u,v,q,moved);
              project(j,moved[0],moved[1],moved[2]);
            } else if(m) project(j,m[0]*u+m[4]*v+m[8]*q+m[12],m[1]*u+m[5]*v+m[9]*q+m[13],m[2]*u+m[6]*v+m[10]*q+m[14]);
            else if(run.low===run.high) project(j,u,v,q,run.low);
            else project(j,u,v,q);
          }
          if(p[2]<clip && p[5]<clip && p[8]<clip) continue;
          const far=Math.max(p[2],p[5],p[8]);
          if(Math.min(p[0],p[3],p[6])>far*halfX || Math.max(p[0],p[3],p[6])< -far*halfX ||
            Math.min(p[1],p[4],p[7])>far*halfY || Math.max(p[1],p[4],p[7])< -far*halfY) continue;
          let nx=normals[a+12]/127,ny=normals[a+13]/127,nz=normals[a+14]/127;
          if(mesh.staff) {
            const a=nx,b=ny,c=nz;
            nx=a*matrix[0]+b*matrix[4]+c*matrix[8];
            ny=a*matrix[1]+b*matrix[5]+c*matrix[9];
            nz=a*matrix[2]+b*matrix[6]+c*matrix[10];
          } else if(mesh.rose) {
            const localX=nx;
            nx=localX*matrix[0]+nz*matrix[8];
            nz=localX*matrix[2]+nz*matrix[10];
          }
          const light=Math.abs(nx*sun[0]+ny*sun[1]+nz*sun[2])*(1-.7*cloud);
          const shade=.56+.17*Math.abs(ny);
          const fog=Math.min(.99,Math.max(0,(p[2]+p[5]+p[8])/3-60)*hazeScale);
          let r=bytes[a+16],g=bytes[a+17],b=bytes[a+18];
          if(cloth) {
            const blind=r===1,value=g*(roomView?1:255/360);
            r=value*(blind?.79:1);g=value*(blind?.90:.927);b=value*(blind?.72:.78);
          }
          if(kind===5 && tag===119) b=g-38;
          // Regional fields encode furrow direction in blue, not a pigment.
          if(kind===38 && xyz[i*5+2]<-3400 && b>153) b=.55*g;
          if(kind===250) {r=183;g=214;b=207;}
          if(kind===253 && weather.ice) {
            const ice=weather.ice;
            r+=(182-r)*ice;g+=(199-g)*ice;b+=(207-b)*ice;
          }
          if(kind===7) {r=70;g=112;b=116;}
          // In the WebGL mesh some colours encode atlas coordinates or a binding index.
          if(roomView && kind===67) {
            const col=bindings[b&15]??0x744331;
            // Alternate the light on adjacent numbered spines in matching sets.
            const wear=(Math.min(r,255-r)&1)?.83:1;
            r=(col>>16)*wear;g=((col>>8)&255)*wear;b=(col&255)*wear;
          } else if(roomView && ((kind>=185 && kind<=191) || kind===68 || kind===131 || kind>=101 && kind<=108 && kind!==107)) {
            r=213;g=191;b=151;
          } else if(roomView && kind===66) {r=238;g=242;b=244;}
          else if(!roomView && !service && (kind===60 || kind>=63 && kind<=65)) {
            r=161;g=122;b=78;
          }
          if(!inside && (kind===3||kind>=70&&kind<80)) {
            r+=weather.cycle[2]*76;g-=weather.cycle[2]*29;
          }
          if(inside) {
            const fill=.65+.16*Math.abs(ny)+.06*nx;
            let lamp=.11*(1-dusk)+dusk*(service?.28*lights[56*3]/.48:.17);
            // Keep the shaded eastern presses distinct from the bright
            // west windows. Use one envelope per face on the CPU path.
            let wash=1;
            if(roomView && inPalace && kind!==66) {
              const k=i*5,s=m?m[12]:xyz[k],h=(m?m[13]:xyz[k+1])-palaceFloor-5.38;
              const depth=-(m?m[14]:xyz[k+2]);
              if(dusk) {
                const power=householdLamp(s,-depth,h>=-.001,lights);
                wash+=1.24*dusk*(1-power);
                lamp=.11*(1-dusk)+dusk*((kind===100?.91:.29)*power+.11*lights[0]);
                if(flash && h>=-5.38 && h<5.81 && depth<12) lamp+=flash.r*.19*smooth(1-depth/12);
                if(h>=-.001 && s>=-48 && s< -20.765 && depth<11.535) {
                  const d2=(s+34.52)**2+(depth-5.75)**2+(h-1.315)**2;
                  lamp+=dusk*power*.92/(1+2.94*d2);
                }
              }
              if(h>=-.001 && s>=(h>5.81?-48.035:-47.965) && s<=-20.765 && depth>6.9 && depth<=11.535) {
                const east=smooth((depth-6.9)/4.35);
                wash-=east*(.19+.12*(1-smooth((h-5.6)/.5)));
                lamp*=1-east*(.17+.15*dusk);
              }
            }
            r*=fill*wash*ambient[0]+lamp;g*=fill*wash*ambient[1]+.74*lamp;b*=fill*wash*ambient[2]+.45*lamp;
          } else {
            // A per-face wash keeps the software path independent of the fragment shader.
            if((kind===16 || kind===51) && Math.abs(xyz[i*5]-CASTLE.x)<32 && Math.abs(xyz[i*5+2]-CASTLE.z)<30) {
              const h=xyz[i*5+1]-CASTLE.y;
              const foot=1-smooth((h+.28)/1.83);
              const dark=1-.14*foot-.045*wet;
              r*=dark;g*=dark+.024*foot;b*=dark-.067*foot;
            }
            if(kind===248) {
              const damp=1-.26*smooth((.15-xyz[i*5+1])/.16)-.11*wet;
              r*=damp;g*=damp;b*=damp;
            }
            if((roof || wet) && (kind===4 || kind===11 || kind===29 || kind===42 || kind===53 || kind===54 || kind===68 || kind===238 || kind===239)) {
              const load=roofSnowAmount(roof,nx,ny,nz,breeze,flakes,kind===239,wet);
              const soak=1-.21*wet*(1-load)*Math.abs(ny);
              r*=soak;g*=soak;b*=soak;
              r+=(222-r)*load;g+=(231-g)*load;b+=(237-b)*load;
            } else if(wet && (kind===5 || kind===12 || kind===13 || kind===14 || kind===16 || kind===26 ||
                kind===27 || kind===28 || kind===30 || kind===35 || kind===37 || kind===44 || kind===50 ||
                kind===51 || kind===55 || kind===67)) {
              const soak=1-wet*(.14+.11*Math.abs(ny));
              r*=soak;g*=soak;b*=soak;
            }
            if(snow>0 && tag===gardenCap && (kind===34 || kind===36 || kind===16 || kind===67 || kind===5)){
              // Winding reverses across mirrored knots. Leave vertical
              // faces dark even where a box crown has a full cap.
              const retention=kind===34?.13:kind===36?.07:.025;
              const load=smooth((Math.abs(ny)-.39)/.55)*smooth(snow/.085)*smooth((snow+.93*retention-.21)/.45);
              r+=(218-r)*load;g+=(225-g)*load;b+=(233-b)*load;
            } else if(snow>0 && !winterWalk && (kind===3 || kind===34 || kind===69 || kind===5 || kind===14 || kind===35)) {
              const greens=kind===3 || kind===34 || kind===69;
              const load=greens?.84*smooth((ny-.14)/.72)*smooth(snow/.74):
                .5*smooth((snow-.28)/.68)*(1-.45*wet)*smooth((Math.abs(ny)-.65)/.3);
              r+=(218-r)*load;g+=(225-g)*load;b+=(233-b)*load;
            }
            if(flash) {
              const k=i*5,px=xyz[k],py=xyz[k+1],pz=xyz[k+2];
              const side=nx*(x-px)+ny*(y-py)+nz*(z-pz)<0?-1:1;
              const f=flashStrength(flash,px,py,pz,nx*side,ny*side,nz*side);
              r*=shade*ambient[0]+light*beam[0]+f*flash.r;
              g*=shade*ambient[1]+light*beam[1]+f*flash.g;
              b*=(shade+.09)*ambient[2]+light*beam[2]+f*flash.b;
            } else {
              r*=shade*ambient[0]+light*beam[0];
              g*=shade*ambient[1]+light*beam[1];
              b*=(shade+.09)*ambient[2]+light*beam[2];
            }
            if(dusk && islandLamp && tag!==123) {
              r+=360*dusk;g+=220*dusk;b+=82*dusk;
            } else if(dusk && xyz[i*5+2]>486 && xyz[i*5+2]<496 && Math.abs(xyz[i*5])<5) {
              const h=xyz[i*5+1],dx=Math.abs(xyz[i*5])-1.53,dz=xyz[i*5+2]-489.47;
              const glow=dusk*(127*Math.max(0,1-h/4.3)/(1+dx*dx+dz*dz)+
                (party?99*Math.exp(-.109*Math.abs(h-2)):0));
              r+=glow;g+=glow*.61;b+=glow*.25;
            }
            if(dusk && (kind===15 || ((kind===0||kind===2||kind===245) && tag>0))) {
              const id=bytes[a+15];
              if(id===121) {r+=255*dusk;g+=178*dusk;b+=83*dusk;}
              else if(kind===15 && lights[0] && palacePane(xyz[i*5],xyz[i*5+2])) {
                const scale=id>60?79:255;
                r+=lights[0]*scale;g+=lights[1]*scale;b+=lights[2]*scale;
              } else if(id>0 && id<=120) {
                const i=3*(id>60?id-60:id), scale=id>60?79:255;
                r+=lights[i]*scale;g+=lights[i+1]*scale;b+=lights[i+2]*scale;
              }
            }
          }
          // A broad reflection per face keeps the software view free of
          // diagonal seams between the triangles of a single board.
          if(far<22) {
            const wood=roomView && (kind===61 || kind===132 || kind===133);
            const wax=roomView && kind===65,metal=kind===18 || (roomView && kind===69);
            const stone=!inside && wet && (kind===16 || kind===13 || kind===51 || kind===27);
            const paint=!inside && kind===52 && (bytes[a+17]>=bytes[a+16] || bytes[a+17]>173);
            if(wood || wax || metal || stone || paint) {
              const nv=nx*forward[0]+ny*forward[1]+nz*forward[2];
              const sky=smooth(.35+.63*(forward[1]-2*nv*ny));
              const rim=(1-Math.min(1,Math.abs(nv)))**2;
              const power=metal?39:wood?19:wax?14:paint?9:27*wet;
              const shine=power*(.48*sky+.52*rim)*smooth((22-far)/13);
              r+=shine*ambient[0];g+=shine*ambient[1]*(metal?.76:1);b+=shine*ambient[2]*(metal?.38:1);
            }
          }
          if(roomView && feast.treeLit) {
            const k=i*5,dx=xyz[k]-1.84,dy=(xyz[k+1]-palaceFloor-7.48)*1.5,dz=xyz[k+2]+2.12;
            const glow=Math.max(0,1-(dx*dx+dy*dy+dz*dz)/16);
            r+=bytes[a+16]*glow*.68;g+=bytes[a+17]*glow*.38;b+=bytes[a+18]*glow*.13;
          }
          if(flattened){r*=1-.18*flattened;g*=1-.34*flattened;b*=1-.46*flattened;}
          let colour=rgb(r+(hazeR-r)*fog,g+(hazeG-g)*fog,b+(hazeB-b)*fog);
          if(kind===254) colour=rgb(255,201,75);
          if(parish===funeral && kind===64 && panel) colour=0;
          if(!inside && kind===38 && snowTint) {
            colour=rgb((colour&255)*(1-snow)+(snowTint&255)*snow,
              ((colour>>8)&255)*(1-snow)+((snowTint>>8)&255)*snow,
              ((colour>>16)&255)*(1-snow)+((snowTint>>16)&255)*snow);
          }
          if(mesh.hearth && kind===62) colour=rgb(255,Math.min(237,75+bytes[a+17]),35+bytes[a+18]);
          if(!inside && kind===1) colour&=0x00ffffff; // road mask after the depth test
          // Fields and gravel also occur as raised meshes. Keep their
          // finish through the depth test, avoiding a second raster pass.
          if(marks && !inside && (kind===38 || (roadSnow && (kind===5 || kind===14 || kind===35))) &&
              Math.abs(ny)>.75 && Math.min(p[2],p[5],p[8])<20)
            colour=(colour&0xffffff)|(kind===38?0xfb000000:0xfd000000);
          if(glaze>.005 && !inside && (kind===5 || kind===14 || kind===35) &&
             Math.abs(ny)>.78 && Math.min(p[2],p[5],p[8])<34)
            colour=(colour&0xffffff)|0xfd000000;
          if(winterWalk && !snow && Math.abs(ny)>.78) colour=(colour&0xffffff)|0xfd000000;
          // Keep the raised beds as finely grained as the park gravel.
          // The snow imprint code takes precedence on a covered walk.
          if(!inside && kind===5 && !roadSnow && Math.abs(ny)>.75 &&
             xyz[i*5+2]>=102 && xyz[i*5+2]<313 && Math.abs(xyz[i*5])<=50 &&
             Math.min(p[2],p[5],p[8])<16) colour=(colour&0xffffff)|(gravelTag<<24);
          // Preserve the survey sill height for splash staining, reserving
          // zero for roads and the high alpha codes for water and ridges.
          if(!inside && kind===50 && tag>=0 && Math.min(p[2],p[5],p[8])<32)
            colour=(colour&0xffffff)|((1+tag)<<24);
          if(winterWalk && snow>0 && Math.abs(ny)>.75)
            colour=(colour&0xffffff)|(shovelledTag<<24);
          if(!inside && kind===20 && tag===gardenWalk &&
             (freeze>.01 || weather.temp<=0 || weather.day<106 || weather.day>304))
            colour=(colour&0xffffff)|(basinTag<<24);
          else if(!inside && kind===20 && Math.min(p[2],p[5],p[8])<32)
            colour=weather.temp<=0||weather.day<106||weather.day>304 ? rgb(116*ambient[0],124*ambient[1],122*ambient[2]) : 0xfc000000;
          if(kind===253 && Math.min(p[2],p[5],p[8])<110)
            colour=(colour&0xffffff)|0xf3000000;
          // Keep short-range water coordinates through the depth test.
          if(kind===7 && !inside && Math.min(p[2],p[5],p[8])<110)
            colour=0xfe000000 | (bytes[a+16]<<8) | bytes[a+17];
          if(kind===60 && nahujNearby && icons){
            buffer.print(p,bytes,a,icons,.95-.28*dusk);
          } else if(roomView && plates?.[kind]) {
            const illumination=(.83+.12*Math.abs(ny))*(1-.34*dusk);
            buffer.print(p,bytes,a,plates[kind],illumination);
          } else if(!inside && tile>=0 && tile<=4) {
            const plate=(bytes[a+16]&3)+4*(bytes[a+17]&3);
            let channel=0,mark=0;
            if(tile===4 && (blossom||fruit)) {
              const weight=blossom||fruit,pear=plate===12;
              const red=blossom?247:114+72*ripeness;
              const green=blossom?(pear?236:207):135+(pear?18:-83)*ripeness;
              const blue=blossom?197:34;
              channel=blossom?1:2;
              const w=weight*(1-fog);
              mark=rgb((colour&255)*(1-w)+red*w,(colour>>8&255)*(1-w)+green*w,
                (colour>>16&255)*(1-w)+blue*w);
            }
            buffer.spray(p,colour,foliage,plate,bytes[a+18],bytes[a+38],bytes[a+58],channel,mark);
          } else buffer.draw(p,colour);
          total++;
        }
      }
      if(meter.enabled && total) meter.count(3*total);
    }
    const feast=feasts.update(weather.day,minutes,false);
    drawLeaf=draw;
    if(!inPalace && parish!==vault && parish!==crypt){
      entryLeaves??=estateDoors(leaf=>leaves.set(leaf,prepare(leaf)),(leaf,m)=>drawLeaf(leaves.get(leaf),m,false,true));
      entryLeaves(camera,seen,still,false,enclosed && !threshold);
    }
    if(!enclosed || throughWindow) {
      portals??=palacePortals(leaf=>leaves.set(leaf,prepare(leaf)),(leaf,m)=>drawLeaf(leaves.get(leaf),m,false,true));
      portals.atCamera(camera,still,throughWindow || seen);
    }
    if(camera.service) projectY=worldY-shift;
    hearthView.paint(camera,camera.service?roomSeen:visible,sky.hour,weather,seconds,still,
      (mesh,matrix)=>draw(mesh,matrix,false,false,inPalace));
    projectY=worldY;
    const festal=feasts.get(inPalace?'palace':parish?'church':'village');
    if(festal) draw(festal,null,false,false,inPalace);
    if(inPalace || approach) {
      draw(room('palace',buildInterior),null,false,false,true);
      doors??=palaceDoors(leaf=>leaves.set(leaf,prepare(leaf)),(leaf,m)=>drawLeaf(leaves.get(leaf),m,false,false,true));
      doors(x,z,still,camera.palaceRise,visible,inPalace);
    } else doors?.reset();
    if(inPalace) {
      // Use the same park and lake behind open casements in software.
      if(throughWindow) {
        drawLand(false,true);
        drawRoses(x,z,throughWindow,(mesh,matrix)=>draw(mesh,matrix,false,true),true);
      }
    } else {
      const service=camera.service || threshold?.service,parish=camera.parish || threshold?.parish;
      projectY=worldY-shift;
      if(service==='mill') {
        draw(room(service,buildMillRooms));
        if(seen(driveBounds)) for(const rotor of rotors) draw(room(rotor,rotor.build),rotor.pose(seconds));
      } else if(villageRooms.has(service)) draw(room(service,()=>buildVillageRooms(villageRooms.get(service),terrain)));
      else if(service==='inn') draw(room(service,()=>buildInn(terrain)));
      else if(service) draw(room(service,rigs=>yardPlans.has(service)?buildYard(yardPlans.get(service),rigs):buildService(service)));
      else if(parish===vault) draw(room('vault',()=>buildFamilyVault(chapel)));
      else if(parish===crypt) draw(room('crypt',buildCrypt));
      else if(parish===funeral) draw(room('funeral',()=>buildFuneraryInterior(chapel)));
      else if(parish===family) draw(room('chapel',buildFamilyChapel));
      projectY=worldY;
    }
    if(!inPalace && (!enclosed || threshold)) {
      // Service thresholds share the exterior calendar with the palace windows.
      const outsideDoor=!!enclosed && !!threshold;
      drawLand(camera.inSee,outsideDoor);
      drawPonds(seen,draw);
      drawRoses(x,z,box=>seen(box) && !hidden(box),outsideDoor?
        (mesh,matrix)=>draw(mesh,matrix,false,true):draw);
      if(camera.inSee || (!enclosed && !parish && (x-house.x)**2+(z-house.z)**2<60**2))
        draw(room(upperHouse,upperHouse.build));
      if(camera.inSee) draw(room(northCellar,northCellar.build));
      const span=spacing*12;
      if(Math.max(Math.abs(x),Math.abs(z))>clearCentre-360) {
        const u=Math.floor(x/span),v=Math.floor(z/span);
        for(const [key,patch] of woods) if(Math.abs(patch.i-u)>5||Math.abs(patch.j-v)>5) woods.delete(key);
        for(let i=u-4;i<=u+4;i++) for(let j=v-4;j<=v+4;j++) {
          const key=i*1000+j;
          if(!woods.has(key)) woods.set(key,{i,j,mesh:prepare(grove(i,j))});
          draw(woods.get(key).mesh);
        }
      }
      for(const boat of camera.boats) {
        const parts=craft[+boat.inside],pose=skiffPose(boat,still);
        draw(parts.hull,pose.hull);
        for(const oar of pose.oars) draw(parts.oar,oar);
        if(boat.home) draw(parts.ropes);
      }
    }
    if(!enclosed || throughWindow){
      const drawMoving=(mesh,matrix)=>draw(mesh,matrix,false,!!enclosed);
      staff.draw(seconds,still,drawMoving);
      drawClock(camera,minutes,terrain,drawMoving);
    }
    const trail=trackSkiff(camera.boat,seconds,still);
    if(birds.count || trail.active || patchVersion) {
      function feather(a,b,c,d,e,f,g,i,j,tint) {
        project(0,a,b,c);project(3,d,e,f);project(6,g,i,j);
        buffer.draw(p,rgb((tint>>16)*ambient[0],((tint>>8)&255)*ambient[1],(tint&255)*ambient[2]));
      }
      if(patchVersion) patches.paint(feather);
      birds.paint(feather,b=>wakeStrips(b,null,seconds,feather));
      if(trail.active) wakeStrips(camera.boat,trail,seconds,feather);
    }
    if(mounted) {
      horse??=horseModel();
      const c=COATS.find(c=>c.id===coat)??COATS[0];
      const palette=[c.body,c.crest,c.face,c.muzzle,c.tip,...c.mane,0x392016,0xd5a451,0x49291d,0xab7161];
      const swing=still?0:.018*Math.min(2,camera.pace)*Math.sin(camera.stride);
      for(let i=0;i<horse.length;i+=39) {
        for(let j=0,k=i;j<9;j+=3,k+=13) {
          const u=horse[k],v=horse[k+1],q=horse[k+2];
          p[j]=u+swing*q;p[j+1]=v*cp-q*sp;p[j+2]=v*sp+q*cp;
        }
        const col=palette[horse[i+6]],s=horse[i+7]*(.72+.28*Math.abs(horse[i+4]))*ambient[0];
        buffer.draw(p,rgb((col>>16)*s,((col>>8)&255)*s,(col&255)*s));
      }
      if(meter.enabled) meter.count(horse.length/13);
    }
    if(!agl && !enclosed && !camera.scope && !parish && !camera.inSee)
      drawCrops(camera,weather.day,breeze,ambient,project,p,buffer,rgb);
    if((!enclosed || throughWindow) && Math.abs(sp)<1/Math.hypot(1,focal*2/h)+.16)
      softwareRidges(camera,weather,sky,project,p,buffer,rgb,w/(2*focal),ridgeContrast);
    // Resolve the sky, lake plane and gravel against the nearest actual surface.
    const tintRoad=(r,g,b)=>rgb(r*ambient[0]*(1-.34*wet),g*ambient[1]*(1-.31*wet),b*ambient[2]*(1-.25*wet));
    const buff=tintRoad(193,169,128),flags=tintRoad(190,175,150),brick=tintRoad(145,86,59),
      stone=tintRoad(155,141,120),setts=tintRoad(115,112,108);
    const lime=tintRoad(189,171,143),earth=tintRoad(131,102,77),
      gravel=tintRoad(159,132,96),footpathTint=tintRoad(141,111,73),sand=tintRoad(180,155,116);
    function brighten(col,f) {
      return rgb((col&255)+f*flash.r,((col>>8)&255)+f*flash.g,((col>>16)&255)+f*flash.b);
    }
    // Project the small disc once, then only shade its bounding box.
    // The depth buffer still occludes it behind woods, buildings and hills.
    const along=sy*mx-cy*mz, ahead=sp*my+cp*along;
    const moonVisible=my>-.008 && ahead>.15 && sky.solar[1]<.22 && cloud<.94;
    const moonX=midX+focal*(cy*mx+sy*mz)/ahead;
    const moonY=midY-focal*(cp*my-sp*along)/ahead;
    const moonRadius=sky.radius*(camera.scope?1:1.18);
    const size=moonVisible?focal*moonRadius/(ahead*ahead)+1:0;
    const haloSize=moonVisible?size+.187*focal/(ahead*ahead):0;
    const dark=1-smooth((sky.solar[1]+.155)/.109);
    const veiled=moonX>=0 && moonY>=0 && moonX<w && moonY<h && ahead>0 &&
      depth[Math.floor(moonY)*w+Math.floor(moonX)];
    const silver=veiled?0:lunar.silver*(1-(weather.ice||0));
    const waves=Math.min(1,breeze[2]*1.65+.21*rain);
    const slope=.008+.17*waves;
    const opacity=(1-.86*haze)*(1-smooth((cloud-.46)/.48))*(1-smooth((sky.solar[1]-.015)/.205));
    const [south,altitude,west]=sky.solar;
    const [lift,evening,low,clear]=sky.sunBand;
    const apparent=altitude+lift,exposure=low*clear*smooth((altitude+.148)/.133);
    const lightAlong=sy*south-cy*west,lightRight=cy*south+sy*west;
    const facing=sp*apparent+cp*lightAlong;
    const discX=midX+focal*lightRight/facing,discY=midY-focal*(cp*apparent-sp*lightAlong)/facing;
    const span=facing>.14 && apparent>-.05 && clear>0 ? .205*focal/(facing*facing) : 0;
    const sunVisible=facing>.14 && apparent>0 && discX>=0 && discX<w && discY>=0 && discY<h
      && !depth[Math.floor(discY)*w+Math.floor(discX)];
    const ice=weather.ice||0;
    const [leaf,flush,autumn]=weather.cycle;
    const grain=smooth((weather.day-163)/39),plough=smooth((weather.day-271)/24);
    const fieldLight=.94+.67*Math.max(0,sun[1])*(1-cloud);
    const woodR=40+40*autumn+23*(1-leaf),woodG=65+13*autumn,woodB=48-8*autumn;
    for(let row=0,i=0;row<h;row++) {
      const v=((h-1)*.5-row)/focal,dy=sp+cp*v,d=cp-sp*v;
      const k=Math.min(1,Math.max(0,dy*1.9))*(1-cloud*.8);
      const upper=1-.69*k*sky.deep;
      const skyPixel=rgb(hazeR*(1-.57*k)*upper,hazeG*(1-.3*k)*upper,hazeB*(1-.06*k)*upper);
      const sunRow=dy>0 && Math.abs(row-discY)<span;
      const discRow=moonVisible && dy>0 && Math.abs(row-moonY)<haloSize;
      const water=rgb((75+ice*110)*ambient[0],(122+ice*75)*ambient[1],(141+ice*64)*ambient[2]);
      for(let col=0;col<w;col++,i++) {
        const inv=depth[i],u=(col-(w-1)*.5)/focal;
        if((!enclosed || throughWindow) && dy<0 && waterEye>0 && -dy>waterEye*inv) {
          const wx=x-(sy*d+cy*u)*waterEye/dy,wz=z-(-cy*d+sy*u)*waterEye/dy;
          if(Math.abs(wx)<=560 && wz>=128 && wz<=900 &&
             !(wx< -381 && wz<190 || wx< -439.58 || wx< -423 && wz<253)) {
            const bottom=pixels[i];
            pixels[i]=water;
            if(ice>=.99 && -dy*95>waterEye) {
              // Fixed in world space so the surface stays still under wind.
              const grain=Math.sin(wx*.37+wz*.21)+.54*Math.sin(wz*.69-wx*.23);
              const vein=Math.max(0,1-25*Math.abs(grain-.13));
              const light=(grain*13+vein*28)*(1+waterEye/(dy*95));
              pixels[i]=rgb((185+light)*ambient[0],(197+light)*ambient[1],(205+light)*ambient[2]);
            }
            if(ice<.99 && -dy*90>waterEye) {
              visibleWater=true;
              const drops=rain>.015 && -dy*18>waterEye ? dropLight(wx,wz,seconds,rain)*smooth(1.5+waterEye/(dy*12)):0;
              const light=(pondLight(wx,wz,seconds,breeze,travel,rain)+drops)*(1-ice)*(1+waterEye/(dy*90));
              pixels[i]=rgb((75+ice*110+light)*ambient[0],(122+ice*75+light)*ambient[1],(141+ice*64+light)*ambient[2]);
            }
            if(exposure>.01 && ice<.95) {
              const lateral=Math.abs((sy*d+cy*u)*west-(-cy*d+sy*u)*south);
              const f=exposure*(1-ice)*smooth(1-lateral*.98);
              const c=pixels[i],facet=Math.max(0,(c&255)-75*ambient[0]);
              const flare=sunVisible?smooth(1-lateral*7)*smooth(1-5*Math.abs(dy+apparent))*(42+facet*7):0;
              const glow=f*(.36+.64*smooth(1+dy*3));
              pixels[i]=rgb((c&255)+glow*(108+flare),
                ((c>>8)&255)+glow*(54-22*evening+.65*flare),
                ((c>>16)&255)+glow*(3-11*evening+.26*flare));
            }
            if(dusk && ice<.99 && z<487 && wz>300 && wz<488) {
              const t=(wz-z)/(489.47-z),lateral=Math.abs(wx-x*(1-t))-1.53*t;
              if(Math.abs(lateral)<1.65) {
                const wave=Math.sin(wz*3.1+seconds*2.8);
                const trail=smooth(1-Math.abs(lateral+.15*wave)/(.24-.0016*waterEye/dy))*
                  smooth(1-Math.abs(waterEye*(1-t)-1.75*t)/2.65);
                const f=trail*dusk*(1-ice)*(.56+.32*wave)*(party?1.52:1),c=pixels[i];
                pixels[i]=rgb((c&255)+255*f,((c>>8)&255)+150*f,((c>>16)&255)+53*f);
              }
            }
            if(ribbonCount) {
              const dx=wx-x,dz=wz-z,c=pixels[i];
              const wave=Math.sin(wz*2.9+seconds*2.8+.34*wx);
              let r=c&255,g=(c>>8)&255,b=(c>>16)&255;
              for(let j=0;j<ribbonCount*8;j+=8) {
                const along=dx*ribbons[j]+dz*ribbons[j+1],u=along/ribbons[j+2];
                if(u<=0 || u>=1.06) continue;
                const side=dz*ribbons[j]-dx*ribbons[j+1];
                const width=.35+along*ribbons[j+3]*(.64+waves+ice);
                const sway=along*(.002*Math.sin(seconds*1.65+ribbons[j]*29+wz*.08)+.019*waves*wave)*(1-ice);
                const projection=(along+2.5*waterEye*u)/(along+2.5*waterEye);
                const reach=smooth(1-(1-projection)/(ribbons[j+7]*(.88+.26*waves)))*smooth((1.06-u)/.15);
                const f=255*smooth(1-Math.abs(side+sway)/width)*reach*
                  ((.55+(.15+.38*waves)*wave)*(1-ice)+.1*ice);
                r+=f*ribbons[j+4];g+=f*ribbons[j+5];b+=f*ribbons[j+6];
              }
              pixels[i]=rgb(r,g,b);
            }
            if(silver>.0001) {
              const len=Math.sqrt(1+u*u+v*v),rise=my*len-dy;
              const tx=mx*len-(sy*d+cy*u),tz=mz*len-(-cy*d+sy*u);
              const spread=(tx*tx+tz*tz)/(slope*slope*rise*rise);
              if(spread<7) {
                const facet=skyTexture(3.6*(wx-.019*travel[0]),11.3*(wz-.019*travel[1]));
                const spark=.049+smooth((facet+.035)*3.8);
                const f=silver*smooth(-dy*18)*Math.exp(-spread*.78)*(.85+(spark-.85)*smooth(waves*7));
                const c=pixels[i];
                pixels[i]=rgb((c&255)+178*f,((c>>8)&255)+211*f,((c>>16)&255)+255*f);
              }
            }
            if(inv>1/32 && ice<.97) {
              const bed=-waterEye-dy/inv;
              const f=(1-ice)*smooth(1-bed/1.38)*smooth(-dy*2.1)*.69;
              if(f>.001) {
                const c=pixels[i],earth=!(bottom>>>24);
                const shade=earth?shingle(wx,wz):0;
                const red=earth?(101+shade)*ambient[0]:bottom&255;
                const green=earth?(92+shade)*ambient[1]:(bottom>>8)&255;
                const blue=earth?(61+shade)*ambient[2]:(bottom>>16)&255;
                pixels[i]=rgb((c&255)*(1-f)+red*f,((c>>8)&255)*(1-f)+green*f,((c>>16)&255)*(1-f)+blue*f);
              }
            }
            if(flash) pixels[i]=brighten(pixels[i],46*flashStrength(flash,wx,0,wz,0,1,0));
            continue;
          }
        }
        if(!inv) {
          let skyColour=skyPixel;
          if(exposure>.001 || (sunRow && Math.abs(col-discX)<span)) {
            const invLen=1/Math.sqrt(1+u*u+v*v);
            const hi=Math.max(0,dy*invLen),aim=(lightAlong*d+lightRight*u)*invLen;
            const horizon=1-smooth(hi/.53),near=Math.max(0,aim);
            const gold=near*near*exposure*horizon;
            const blush=exposure*smooth(-aim)*smooth(1-Math.abs(hi-.063+.92*altitude)/.082);
            let r=(skyPixel&255)+gold*124+blush*73;
            let g=((skyPixel>>8)&255)+gold*(61-41*evening)+blush*23;
            let b=((skyPixel>>16)&255)-gold*(20+31*evening)+blush*26;
            if(sunRow && Math.abs(col-discX)<span) {
              const dx=(sy*d+cy*u)*invLen-south,dz=(-cy*d+sy*u)*invLen-west;
              const radius=Math.sqrt(dx*dx+dz*dz+((hi-apparent)*(1+.17*low))**2);
              const shine=clear*smooth((apparent+.05)/.065);
              const halo=shine*(.28*smooth(1-radius/.204)+.33*smooth(1-radius/.046));
              const disc=clear*smooth((.0064-radius)/.0022);
              const core=smooth((apparent+.012)/.035);
              r+=(255-r)*halo;g+=(255-g)*.63*halo;b+=(255-b)*.33*halo;
              r+=(255-r)*disc;g+=(195+60*core-g)*disc;b+=(90+151*core-b)*disc;
            }
            skyColour=rgb(r,g,b);
          }
          pixels[i]=skyColour;
          if(discRow && Math.abs(col-moonX)<haloSize) {
            const norm=1/Math.sqrt(1+u*u+v*v);
            const dx=(sy*d+cy*u)*norm-mx,dyMoon=dy*norm-my,dz=(-cy*d+sy*u)*norm-mz;
            const angle=Math.sqrt(dx*dx+dyMoon*dyMoon+dz*dz),radius=angle/moonRadius;
            const glow=opacity*dark*sky.fraction**1.43*smooth(1-angle/.187)/(1+angle*64);
            const r=(skyColour&255)+74*glow,g=((skyColour>>8)&255)+98*glow,b=((skyColour>>16)&255)+147*glow;
            if(radius<1.18) {
              const zDisc=Math.sqrt(Math.max(0,1-radius*radius)),[sx,sySun,sz]=sky.moonSun;
              const lit=(dx*sx+dyMoon*sySun+dz*sz)/moonRadius-zDisc*(mx*sx+my*sySun+mz*sz);
              const f=opacity*smooth((1.18-radius)/.36);
              const face=(.79+.21*zDisc+.24*skyTexture(3*dx/moonRadius,3*dyMoon/moonRadius));
              const limb=smooth(.5+3*lit);
              const day=1-f+f*(1-limb)*(1-dark),shine=f*face*limb;
              const shade=f*dark*(1-limb)*(1-sky.fraction);
              pixels[i]=rgb(day*r+246*shine+16*shade,day*g+239*shine+23*shade,day*b+215*shine+32*shade);
            } else pixels[i]=rgb(r,g,b);
          }
          if(dy>.012 && (cloud>.06 || exposure>.02 || dark>.01)) {
            const scale=2.6/(dy+.08*Math.sqrt(1+u*u+v*v));
            const texture=skyTexture((sy*d+cy*u)*scale-.0028*travel[0],(-cy*d+sy*u)*scale-.0028*travel[1]);
            const cloudMask=smooth((texture+.49*cloud-.16)*3.6)*smooth(dy/.16);
            const shade=(1-.56*sky.deep)*cloudMask*(1.23-.34*cloud+.27*texture);
            const edge=exposure*cloudMask*(1-.55*cloudMask)*Math.max(0,lightAlong*d+lightRight*u);
            pixels[i]=rgb((pixels[i]&255)*(1-cloudMask)+hazeR*shade+111*edge,
              ((pixels[i]>>8)&255)*(1-cloudMask)+hazeG*shade+36*edge,
              ((pixels[i]>>16)&255)*(1-cloudMask)+hazeB*shade-25*edge);
          }
          continue;
        }
        // The basins have their own levels. Read the ray intersection
        // from the depth buffer instead of assuming the lake's elevation.
        if((pixels[i]>>>24)===243) {
          const wx=x+(sy*d+cy*u)/inv,wz=z+(-cy*d+sy*u)/inv;
          const glint=30*Math.max(0,1+dy*2);
          if(ice<.99) visibleWater=true;
          const light=(glint+pondLight(wx,wz,seconds,breeze,travel,rain))*(1-ice)*smooth((110-1/inv)/80);
          const c=pixels[i];
          pixels[i]=rgb((c&255)+light*ambient[0],(c>>8&255)+light*ambient[1],(c>>16&255)+light*ambient[2]);
          continue;
        }
        if((pixels[i]>>>24)===252) {
          const wx=x+(sy*d+cy*u)/inv,wz=z+(-cy*d+sy*u)/inv;
          const light=basinLight(wx,wz,seconds,y+dy/inv>26.41+1.5*stagScale)+32*(1-Math.min(1,-dy*2));
          visibleWater=true;
          pixels[i]=rgb((79+light)*ambient[0],(119+light)*ambient[1],(118+light)*ambient[2]);
          if(flash) pixels[i]=brighten(pixels[i],46*flashStrength(flash,wx,y+dy/inv,wz,0,1,0));
          continue;
        }
        const layer=247-(pixels[i]>>>24);
        if(layer>=-3 && layer<=3) {
          const face=pixels[i],a=x+(sy*d+cy*u)/inv,b=z+(-cy*d+sy*u)/inv;
          const height=waterEye+dy/inv+(a*a+b*b)/12742000;
          // Sample oblique stands in world space, including the fall of
          // the ground, so the eyepiece does not magnify a repeated stripe.
          const standNoise=skyTexture(.004*a+.003*height,.004*b-.005*height);
          const fold=2.8*standNoise+.48*Math.sin(b*.043-height*.014+a*.022);
          // The same strip may cross the edge of the Beskids. Classify
          // the actual point on the strip, independent of camera heading.
          const mountain=mountainWeight(layer,Math.atan2(a,-b));
          let red=face&255,green=(face>>8)&255,blue=(face>>16)&255;
          if(mountain>0) {
            const meadow=smooth((standNoise-.13)*6)*(1-smooth((height-170)/180));
            const shade=1-.16*mountain*ridgeContrast[layer+3]*smooth((-fold-.42)*1.6)*(1-snow);
            const part=mountain*ridgeContrast[layer+3]*meadow;
            red=red*shade+part*(49+27*grain+36*snow)*ambient[0];
            green=green*shade+part*(21+35*leaf+48*snow)*ambient[1];
            blue=blue*shade+part*(52*snow-8*leaf)*ambient[2];
          }
          if(mountain<1) {
            // Stretch the fields down the apparent slope. Use the existing
            // filtered noise table for the watercourses and field boundaries.
            const course=skyTexture(.0013*a,.0013*b+.007*height);
            const plot=skyTexture((.86*a+.51*b)*.009+.68*course,
              (.86*b-.51*a)*.0025+.015*height);
            const cereal=smooth((plot+.11)/.26);
            const stand=Math.max(1-smooth((Math.abs(course)-.016)/.055),smooth((fold-.4)*1.7));
            const growth=leaf*(1-cereal*plough);
            const crop=grain*cereal;
            const r=99+growth*(-8+18*flush+86*crop)+plot*23;
            const g=82+growth*(35+22*flush+27*crop)+plot*23;
            const bField=59+growth*(4+15*crop)+plot*19;
            const cover=snow*(.91-.53*stand);
            const light=(1-cover)*fieldLight;
            const farmR=(light*(r+stand*(woodR-r))+230*cover)*ambient[0];
            const farmG=(light*(g+stand*(woodG-g))+236*cover)*ambient[1];
            const farmB=(light*(bField+stand*(woodB-bField))+242*cover)*ambient[2];
            const contrast=ridgeContrast[layer+3]*(1.14-.84*smooth((1/inv-3500)/28500));
            const open=1-mountain;
            red+=open*(hazeR-red+contrast*(farmR-hazeR));
            green+=open*(hazeG-green+contrast*(farmG-hazeG));
            blue+=open*(hazeB-blue+contrast*(farmB-hazeB));
          }
          // Let haze settle into the hollows of each divide independently.
          const veil=(.56-.26*clarity)*smooth(((layer<0?102:5)+fold*13-height)/162);
          const mantle=layer<0?snow*(.32+.11*fold):
            smooth((height-snowLine+118+fold*36+78*smooth((-fold-.46)*1.6))/215)
              *(.24+.39*smooth((standNoise-.04)*4)+.24*smooth((-fold-.46)*1.6));
          const drifted=(a-travel[0])*.008+(b-travel[1])*.014;
          const wisp=.5+.27*Math.sin(drifted+height*.025)+.21*Math.sin(drifted*.47-height*.013);
          const cap=mountain*scud*smooth((319-Math.abs(height-cloudBase))/242);
          const fog=pool*smooth((190-Math.abs(height-87-160*pool))/155);
          const t=(1-veil)*(1-Math.min(.96,(cap+fog)*wisp));
          const white=mountain*ridgeContrast[layer+3]*(mantle+.035*fold)*t;
          // Carry the sky's directional twilight into distant wooded folds.
          const aim=Math.max(0,(lightAlong*d+lightRight*u)/Math.sqrt(1+u*u+v*v));
          const glow=exposure*aim*aim*(layer<0?.63+.12*layer:.7);
          pixels[i]=rgb(red*t+hazeR*(1-t)+white*ambient[0]*155+glow*111,
            green*t+hazeG*(1-t)+white*ambient[1]*148+glow*(54-38*evening),
            blue*t+hazeB*(1-t)+white*ambient[2]*143-glow*(17+26*evening));
          continue;
        }
        if((pixels[i]>>>24)===254) {
          const map=currents[pixels[i]&65535];
          const wx=x+(sy*d+cy*u)/inv,wz=z+(-cy*d+sy*u)/inv;
          visibleWater=true;
          const light=currentLight(map,wx,wz,seconds)*Math.min(1,32*inv);
          pixels[i]=rgb((62+light)*ambient[0],(108+light)*ambient[1],(112+light)*ambient[2]);
          if(flash) pixels[i]=brighten(pixels[i],46*flashStrength(flash,wx,y+dy/inv,wz,0,1,0));
          continue;
        }
        const finishTag=pixels[i]>>>24;
        if(finishTag) {
          if(finishTag===shovelledTag || finishTag===basinTag) {
            const wx=x+(sy*d+cy*u)/inv,wz=z+(-cy*d+sy*u)/inv;
            const drift=.15*Math.sin(.51*wx+.38*wz)+.11*Math.cos(.89*wz-.27*wx);
            let face=pixels[i]|0xff000000,cover,shade=1;
            if(finishTag===basinTag){
              const radius=Math.abs(wx)<10?Math.hypot(wx,wz-54)/4.93:
                Math.hypot(Math.abs(wx)-34,Math.min(Math.abs(wz-54),Math.abs(wz-128),Math.abs(wz-169.5)))/2.43;
              const sheet=freeze>=1?1:smooth((freeze+.79*(Math.min(1,radius)-.5)+.18*drift-.39)/.22)*smooth(freeze/.09);
              face=rgb((79+74*sheet)*ambient[0],(97+84*sheet)*ambient[1],(97+92*sheet)*ambient[2]);
              cover=sheet*smooth(snow/.085)*smooth((snow+.93*drift-.21)/.45);
            } else {
              const edge=clearedDistance(wx,wz)+.54*drift;
              const swept=1-smooth((edge-.80)/.33);
              const bank=1-smooth((Math.abs(edge-1.24)-.04)/.35);
              const pack=smooth((snow+.27*drift-.24)/.70)*(1-.72*wet);
              cover=smooth(snow/.085)*smooth((snow+.93*(drift+.23*bank)-.21)/.45)*(1-swept*(1-.35*pack));
              shade+=(.09*bank-.11*(1-smooth(Math.abs(edge-1.48)/.22)))*smooth((depthMetres-.005)/.115)-.1*swept+deep*(.16*drift-.085*swept);
            }
            const mix=rgb((face&255)*(1-cover)+(snowTint&255)*cover*shade,
              ((face>>8)&255)*(1-cover)+((snowTint>>8)&255)*cover*shade,
              ((face>>16)&255)*(1-cover)+((snowTint>>16)&255)*cover*shade);
            const print=marks && finishTag===shovelledTag && inv>.05?marks.sample(wx,wz):0;
            pixels[i]=print?pressedSnow(mix,cover*print):mix;
          } else if(finishTag===gravelTag) {
            const face=pixels[i];
            const k=inv>.07?1+shingle(x+(sy*d+cy*u)/inv,z+(-cy*d+sy*u)/inv)*smooth((inv-.07)*19)/270:1;
            pixels[i]=rgb((face&255)*k,((face>>8)&255)*k,((face>>16)&255)*k);
          } else if(finishTag===251 || finishTag===253) {
            const face=pixels[i]|0xff000000;
            const print=marks && inv>1/20?marks.sample(x+(sy*d+cy*u)/inv,z+(-cy*d+sy*u)/inv):0;
            const amount=finishTag===251?snow:roadSnow;
            pixels[i]=print?pressedSnow(face,amount*print):face;
          } else if(finishTag<=128) {
            const face=pixels[i],h=y+dy/inv+12-.5*(finishTag-1);
            const wx=x+(sy*d+cy*u)/inv,wz=z+(-cy*d+sy*u)/inv;
            const grain=inv>.1?shingle(.49*wx+.19*h,.49*wz+.33*h)*smooth((inv-.1)*9):0;
            const damp=1-smooth((h+.003*grain-.05)/.74);
            const k=1+smooth((32-1/inv)/18)*(.00145*grain-damp*(.145+.135*wet));
            pixels[i]=rgb((face&255)*k,((face>>8)&255)*k,((face>>16)&255)*k);
          }
          if(glaze>.005 && inv>1/34 && (finishTag===253 || finishTag===gravelTag || finishTag===shovelledTag))
            pixels[i]=iceFinish(pixels[i],x+(sy*d+cy*u)/inv,z+(-cy*d+sy*u)/inv,inv);
          continue;
        }
        const wx=x+(sy*d+cy*u)/inv,wz=z+(-cy*d+sy*u)/inv;
        if(parish===funeral && panel) {
          const tx=.5+(wx-chapel.x)/altarpiece.width;
          const ty=1-(y+dy/inv-chapel.y-altarpiece.sill)/altarpiece.height;
          const ix=Math.min(panel.width-1,Math.max(0,Math.floor(tx*panel.width)));
          const iy=Math.min(panel.height-1,Math.max(0,Math.floor(ty*panel.height)));
          const j=4*(iy*panel.width+ix),brightness=1-.35*dusk;
          pixels[i]=rgb(panel.data[j]*brightness,panel.data[j+1]*brightness,panel.data[j+2]*brightness);
          continue;
        }
        let cover=pathCover(wx,wz,walks,drive,roads,regional,hill)*(1-high*smooth((1/inv-650)/1170));
        const drift=snowTint?.19*Math.sin(.51*wx+.38*wz)+.14*Math.cos(.89*wz-.27*wx)
          +.09*Math.sin(2.16*wx-.83*wz)*smooth(inv*28):0;
        const pack=snowTint?smooth(snow/.085)*smooth((snow+drift+.48*cover*(1-cover)-.21)/.45):0;
        // Only sample settled snow, once per visible pixel even where
        // the two finishes meet. Bare hollows retain their own colour.
        const depthMark=marks && pack>0 && inv>1/20?marks.sample(wx,wz):0;
        const relief=deep*(.16*drift+cover*(1-cover)*(.2+.68*drift)-.085*cover);
        const tint=relief?rgb((208+220*relief)*ambient[0],(214+220*relief)*ambient[1],(222+220*relief)*ambient[2]):snowTint;
        const mantle=depthMark?pressedSnow(tint,depthMark):tint;
        const frost=pack===1?mantle:0;
        let turf=frost || (pixels[i]|0xff000000);
        // Resolve crops only at visible ground pixels, before painting lanes.
        if(fields && !frost && cover<1 && Math.abs(wx)<2400 && Math.abs(wz)<2400) {
          const k=4*(Math.floor(wx*1024/4800+512)+1024*Math.floor(wz*1024/4800+512));
          if(fields[k+2]>=128 && fields[k+3]>96) {
            const a=fields[k],b=fields[k+1],cereal=a>b;
            const age=weather.day-17*smooth((a-b-20)/18);
            const growth=smooth((weather.day-83)/50)*smooth(((cereal?287:277)-age)/29);
            const ripe=cereal?smooth((age-155)/39):0;
            const cut=cereal?smooth((age-199)/6):0;
            const slope=(fields[k+2]-192)*.01;
            const u=(wx+slope*wz)/Math.sqrt(1+slope*slope);
            const mark=inv>.006?8*smooth((inv-.006)*75)*Math.cos(u*1.0472)+
              (inv>.055?10*smooth((inv-.055)*16)*Math.cos(u*14.96+2.4*Math.sin(wz*.085)):0):0;
            const shade=.61*fields[k+3]/255*smooth((hazeRange-1/inv)/(.67*hazeRange));
            const r=a*(.66+growth*(cereal?.36*ripe+.1*cut:.3))+mark;
            const g=b*(.56+growth*(.34+.1*ripe))+mark;
            const blue=.55*b*(.66+growth*(.19+.32*cut))+mark*.7;
            turf=rgb((turf&255)*(1-shade)+r*ambient[0]*shade,
              ((turf>>8)&255)*(1-shade)+g*ambient[1]*shade,
              ((turf>>16)&255)*(1-shade)+blue*ambient[2]*shade);
          }
        }
        if(!frost && inv>1/19 && cover<1 && !parish) {
          const a=Math.floor(wx*57-wz*33)&255,b=Math.floor(wx*33+wz*57)&255;
          const close=smooth((inv-.16)*9);
          const tip=(turfMap[a+256*b]*(1+.26*close)-.32*close*turfMap[((a+1)&255)+256*b])*smooth((inv-.052)*5);
          turf=rgb((turf&255)+tip*ambient[0],((turf>>8)&255)+tip*ambient[1],
            ((turf>>16)&255)+tip*.65*ambient[2]);
        }
        if(!frost && inv>1/95 && wz>292 && wz<690 && wx> -450 && wx<554) {
          const level=waterEye+dy/inv;
          if(level<.92) {
            const f=smooth((.88-level)/.79),chip=shingle(wx,wz)*smooth((inv-.06)*12);
            const earth=(.65+.35*smooth(level*4))*(1-.17*wet);
            turf=rgb((turf&255)*(1-f)+(142+chip)*f*earth*ambient[0],
              ((turf>>8)&255)*(1-f)+(122+chip)*f*earth*ambient[1],
              ((turf>>16)&255)*(1-f)+(88+chip)*f*earth*ambient[2]);
          }
        }
        if(weather.rime>0 && cover<1 && !frost) {
          const f=.46*weather.rime;
          turf=rgb((turf&255)*(1-f)+194*ambient[0]*f,
            ((turf>>8)&255)*(1-f)+214*ambient[1]*f,
            ((turf>>16)&255)*(1-f)+219*ambient[2]*f);
        }
        if(pack>0 && !frost) turf=rgb((turf&255)*(1-pack)+(mantle&255)*pack,
          ((turf>>8)&255)*(1-pack)+((mantle>>8)&255)*pack,
          ((turf>>16)&255)*(1-pack)+((mantle>>16)&255)*pack);
        // The footprint belongs to the ground, including snow and lane
        // finishes. The depth pass adds the much tighter contact crease.
        const footing=inv>1/80?1-.33*shadeField.sample(wx,wz):1;
        if(cover<=0) {
          pixels[i]=footing===1?turf:rgb((turf&255)*footing,((turf>>8)&255)*footing,((turf>>16)&255)*footing);
          continue;
        }
        let code=finish.carriage;
        const localRoad=Math.abs(wx+190)<798 && Math.abs(wz-172)<798;
        if(localRoad) {
          const at=Math.floor((wx+990)*.9)+1440*Math.floor((wz+628)*.9);
          if(roads[at]) code=materials[at];
        }
        const formal=wz>=289.09 && wz<314 && Math.abs(wx)<lakeHalfWidth(wz)+.24;
        let road=formal?sand:code===34?buff:code===65?flags:code===86?brick:
          code===133?stone:code===202?setts:code>214?lime:code>142?earth:code>55?gravel:footpathTint;
        if(wz>=204 && wz<314 && Math.abs(wx)<106) {
          if(formal){
            road=tintRoad(193,169,128);
          } else if(code<134){
            const a=719.5+(wx+190)*.9,b=719.5+(wz-172)*.9;
            const t=lakeStone(roads,materials,(a|0)+1440*(b|0),a%1,b%1,1440);
            road=tintRoad(193-38*t,169-28*t,128-8*t);
            code=t>.5?133:34;
          }
        }
        let q=1;
        if(inv>1/116) {
          const fade=smooth((116-1/inv)/67),edge=4*cover*(1-cover);
          let grit=inv>.07?shingle(wx,wz)*smooth((inv-.07)*19):0;
          if(inv>.16 && !frost) {
            const close=smooth((inv-.16)*9);
            grit+=close*(.33*grit-.36*shingle(wx+.012,wz-.009)+edge*.55*shingle(wx*.33,wz*.33));
          }
          const clod=Math.sin(.61*wx+.42*wz);
          if(edge>0) cover=Math.min(1,Math.max(0,cover+edge*fade*(grit/240+.07*clod-.025)*(code>214?.32:1)));
          let mark=0;
          if(inv>.125 && (code===65 || code===86 || code===202)) {
            const row=wz/(code===65?.56:code===86?.132:.163);
            const col=wx/(code===65?.81:code===86?.264:.225)+.5*(Math.floor(row)&1);
            if(Math.abs(row-Math.round(row))<.042 || Math.abs(col-Math.round(col))<.035)
              q-=.16*smooth((inv-.125)*8);
          }
          if(!formal && (code===110 || code===133) && roadSection(sections,wx,wz,section)) {
            if(!localRoad && section[1]>3.3) road=earth;
            const axle=Math.abs(section[0]+.092*clod);
            const rut=Math.abs((section[1]>3.3?Math.abs(axle-1.56):axle)-.73);
            mark=(1-smooth((rut-.042)/.26))*(.116+.14*wet)*(.74+.26*clod);
          } else if(!localRoad) road=footpathTint;
          q+=fade*(grit/(road===footpathTint?320:198)+.044*clod-.117*edge-mark);
        }
        if(flash) road=brighten(road,182*flashStrength(flash,wx,y+dy/inv,wz,0,1,0));
        if(pack>0) {
          const f=(code===65 || code===86 || code===202?.16:.46)*pack*smooth((snow+.4*drift-.28)/.68)*(1-.45*wet);
          road=rgb((road&255)*(1-f)+(mantle&255)*f,((road>>8)&255)*(1-f)+((mantle>>8)&255)*f,
            ((road>>16)&255)*(1-f)+((mantle>>16)&255)*f);
        }
        if(glaze>.005 && inv>1/34) road=iceFinish(road,wx,wz,inv);
        q*=cover*footing;
        if(wx< -408 || (wx>0 && wz< -58)) {
          const mark=wear(wx,wz),mud=cover*(1-cover)*(1.42+wet);
          if(wet>.36 && inv>1/42 && mark>.08 && !frost) {
            const dip=.29*Math.sin(1.7*wx+.93*wz)+.18*Math.sin(6.13*wz-2.15*wx);
            const f=.62*smooth((mark+dip+.47*wet-.88)*5);
            const drops=f>0 && rain>.015 && inv>1/18?dropLight(wx,wz,seconds,rain)*smooth(1.5-1/(inv*12)):0;
            road=rgb((road&255)*(1-f)+(hazeR+drops*ambient[0])*f,((road>>8)&255)*(1-f)+(hazeG+drops*ambient[1])*f,
              ((road>>16)&255)*(1-f)+(hazeB+drops*ambient[2])*f);
          }
          q*=1-(.26+.14*wet)*mark-.41*mud;
        } else if(cover>=1 && q===1) {pixels[i]=road;continue;}
        const a=(1-cover)*footing;
        pixels[i]=rgb((turf&255)*a+(road&255)*q,((turf>>8)&255)*a+((road>>8)&255)*q,
          ((turf>>16)&255)*a+((road>>16)&255)*q);
      }
    }
    // Shade the resolved surfaces before aerial perspective and weather.
    buffer.contacts();
    // Wind-driven shafts cross the silhouette without a seam. Sample the
    // two wind fields once per column, only in the horizon band. Depth
    // excludes nearby geometry, particularly when looking out of a room.
    if(frontStrength>.001 && (!enclosed || throughWindow)) {
      const bottom=Math.min(h-1,Math.ceil(midY+focal*(sp+.16)/Math.max(.01,cp)));
      const top=Math.max(0,Math.floor(midY+focal*(sp-.38)/Math.max(.01,cp)));
      for(let col=0;col<w && bottom>=top;col++) {
        const u=(col-(w-1)*.5)/focal,scale=2600/Math.hypot(cp,u);
        const a=x+(sy*cp+cy*u)*scale,b=z+(-cy*cp+sy*u)*scale;
        const roll=skyTexture((a-travel[0])*.0017,(b-travel[1])*.0017);
        const gust=skyTexture((a-.59*travel[0])*.0053,(b-.59*travel[1])*.0053);
        const bank=.68*roll+.32*gust,sheet=smooth((bank+.14*wetAir+.27)/.57);
        const shade=bank*(.07+.08*deck)*(1-.84*fogBank)+(.5-sheet)*(.22*rain+.12*storm-.10*flakes);
        const shelf=.044+.038*roll+.022*gust+.036*flakes;
        const invRange=1/Math.max(100,505-265*wetAir-405*fogBank);
        for(let row=top,i=row*w+col;row<=bottom;row++,i+=w) {
          const inv=depth[i];
          if(inv>1/65) continue;
          const v=(midY-row)/focal,level=(sp+cp*v)/Math.sqrt(1+u*u+v*v);
          const band=1-smooth((level+.00024*y-shelf+.045)/(.195+.06*fogBank));
          const amount=frontStrength*band*smooth((level+.16)/.12)*(inv?smooth((1/inv-65)*invRange):1);
          if(amount<=0) continue;
          // Resolve long triangles by pixel depth in thick fog. Near trees
          // and distant fields can otherwise have the same mean depth.
          const old=pixels[i],fade=amount*Math.max(fogBank,.62*wetAir);
          const lift=shade*amount+fade;
          pixels[i]=rgb((old&255)*(1-fade)+hazeR*lift,((old>>8)&255)*(1-fade)+hazeG*lift,
            ((old>>16)&255)*(1-fade)+hazeB*lift);
        }
      }
    }
    if(dark>0 && cloud<.94 && (!enclosed || throughWindow)) {
      const a=Math.cos(sky.sidereal),b=Math.sin(sky.sidereal);
      const night=dark*(1-smooth((cloud-.46)/.48))*(1-.86*haze)*(1-.98*(weather.fog||0));
      const glare=sky.fraction**2*smooth(my/.21);
      for(let i=0,n=camera.scope?stars.length:4608*5;i<n;i+=5) {
        const ra=stars[i],dec=stars[i+1],s=stars[i+2],meridian=a*ra+b*s;
        const dy=cl*meridian+sl*dec;
        if(dy<=.02) continue;
        const dx=sl*meridian-cl*dec,dz=b*ra-a*s;
        const d=sy*dx-cy*dz,fwd=sp*dy+cp*d;
        if(fwd<=0) continue;
        const col=midX+focal*(cy*dx+sy*dz)/fwd,row=midY-focal*(cp*dy-sp*d)/fwd;
        if(col<0 || row<0 || col>=w-1 || row>=h-1) continue;
        const dot=dx*mx+dy*my+dz*mz;
        if(dot>.99996) continue;
        const t=stars[i+4],flicker=1+.114*Math.sin(seconds*(3+4*t)+t*113);
        const flux=242*night*stars[i+3]*flicker*smooth((dy-.02)/.27)*(1-cloudAt(dx,dy,dz))*
          (1-glare*(.38+.55*smooth((dot-.89)/.11)));
        // Only the five guide stars need a resolved image at high power.
        // Keep the optical skirt to a small patch, even in a tall viewport.
        if(i>=4608*5) {
          const scale=Math.min(2.5,Math.max(.95,focal*.0001)),r=Math.ceil(scale*4);
          for(let iy=Math.max(0,Math.floor(row)-r);iy<=Math.min(h-1,row+r);iy++)
            for(let ix=Math.max(0,Math.floor(col)-r);ix<=Math.min(w-1,col+r);ix++) {
              const k=iy*w+ix;
              if(depth[k]) continue;
              const d=((ix-col)**2+(iy-row)**2)/(scale*scale);
              const c=pixels[k],f=flux*(Math.exp(-d)+.24*Math.exp(-d*.15));
              pixels[k]=rgb((c&255)+f*(.68+.32*t),((c>>8)&255)+.92*f,((c>>16)&255)+f*(1-.37*t));
            }
          continue;
        }
        for(let j=0;j<4;j++) {
          const x=Math.floor(col)+(j&1),y=Math.floor(row)+(j>>1),k=y*w+x;
          if(depth[k]) continue;
          const c=pixels[k],f=flux*(1-Math.abs(col-x))*(1-Math.abs(row-y));
          pixels[k]=rgb((c&255)+f*(.68+.32*t),((c>>8)&255)+.92*f,((c>>16)&255)+f*(1-.37*t));
        }
      }
    }
    if(mist>.001 && (!enclosed || throughWindow) && seen({l:-448,r:550,b:0,t:12,n:302,f:660})) {
      // A single shallow layer in the software walk. Clip each sightline
      // against the water and nearest solid object before tinting it.
      const lift=1+3*smooth(sky.solar[1]/.45);
      for(let row=0;row<h;row++) {
        const v=((h-1)*.5-row)/focal,dy=sp+cp*v,d=cp-sp*v;
        const start=waterEye>12?(12-waterEye)/dy:0;
        if(start<0 || start>1800) continue;
        const stop=dy<0?-waterEye/dy:(12-waterEye)/dy;
        if(stop<=start+2) continue;
        for(let col=0,i=row*w;col<w;col++,i++) {
          const u=(col-(w-1)*.5)/focal,dx=sy*d+cy*u,dz=-cy*d+sy*u;
          const closest=((460-z)*dz+(51-x)*dx)/(dx*dx+dz*dz+.00001);
          const a=Math.max(start,closest-150),b=Math.min(stop,closest+150,1/depth[i]);
          if(b<=a) continue;
          const mid=.5*(a+b),wx=x+dx*mid,wz=z+dz*mid,wy=waterEye+dy*mid;
          const edge=1-((wx-51)/499)**2-((wz-460)/158)**2-((wy-lift)/9)**2;
          if(edge<=0) continue;
          const tx=wx-.077*travel[0],tz=wz-.077*travel[1];
          const folds=.85+.23*Math.sin(.093*tx+.043*tz)+.18*Math.cos(.14*tz-.04*tx);
          const f=mist*(1-Math.exp(-.023*(b-a)*edge*folds)),c=pixels[i];
          pixels[i]=rgb((c&255)*(1-f)+hazeR*f,((c>>8)&255)*(1-f)+hazeG*f,((c>>16)&255)*(1-f)+hazeB*f);
        }
      }
    }
    const fires=smoke.collect(x,z,enclosed?throughWindow:seen,sky.hour,weather);
    if(fires) softwareSmoke(smoke,fires,seconds,project,p,pixels,depth,w,h,focal,ambient[0]+.28*beam[0],breeze);
    if(fireworks!==null && (enclosed?throughWindow:seen)?.(fireworkBounds))
      softwareFireworks(fireworks,project,p,pixels,depth,w,h,focal,still);
    if(!still && !enclosed && !parish && !camera.inSee && !camera.inCastle && !glassRoom(x,z) && !seeSheltered(camera) && !officeShelter(camera) && !worksShelter(camera) && !nahujShelter(camera) && !iceShelter(x,z,camera.aerial) && rain+flakes>.035) {
      // Sparse world-space precipitation with the same depth test as the
      // scene. No second raster pass on machines without WebGL.
      const wrap=t=>t-16*Math.floor((t+8)/16);
      const slant=(cy*breeze[0]+sy*breeze[1])*breeze[2]*.79;
      const count=Math.min(1800,w*h/95)*(rain+flakes);
      const light=.31+.69*ambient[2];
      for(let i=1;i<=count;i++) {
        const seed=(i*.754877666)%1,flake=(i*.618034)%1<flakes/(rain+flakes);
        const dx=wrap(i*5.3821+travel[0]*(flake?.24-.09*seed:.39)-x+(flake?.24*Math.sin(seconds*(.68+seed)+i):0));
        const dz=wrap(i*1.3741+travel[1]*(flake?.19:.39)-z);
        const dy=wrap(seed*16-seconds*(flake?.49+.87*seed:9+4*seed)-y);
        const ahead=sy*dx-cy*dz,dist=sp*dy+cp*ahead;
        if(dist<1 || dist>8) continue;
        const u=Math.floor(w*.5+(cy*dx+sy*dz)*focal/dist);
        const v=Math.floor(h*.5-(cp*dy-sp*ahead)*focal/dist);
        if(u<0 || u>=w || v<0 || v>=h) continue;
        const length=flake?(seed>.64 && dist<4?2:1):Math.min(9,Math.ceil(focal*.09/dist));
        const f=(flake?.52+.38*seed:.32)*smooth((8-dist)*.4);
        for(let j=0;j<length && v+j<h;j++) {
          const col=flake?u:u+Math.round(j*slant);
          if(col<0 || col>=w) break;
          const k=(v+j)*w+col;
          if(depth[k]*dist>=1) break;
          const c=pixels[k];
          pixels[k]=rgb((c&255)*(1-f)+211*light*f,((c>>8)&255)*(1-f)+229*light*f,((c>>16)&255)*(1-f)+247*light*f);
        }
      }
    }
    ctx.putImageData(image,0,0);
    last=key;
    if(meter.enabled) meter.submitted(now,w,h,w/innerWidth);
    return true;
  };
  render.prepareOutside=async(camera,progress)=>{
    if(needsOutside(camera,doorwayView(camera))) await loadSteps(outside(camera),progress);
  };
  return render;
}
