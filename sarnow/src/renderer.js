import {islandFeast} from './seasons.js';
import {curtainRound} from './curtains.js';
import {schoolClock} from './ridingFittings.js';
import {basinFreeze,stagZ} from './terracePlan.js';
import {parkSheltered} from './parkAmenities.js';
import {nearNahujChurch} from './nahujParish.js';
import {nahujShelter} from './districtVillages.js';
import {worksShelter} from './workingRooms.js';
import {iceShelter} from './iceVault.js';
import {officeShelter} from './economyWorksPlan.js';
import {surveyHeight} from './airVisibility.js';
import {burnAt,flowing,burns} from './foothillWater.js';
import {pondPass} from './pondRender.js';
import {pondRevision} from './pondClimate.js';
import {Z as ZStation} from './stationPlan.js';
import {estateDoors,doorwayView} from './estateDoors.js';
import {footShade} from './footShade.js';
import {iceStrip,iceWidth,iceHeight} from './windowIce.js';
import {gardenMask} from './gardenYear.js';
import {marketMask} from './market.js';
import {skinnedWalker} from './walkerSkin.js';
import {roadCart} from './roadCart.js';
import {carriageView} from './carriageView.js';
import {lowerRenderer} from './lowerValley.js';
import {compressedArt} from './texturePacks.js';
import {profiles,levelOf,targetSizes} from './quality.js';
import {gpuClock,accounting,setFiltering} from './instruments.js';
import {exteriorSteps,exteriorPass} from './exteriorDetail.js';
import {clearPlants,botanicalRender} from './botany.js';
import {roomWindows} from './roomSun.js';
import {moonCloud,moonlight} from './sky.js';
import {cropRenderer} from './cultivation.js';
import {mountainDrift,mountainWeather,ridgeVertex,ridgeFragment,ridgeRenderer,ridgeVisibility} from './carpathians.js';
import {palaceFloor} from './palaceThresholds.js';
import {windFrame} from './wind.js';
import {villageRooms} from './villageRoomsPlan.js';
import {buildVillageRooms} from './villageRooms.js';
import {household} from './household.js';
import {roadPatches} from './roadHazards.js';
import {createBirds} from './birds.js';
import {birdRenderer} from './birdRender.js';
import {wearMask} from './roadWear.js';
import {laundryOut} from './laundry.js';
import {bank,channels} from './waterways.js';
import {millProfile,wasteProfile} from './mill.js';
import {riverX,riverLevel,halfChannel} from './regionPlan.js';
import {riverSurvey,riverView,refreshRiver} from './riverMirror.js';
import {palacePortals} from './palacePortals.js';
import {lakeRibbons,fireworkFlash,fireworkFrame,fireworkBounds,fireworkRenderer} from './fireworks.js';
import {hillMask} from './hillWalk.js';
import {drawCommands} from './renderStats.js';
import {landscapeCheck,EmptyLandscape,linkProgram,GraphicsError,preparePrograms,checkContext,nextFrame} from './graphics.js';
import {prepareDetail,trimCount,compactGeometry,buildHierarchy} from './detail.js';
import {holdLight,refreshMirror,vegetationBudget,resolutionBudget,viewDensity,pixelRatio} from './frameBudget.js';
import {courtViewer,visibleFromPalace} from './courtPlan.js';
import {preparePalace,palaceWindows,exteriorLight} from './palaceRender.js';
import {wickets as wicketSites} from './grounds.js';
import {lift as groundLift,gradePixels,gridWidth,gridHeight} from './gradeField.js';
import {viewTest,sunTest,horizonGrid,masonryScreens,shadowPatch} from './visibility.js';
import {markDrive} from './avenue.js';
import {drawStudDetail} from './studDetail.js';
import {poseBuffer,poseStud} from './studMotion.js';
import {inn,innFloor} from './innPlan.js';
import {mill,base as millBase} from './millPlan.js';
import {buildMillRooms,rotors,driveBounds} from './millRooms.js';
import {buildInn} from './inn.js';
import {yardPlans} from './yardPlan.js';
import {washSize,yardFragment} from './yardRooms.js';
import {indoorRanges,indoorDrawer,servicePartitions,wallVisibility} from './indoorMesh.js';
import {prepareRooms} from './roomGeometry.js';
import {kitchen,kitchenUpper,kitchenAttic,lower,upper,attic,flight,serviceFloor,serviceDoors} from './servicePlan.js';
import {serviceFragment,kitchenDepth} from './serviceInterior.js';
import {interiorView} from './interiorView.js';
import {house,seeSheltered} from './grounds.js';
import {upperHouse,northCellar} from './seeLevels.js';
import {forestMask,valleyLimit} from './forestPlan.js';
import {buildSeeGlass} from './seehaus.js';
import {productionGlass} from './production.js';
import {buildGlass} from './orangery-detail.js';
import {glassRoom,palm} from './glassPlan.js';
import {rosePlantings} from './rose-detail.js';
import {peonyRenderer} from './peonies.js';
import {forestRender,woodlandDetail} from './forestRender.js';
import {landMask} from './landPlan.js';
import {buildPanes,palaceFragment,washWidth,washHeight} from './palaceInterior.js';
import {skiffHome,boathouseHome,skiffParts,skiffPose} from './landing.js';
import {makeClapper,clapperPose} from './belfry.js';
import {buildCrypt,cryptFloor} from './gardenCrypt.js';
import {buildFamilyVault,vaultDepth} from './familyVault.js';
import {buildFuneraryInterior} from './funeraryChapel.js';
import {greek,latin,family,crypt,funeral,vault,funeralSite} from './churchPlan.js';

import {landscapeLights,windowLights} from './illumination.js';
import {daylight} from './daylight.js';
import {width as weatherWidth,height as weatherHeight,wallWeather} from './palaceWeather.js';
import {wicketAngles} from './roseWall.js';
import {gateAngle,gateX,gateZ,hinge} from './parkGate.js';
import {approachPoint} from './mobileTravel.js';
import {districtLoad} from './districtLoad.js';
import {horse,earFlick} from './horse.js';
import {terrain,trees,lakeMargin,lake,fall as smoothStep} from './estate.js';
import {roadSheet} from './roadSurface.js';
import {turfAtlas,turfWidth,turfHeight} from './turf.js';
import {skiffTrail} from './wake.js';
import {aggregate} from './shoreline.js';
import {lakeField} from './lakeMist.js';
import {farmyards,roadMask} from './grounds.js';
import {houseStandard} from './houseStandard.js';
import {feastScenes} from './feastScenes.js';
import {localMesh,sceneSteps,loadSteps,uploadWorkspace,cross,randomStream} from './mesh.js';
import {palaceFires} from './palaceFires.js';
import {firing} from './firing.js';
import {fireView} from './fireView.js';
import {plumes,smokeVertex,smokeFragment} from './hearths.js';
import {leafSheet,sheetSize,prepareLeaves} from './canopy.js';
import {shadowFragment,frame,meshVertex,meshFragment,lightFragment,screenVertex,screenFragment,fallVertex,fallFragment} from './shaders.js';

// The water shader covers a wide rectangle. From a palace window only
// the surveyed lake (plus a margin for the bank) can reflect the sky.
const lakeBounds={
  l:Math.min(...lake.map(p=>p[0]))-12,r:Math.max(...lake.map(p=>p[0]))+12,
  n:Math.min(...lake.map(p=>p[1]))-12,f:Math.max(...lake.map(p=>p[1]))+12,b:0,t:0
};

export async function renderer(canvas,resize,gl,lightweight,buildScene,meter,progress,classic=false,initial=null) {
  // Decode the printed sheets alongside shader preparation on direct entry.
  // Reuse the same images below and keep the ordinary approach lazy.
  const retry=new URL(import.meta.url).searchParams.get('retry');
  const artQuery=retry?'?retry='+encodeURIComponent(retry):'';
  const prints=new Map(),compressed=compressedArt(gl,import.meta.url);
  if(!compressed && /^(library|map-)/.test(new URLSearchParams(globalThis.location?.search).get('view') || '')) {
    for(const file of ['collections.webp','surveys.webp']) {
      const art=new Image();
      art.decoding='async';
      art.src=new URL('../'+file+artQuery,import.meta.url).href;
      prints.set(file,art);
    }
  }
  const timer=gpuClock(gl),memory=accounting(gl),filtering=setFiltering(gl);
  const maxTexture=Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  let current=-1,af=1;
  const vegetation=vegetationBudget(),budget=resolutionBudget(),renderDensity=viewDensity();
  const {FRAMEBUFFER:FB,TEXTURE_2D:T,DEPTH_ATTACHMENT:DEPTH}=gl;
  function program(vertex,fragment) {
    return uniforms(linkProgram(gl,vertex,fragment));
  }
  function uniforms(p) {
    gl.useProgram(p);
    const u={};
    for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++) {
      const uniform=gl.getActiveUniform(p,i);
      if(!uniform) throw new GraphicsError('The graphics driver lost the shader program.');
      const {name}=uniform;
      u[name]=gl.getUniformLocation(p,name);
    }
    for(const [unit,key] of ['grain','shade','reflected','lanes','canopy','weather','walks','paintings','feasts','stations','statuary','wash','parcels','tracks','surveys','woodFloor','collections','sprays','berghaus','iceLace','footMap','estateGrade','ancestors','folios','bedPressure'].entries()) {
      if(u[key]) gl.uniform1i(u[key],unit);
    }
    if(u.riverImage) gl.uniform1i(u.riverImage,2);
    return {p,u};
  }
  // Use one full landscape program for the estate, mirror and Seehaus.
  // All three use the same materials. Only the clipping uniforms change.
  progress('Preparing the light and landscape…');
  const leaves=prepareLeaves();
  const smoke=plumes();
  const [initialLand,depth,plume,waterSky,drySky,ridges]=(await preparePrograms(gl,[
    ['Landscape',meshVertex,lightweight?lightFragment:meshFragment],
    ['Shadows',meshVertex,shadowFragment],
    ['Chimneys',frame+smokeVertex,smokeFragment],
    ['Water',screenVertex,screenFragment],
    ['Sky',screenVertex,'#define SKY_ONLY\n'+screenFragment],
    ['Carpathians',frame+ridgeVertex,frame+ridgeFragment]
  ])).map(uniforms);
  let land=initialLand, simpleLand=lightweight;
  const estateCheck=landscapeCheck(gl);
  progress('Preparing the grounds…');
  await nextFrame();
  checkContext(gl,'landscape preparation');
  clearPlants();
  let blocks;
  const exteriors=await loadSteps(exteriorSteps(function*(){
    blocks=yield* sceneSteps(buildScene);
  }),progress);
  checkContext(gl,'scene construction');
  const lightsAt=landscapeLights();
  const homes=[skiffHome,boathouseHome];
  const craft=homes.map(skiffParts),trackSkiff=skiffTrail();
  const resetModel=new Float32Array(16);
  // Yield between batches so the graphics process can consume uploads
  // before the next set of large typed arrays crosses the process boundary.
  const total=blocks.reduce((sum,b)=>sum+b.data.count*20,0);
  const terrainGrid=!classic && !lightweight && horizonGrid(),screens=[];
  let submitted=0,batch=0;
  const predict=approachPoint();
  const districts=districtLoad(initial,prepareBlock);
  let workspace=uploadWorkspace();
  let capacity=0,counts,offsets;
  function prepareBlock(block) {
    const bytes=block.data.count*20;
    // The original Safari path keeps the authored triangle order, with
    // one vertex buffer per exterior block and no extra index buffer.
    block.data=block.data.forUpload(workspace);
    const detail=prepareDetail(block.data,!classic && !lightweight);
    if(terrainGrid) {
      terrainGrid.include(block.data);
      if(visibleFromPalace(block)) masonryScreens(block.data,screens);
    }
    const packed=terrainGrid && compactGeometry(block.data,detail,workspace);
    block.runs=detail.runs;
    Object.assign(block,buildHierarchy(detail.runs));
    block.base=packed?.base??0;
    if(packed) block.data=packed.data;
    const indices=packed?.indices??detail.indices;
    block.y=15; // Centre of the bounding sphere in mesh.js.
    upload(block);
    if(indices) {
      const indexBuffer=gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);
      memory.buffer(indexBuffer,indices.byteLength);
      transfer(gl.ELEMENT_ARRAY_BUFFER,indices);
      block.step=indices.BYTES_PER_ELEMENT;
      block.indexType=block.step===2?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT;
    }
    submitted+=bytes;
    batch+=bytes+(indices?.byteLength??0);
    if(!classic && block.runs.length>capacity) {
      capacity=block.runs.length;
      if(counts){counts=new Int32Array(capacity);offsets=new Int32Array(capacity);}
    }
  }
  const aspectAtEntry=(canvas.clientWidth||canvas.width)/(canvas.clientHeight||canvas.height);
  let yielded=performance.now();
  for(const block of blocks) {
    if(districts.defer(block,aspectAtEntry))continue;
    prepareBlock(block);
    if(batch>=8*1024*1024 || (initial?.mobile && performance.now()-yielded>=11)) {
      progress('Loading the estate · '+Math.floor(70+30*submitted/total)+'%');
      gl.flush();
      await nextFrame();
      checkContext(gl,'geometry upload');
      batch=0;yielded=performance.now();
    }
  }
  workspace=null;
  progress('Preparing the gardens and water…');
  for(const parts of craft) for(const block of Object.values(parts)) upload(block);
  // Keep adjoining indexed spans in order. Submit them together where
  // supported, particularly along the avenue with the palace in the distance.
  const multi=!classic && !lightweight && gl.getExtension('WEBGL_multi_draw');
  const commands=drawCommands(gl,multi,meter);
  const drawRidges=ridgeRenderer(gl,ridges,commands),drift=mountainDrift();
  counts=new Int32Array(capacity);offsets=new Int32Array(capacity);
  function indexed(block,n) {
    if(n===1) commands.drawElements(gl.TRIANGLES,counts[0],block.indexType,offsets[0]);
    else if(multi) commands.indexed(gl.TRIANGLES,counts,block.indexType,offsets,n);
    else for(let i=0;i<n;i++) commands.drawElements(gl.TRIANGLES,counts[i],block.indexType,offsets[i]);
  }
  function drawVisible(block,test,eye,scale) {
    const {runs,groups,base,step}=block;
    if(!test(block.bounds)) {
      meter?.visibility?.(runs.length,runs.length);
      return;
    }
    let queued=0,active=0;
    let first=-1,last=-1,bound=false;
    for(const group of groups) {
      if(groups.length>1 && !test(group)) continue;
      for(let i=group.start;i<group.end;i++) {
        const run=runs[i];
        if(!test(run)) continue;
        const trim=trimCount(run,eye,scale);
        const count=run.end-run.start-trim;
        if(!count) continue;
        active++;
        if(!bound) {gl.bindVertexArray(block.vao);bound=true;}
        if(trim || base) {
          if(first>=0) commands.drawArrays(gl.TRIANGLES,first,last-first);
          first=last=-1;
          const offset=(trim?base+run.offset:run.start)*step;
          if(queued && offsets[queued-1]+counts[queued-1]*step===offset) {
            counts[queued-1]+=count;
          } else {
            counts[queued]=count;
            offsets[queued++]=offset;
          }
          continue;
        }
        if(queued) {indexed(block,queued);queued=0;}
        if(last!==run.start) {
          if(first>=0) commands.drawArrays(gl.TRIANGLES,first,last-first);
          first=run.start;
        }
        last=run.end;
      }
    }
    meter?.visibility?.(runs.length,runs.length-active);
    if(queued) indexed(block,queued);
    if(first>=0) commands.drawArrays(gl.TRIANGLES,first,last-first);
  }
  function transfer(target,data) {
    const chunk=4*1024*1024;
    if(classic || data.byteLength<=chunk) {
      gl.bufferData(target,data,gl.STATIC_DRAW);
      return;
    }
    gl.bufferData(target,data.byteLength,gl.STATIC_DRAW);
    const bytes=new Uint8Array(data.buffer,data.byteOffset,data.byteLength);
    for(let off=0;off<bytes.length;off+=chunk)
      gl.bufferSubData(target,off,bytes.subarray(off,off+chunk));
  }
  function upload(block) {
    block.vao=gl.createVertexArray();
    gl.bindVertexArray(block.vao);
    block.buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,block.buffer);
    transfer(gl.ARRAY_BUFFER,block.data.bytes.subarray(0,block.data.count*20));
    memory.buffer(block.buffer,block.data.count*20);
    block.count=block.data.count;
    block.radius=Math.sqrt(block.radius);
    block.data=null;
    for(let i=0;i<3;i++) gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);
    gl.vertexAttribPointer(1,4,gl.BYTE,true,20,12);
    gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,false,20,16);
  }
  upload.release=buffer=>memory.buffer(buffer,0);
  const hearthView=fireView(terrain,block=>{upload(block);return block;},block=>{
    upload.release(block.buffer);
    gl.deleteVertexArray(block.vao);
    gl.deleteBuffer(block.buffer);
  });
  const libraryGrate=palaceFires.find(f=>f.use==='library' && f.kind==='open');
  const clapper=makeClapper(),towerBase=terrain(latin.x,latin.z);
  upload(clapper);
  const glazing=localMesh(buildGlass);
  upload(glazing);
  const forcingPanes=localMesh(productionGlass);
  upload(forcingPanes);
  const seeGlass=localMesh(buildSeeGlass);
  upload(seeGlass);
  let portalModel;
  let walker;
  const entranceLeaves=estateDoors(upload,(leaf,matrix)=>{
    gl.uniformMatrix4fv(portalModel,false,matrix);
    draw(leaf);
  });
  const portals=palacePortals(upload,(leaf,matrix)=>{
    gl.uniformMatrix4fv(portalModel,false,matrix);
    draw(leaf);
  });
  const plants=rosePlantings(build=>{
    const block=localMesh(build);
    upload(block);
    return block;
  });
  function drawRoses(program,x,z,test,coarse) {
    plants(x,z,test,(block,matrix)=>{
      gl.uniformMatrix4fv(program.u.model,false,matrix);
      draw(block);
    },coarse);
    gl.uniformMatrix4fv(program.u.model,false,resetModel);
  }
  const drawPonds=pondPass(sheet=>{
    upload(sheet);
    return sheet;
  },sheet=>{
    upload.release(sheet.buffer);
    gl.deleteVertexArray(sheet.vao);
    gl.deleteBuffer(sheet.buffer);
  });
  const drawCrops=cropRenderer(gl,upload,terrain,commands);
  const drawPeonies=peonyRenderer(gl,upload,terrain,commands);
  const drawExteriors=exteriorPass(exteriors,gl,upload,draw);
  const drawBotany=botanicalRender(gl,upload,commands,terrain,woodlandDetail);
  const cart=roadCart(gl,program,commands);
  const drawLowerValley=lowerRenderer(gl,upload,draw);
  const drawForest=forestRender(gl,upload,terrain,()=>{last='';},commands);
  function draw(block) {
    gl.bindVertexArray(block.vao);
    commands.drawArrays(gl.TRIANGLES,0,block.count);
  }
  function texture(unit,w,h,internal,format,type,pixels=null) {
    const tex=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(T,tex);
    gl.texImage2D(T,0,internal,w,h,0,format,type,pixels);
    filtering.add(unit,tex);
    memory.image(tex,w*h*(format===gl.RED?1:format===gl.RG?2:4)*(pixels?4/3:1));
    gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    if(!pixels) for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(T,axis,gl.CLAMP_TO_EDGE);
    return tex;
  }
  texture(21,gridWidth,gridHeight,gl.RG8,gl.RG,gl.UNSIGNED_BYTE,gradePixels());
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(T,axis,gl.CLAMP_TO_EDGE);
  // Unit 17 is shared by the landscape and its depth pass. Premultiply
  // before filtering so transparent texels do not darken the leaf margins.
  const sheet=(await leaves)??leafSheet();
  for(let k=0;k<sheet.length;k+=4) {
    const alpha=sheet[k+3]/255;
    sheet[k]*=alpha;sheet[k+1]*=alpha;sheet[k+2]*=alpha;
  }
  texture(17,sheetSize,sheetSize,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(sheet.buffer));
  gl.texParameteri(T,gl.TEXTURE_MAX_LEVEL,5);
  gl.generateMipmap(T);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const rng=randomStream(18);
  // Pack the lake distance field beside the noise to keep the sampler
  // count unchanged on devices with only sixteen fragment texture units.
  texture(19,iceWidth,iceHeight,gl.R8,gl.RED,gl.UNSIGNED_BYTE,iceStrip());
  gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(T);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const grain=new Uint8Array(4*256*256);
  aggregate(grain);
  for(let i=0;i<65536;i++) {
    const x=lakeField.x+(i%256+.5)*lakeField.width/256,z=lakeField.z+((i>>8)+.5)*lakeField.height/256;
    grain[i*4]=rng()*256;
    grain[i*4+1]=Math.min(255,Math.round(2*lakeMargin(x,z)));
  }
  const grainTexture=texture(0,256,256,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,grain);
  gl.generateMipmap(T);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const laneSize=Math.min(lightweight?1536:3072,gl.getParameter(gl.MAX_TEXTURE_SIZE));
  // Two channels at 1/sqrt(2) the linear size keep the local sheet
  // within the original texture budget. Preserve the fine garden mask.
  const localSize=Math.min(lightweight?1084:2168,laneSize);
  texture(3,localSize,localSize,gl.RG8,gl.RG,gl.UNSIGNED_BYTE,roadMask(localSize,1600,-190,172,true));
  gl.generateMipmap(T);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  // Keep the sharper palace and village masks inside the regional sheet.
  const maskSize=lightweight?1024:2048;
  texture(12,maskSize,maskSize,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,landMask(maskSize,4800,farmyards));
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(T,axis,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(T);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  texture(15,1024,1024,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,roadSheet(hillMask(1024,forestMask(1024))));
  gl.generateMipmap(T);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  texture(13,laneSize,laneSize,gl.R8,gl.RED,gl.UNSIGNED_BYTE,roadMask(laneSize,2*valleyLimit,0,0));
  gl.generateMipmap(T);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  // Soft contact shadows under the distant trees, beyond the detailed
  // shadow map. One metre per texel keeps the second mask small.
  const footing=footShade();
  // The second half stores compacted snow at a finer world scale,
  // without another sampler, draw command or geometry pass.
  const footMap=texture(20,512,1024,gl.R8,gl.RED,gl.UNSIGNED_BYTE);
  let trailVersion=-1;
  const pressureMap=texture(24,512,512,gl.R8,gl.RED,gl.UNSIGNED_BYTE);
  let pressureVersion=-1,pressedBeds=false;
  function updateBeds(wear){
    pressedBeds=!!wear?.active;
    if(!wear?.data||wear.revision===pressureVersion)return;
    const full=pressureVersion<0||wear.width<=0;
    const x=full?0:wear.x,z=full?0:wear.z;
    gl.activeTexture(gl.TEXTURE0+24);
    gl.bindTexture(T,pressureMap);
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH,512);
    gl.texSubImage2D(T,0,x,z,full?512:wear.width,full?512:wear.height,
      gl.RED,gl.UNSIGNED_BYTE,wear.data,z*512+x);
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0);
    gl.activeTexture(gl.TEXTURE2);
    pressureVersion=wear.revision;
    wear.uploaded();
  }
  const cover=new Uint8Array(1600*1600*2);
  markDrive(cover,1600);
  for(const [a,b,r,kind] of trees) {
    if(kind===true || kind==='fixture') continue;
    const radius=Math.max(2,(r-.37)*14);
    if(r>1) continue;
    for(let i=-radius;i<=radius;i++) for(let j=-radius;j<=radius;j++) {
      const x=Math.round(a+990+i),z=Math.round(b+628+j);
      if(x<0 || z<0 || x>=1600 || z>=1600) continue;
      const opacity=Math.max(0,1-(i*i+j*j)/(radius*radius));
      cover[2*(z*1600+x)]=Math.max(cover[2*(z*1600+x)],opacity*250);
    }
  }
  texture(4,1600,1600,gl.RG8,gl.RG,gl.UNSIGNED_BYTE,cover);
  gl.generateMipmap(T);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  {
    const w=lightweight?turfWidth:weatherWidth,h=lightweight?turfHeight:weatherHeight;
    texture(5,w,h,gl.RG8,gl.RG,gl.UNSIGNED_BYTE,turfAtlas(w,h,lightweight?null:wallWeather()));
    gl.generateMipmap(T);
    gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  }
  // Ten centimetres per texel resolves narrow garden walks and the two wickets.
  texture(6,maskSize,maskSize,gl.RG8,gl.RG,gl.UNSIGNED_BYTE,wearMask(roadMask(maskSize,216,12,0),maskSize));
  gl.generateMipmap(T);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  // Load each sheet once, on approach or direct entry. Keep the walk responsive
  // on a slow connection and invalidate even a stationary reduced-motion view.
  function paintings(unit,file) {
    const panels=texture(unit,1,1,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([103,61,32,255]));
    let requested=false;
    return async ()=>{
      if(requested) return;
      requested=true;
      if(compressed && file!=='berghaus.webp' && file!=='ancestors.webp' && file!=='folios.webp'){
        const size=await compressed(file,unit,panels);
        if(size){memory.image(panels,size);last='';return;}
      }
      const art=prints.get(file) ?? new Image();
      prints.delete(file);
      const uploadArt=()=>{
        if(gl.isContextLost()) return;
        gl.activeTexture(gl.TEXTURE0+unit);
        gl.bindTexture(T,panels);
        gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art);
        memory.image(panels,art.naturalWidth*art.naturalHeight*16/3);
        gl.generateMipmap(T);
        gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
        last='';
      };
      if(art.complete && art.naturalWidth) return uploadArt();
      art.onload=async()=>{
        try { await art.decode(); } catch { /* Some browsers only support onload. */ }
        uploadArt();
      };
      if(!art.src || art.complete) {
        art.decoding='async';
        art.src=new URL('../'+file+artQuery,import.meta.url).href;
      }
    };
  }
  // WebGL 2 guarantees at least 32 combined units. The palace pass
  // binds its own artwork independently of the exterior materials.
  const loadCollections=paintings(16,'collections.webp');
  const loadFolios=paintings(23,'folios.webp');
  const loadAncestors=paintings(22,'ancestors.webp');
  const loadGlobe=paintings(18,'berghaus.webp');
  const loadSurveys=paintings(14,'surveys.webp');
  const loadPaintings=paintings(7,'paintings.webp');
  const loadFeasts=paintings(8,'feasts.webp');
  const loadStations=paintings(9,'stations.webp');
  const loadStatuary=paintings(10,'statuary.webp');
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);

  // Keep the shadows at walking scale. Reuse the same texture as the
  // visitor moves between the court, mill, village and gate.
  let size=targetSizes(0,1,classic,lightweight,maxTexture).shadow;
  const shadow=texture(1,size,size,gl.DEPTH_COMPONENT24,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT);
  gl.texParameteri(T,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  const shadowBuffer=gl.createFramebuffer();
  gl.bindFramebuffer(FB,shadowBuffer);
  gl.framebufferTexture2D(FB,DEPTH,T,shadow,0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  // Resolve depth alone. Keep native antialiasing, the opaque colour buffer
  // and the existing sun map. The scope uses a different projection.
  let contact,contactOff=false;
  function contacts(width,height,fy) {
    if(contactOff) return;
    if(!contact) {
      contact={...program(screenVertex,`
        uniform highp sampler2D sceneZ;
        uniform float focal;
        out vec4 colour;
        float invZ(ivec2 p){
          return (1.00002-texelFetch(sceneZ,p,0).r)/.12;
        }
        // Reciprocal depth is linear on a plane. Only concave bends
        // survive the opposing probes. Fade across unrelated silhouettes.
        float bend(ivec2 p,ivec2 stepUV,float z,float pitch,float reach){
          float a=invZ(p-stepUV)-z,b=invZ(p+stepUV)-z;
          float span=max(abs(a),abs(b));
          return clamp((a+b-.06*pitch)/(pitch+span),0.,1.)*
            (1.-smoothstep(.23*reach,reach,span));
        }
        void main(){
          ivec2 p=ivec2(gl_FragCoord.xy),size=textureSize(sceneZ,0);
          float z=invZ(p);
          if(z<=.025) discard;
          ivec2 edge=min(p,size-1-p);
          int border=min(edge.x,edge.y);
          if(border<1) discard;
          float pitch=z/focal;
          int r=min(border,clamp(int(.12*focal*z+.5),1,22));
          int s=max(1,r/3);
          float reach=min(.96*z,z*z+30.*pitch);
          float a=bend(p,ivec2(s,0),z,float(s)*pitch,.36*reach)
                 +bend(p,ivec2(0,s),z,float(s)*pitch,.36*reach);
          if(r>s){
            float b=bend(p,ivec2(r,0),z,float(r)*pitch,.78*reach)
                   +bend(p,ivec2(0,r),z,float(r)*pitch,.78*reach);
            a=mix(a,b,.42);
          }
          colour=vec4(0.,0.,0.,min(.24,.196*a)*smoothstep(.025,.064,z));
        }`),fb:gl.createFramebuffer(),tex:gl.createTexture()};
    }
    const c=contact;
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(T,c.tex);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,c.fb);
    function resolve(){
      gl.blitFramebuffer(0,0,width,height,0,0,width,height,gl.DEPTH_BUFFER_BIT,gl.NEAREST);
    }
    if(width!==c.w || height!==c.h){
      c.w=width;c.h=height;
      gl.drawBuffers([gl.NONE]);
      gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      // The default framebuffer may use packed stencil even when stencil
      // was not requested. Blits require matching underlying formats.
      contactOff=true;
      for(const packed of (c.packed===undefined?[true,false]:[c.packed])){
        gl.texImage2D(T,0,packed?gl.DEPTH24_STENCIL8:gl.DEPTH_COMPONENT24,width,height,0,
          packed?gl.DEPTH_STENCIL:gl.DEPTH_COMPONENT,packed?gl.UNSIGNED_INT_24_8:gl.UNSIGNED_INT,null);
        gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER,gl.STENCIL_ATTACHMENT,T,packed?c.tex:null,0);
        gl.framebufferTexture2D(gl.DRAW_FRAMEBUFFER,DEPTH,T,c.tex,0);
        if(gl.checkFramebufferStatus(gl.DRAW_FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE){
          resolve();
          if(gl.getError()===gl.NO_ERROR){c.packed=packed;contactOff=false;break;}
        }
      }
      memory.image(c.tex,width*height*4);
    } else resolve();
    gl.bindFramebuffer(FB,null);
    if(!contactOff){
      gl.bindVertexArray(null);
      gl.useProgram(c.p);
      gl.uniform1i(c.u.sceneZ,2);
      gl.uniform1f(c.u.focal,height*fy*.5);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.ZERO,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
      commands.drawArrays(gl.TRIANGLES,0,3);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
    }
    gl.bindTexture(T,reflection);
  }
  let lastShadow=-Infinity,lastKitchen=-Infinity;
  const curtains=curtainRound();
  let islandParty=false;
  let gardens=0,shadowGardens;
  let origin,shadowAngle,shadowDir,shadowWickets,shadowDate,season,shadowLaundry,shadowFrost;
  function calendar(u) {
    if(u.pressedBeds) gl.uniform1i(u.pressedBeds,pressedBeds);
    if(u.islandParty) gl.uniform1i(u.islandParty,islandParty);
    if(u.breeze) gl.uniform4fv(u.breeze,breeze);
    if(u.advection) gl.uniform2fv(u.advection,travel);
    if(u.fogDensity) gl.uniform1f(u.fogDensity,season.fog??0);
    if(u.cycle) gl.uniform4fv(u.cycle,season.cycle);
    if(u.groundGlaze) gl.uniform1f(u.groundGlaze,season.glaze??0);
    if(u.snowDepth) gl.uniform1f(u.snowDepth,season.snowDepth??0);
    if(u.front) gl.uniform4fv(u.front,season.sky);
    if(u.weatherFx) gl.uniform4fv(u.weatherFx,season.fx);
    if(u.basinIce) gl.uniform1f(u.basinIce,basinFreeze(season));
    if(u.pondIce) gl.uniform1f(u.pondIce,season.ice||0);
    if(u.rime) gl.uniform1f(u.rime,season.rime);
    if(u.heat) gl.uniform1f(u.heat,season.heat);
    if(u.frostShutdown) gl.uniform1i(u.frostShutdown,season.temp<=0);
    if(u.laundryOut) gl.uniform1i(u.laundryOut,laundryOut(season,light.hour));
    if(u.ordinal) gl.uniform1f(u.ordinal,season.day);
    if(u.gardenMask) gl.uniform1i(u.gardenMask,gardens);
    if(u.marketMask) gl.uniform1i(u.marketMask,marketMask);
    if(u['curtainMask[0]'] && u.lastCurtains!==light) {
      gl.uniform4uiv(u['curtainMask[0]'],curtains(light,season));
      u.lastCurtains=light;
    }
  }
  function cast(x,z,angle,sun,wickets,now,running,rapid) {
    // Refresh at intervals during the swing, and exactly at both stops.
    // Keep the exact projection used to write the depth map until the
    // light moves by about a tenth of a degree. A fresh matrix with an
    // old map would drag shadows across the façade.
    const reusable=origin && gardens===shadowGardens && shadowFrost===(season.temp<=0) && shadowLaundry===laundryOut(season,light.hour) && shadowDate===season.day && holdLight(running,now-lastShadow,Math.hypot(sun[0]-shadowDir[0],sun[1]-shadowDir[1],sun[2]-shadowDir[2]),rapid) &&
       Math.hypot(origin[0]-x,origin[2]-z)<91;
    if(reusable &&
       wickets.every((a,i)=>a===shadowWickets[i] || (a>0 && a<Math.PI/2 && Math.abs(a-shadowWickets[i])<.23)) &&
       (angle===shadowAngle || (angle>0 && angle<Math.PI/2 && Math.abs(angle-shadowAngle)<.16))) return;
    let patch;
    if(reusable && !classic && !lightweight){
      const sites=[];
      if(angle!==shadowAngle) sites.push([gateX,terrain(gateX,gateZ)+3,gateZ,10]);
      wickets.forEach((a,i)=>{
        const w=wicketSites[i];
        if(a!==shadowWickets[i]) sites.push([w.x,21.8,w.z,5]);
      });
      patch=shadowPatch(origin,shadowDir,size,sites);
    }
    if(!patch) lastShadow=now;
    shadowDate=season.day;
    shadowFrost=season.temp<=0;
    shadowGardens=gardens;
    shadowLaundry=laundryOut(season,light.hour);
    shadowAngle=angle;
    shadowWickets=wickets;
    if(!patch) shadowDir=sun;
    if(!patch) origin=Math.hypot(x,z-35)<91?[0,17,35]:
      [Math.round(x/80)*80,terrain(x,z)+6,Math.round(z/80)*80];
    gl.bindFramebuffer(FB,shadowBuffer);
    gl.viewport(0,0,size,size);
    if(patch){gl.enable(gl.SCISSOR_TEST);gl.scissor(...patch.rect);}
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(depth.p);
    calendar(depth.u);
    gl.uniform1i(depth.u.depthOnly,1);
    gl.uniform4fv(depth.u.wickets,wickets);
    gl.uniform4f(depth.u.gate,gateX,gateZ,hinge,angle);
    gl.uniform3fv(depth.u.shadowOrigin,origin);
    gl.uniform3fv(depth.u.shadowDir,shadowDir);
    const lit=patch?.test??sunTest(origin,shadowDir),observer=[x,terrain(x,z)+2,z];
    for(const b of blocks) if(b.vao && Math.hypot(b.x-origin[0],b.z-origin[2])<215+b.radius) {
      if(classic) draw(b);
      // Use a stable shadow texel footprint, with full near geometry and
      // progressively simpler distant casters. This pass never uses camera occlusion.
      else drawVisible(b,lit,observer,2.2/size);
    }
    drawRoses(depth,x,z,lit,true);
    drawPeonies(...origin,season.day,true);
    drawForest(origin[0],origin[2]);
    if(patch) gl.disable(gl.SCISSOR_TEST);
    return true;
  }

  const findReach=riverSurvey(channels,burns,[millProfile,wasteProfile],
    e=>[riverX(-e),-e,riverLevel(e),halfChannel(-e)],flowing);
  let riverTarget,reach,riverPending=false;
  const clearRiver=new Float32Array(4);
  // One lazy, fixed-size colour/depth pair. Reuse sampler slot 2 and
  // leave the lake target intact when both waters appear on screen.
  function allocateRiver(small) {
    const width=Math.min(maxTexture,small?320:512),height=Math.floor(width*5/8);
    const fb=gl.createFramebuffer(),image=gl.createTexture(),depth=gl.createRenderbuffer();
    if(fb && image && depth) {
      gl.bindFramebuffer(FB,fb);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(T,image);
      gl.texImage2D(T,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(T,axis,gl.CLAMP_TO_EDGE);
      gl.framebufferTexture2D(FB,gl.COLOR_ATTACHMENT0,T,image,0);
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,width,height);
      gl.framebufferRenderbuffer(FB,DEPTH,gl.RENDERBUFFER,depth);
      const ok=gl.checkFramebufferStatus(FB)===gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(FB,null);
      gl.bindTexture(T,reflection);
      if(ok) {
        memory.image(image,width*height*4);
        memory.image(depth,width*height*2);
        return {fb,image,width,height};
      }
    }
    gl.deleteFramebuffer(fb);gl.deleteTexture(image);gl.deleteRenderbuffer(depth);
    return false;
  }

  const mirror=gl.createFramebuffer();
  let {width:w,height:h}=targetSizes(0,1,classic,lightweight,maxTexture);
  gl.bindFramebuffer(FB,mirror);
  const reflection=texture(2,w,h,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE);
  gl.framebufferTexture2D(FB,gl.COLOR_ATTACHMENT0,T,reflection,0);
  const depthBuffer=gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER,depthBuffer);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
  gl.framebufferRenderbuffer(FB,DEPTH,gl.RENDERBUFFER,depthBuffer);
  gl.bindFramebuffer(FB,null);

  memory.image(depthBuffer,w*h*4);
  function targets(level,scale,water){
    const sizes=targetSizes(level,scale,classic,lightweight,maxTexture);
    if(sizes.shadow!==size){
      size=sizes.shadow;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(T,shadow);
      gl.texImage2D(T,0,gl.DEPTH_COMPONENT24,size,size,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
      gl.bindFramebuffer(FB,shadowBuffer);
      memory.image(shadow,size*size*4);
      origin=kitchenSun=null;
    }
    if(water && sizes.width!==w){
      w=sizes.width;h=sizes.height;
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(T,reflection);
      gl.texImage2D(T,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.bindRenderbuffer(gl.RENDERBUFFER,depthBuffer);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
      gl.bindFramebuffer(FB,mirror);
      memory.image(reflection,w*h*4);
      memory.image(depthBuffer,w*h*4);
      reflectedView=null;
    }
    if(gl.checkFramebufferStatus(FB)!==gl.FRAMEBUFFER_COMPLETE) throw new GraphicsError('Render target allocation failed');
    gl.bindFramebuffer(FB,null);
  }
  await nextFrame();
  checkContext(gl,'texture upload');
  const getPalace=preparePalace(gl,upload,commands,!lightweight);
  const drawClock=schoolClock(mesh=>{upload(mesh);return mesh;});
  const staff=household(mesh=>{upload(mesh);return mesh;});
  const patches=roadPatches(terrain);
  const birds=createBirds();
  let flock;
  let reflectedView,mirrorDue=false,wasRunning=false;
  let renderScale=1;
  const breeze=new Float32Array(4);
  let travel;
  let moreExteriors=false;
  let last='', lastWater=-1, drawHorse, drawCoach, lastHorse;
  let streamX,streamZ,streamSeason,nearStream=false;
  const bones=poseBuffer();
  let movingStud=false,lastStud=0;
  let palace,rooms,panes,fall,serviceShader,serviceWash,yardShader,yardWash,lastYard;
  function furnishPalace(approaching) {
    const interior=getPalace(approaching);
    if(!interior) return;
    rooms=interior.draw;
    texture(11,washWidth,washHeight,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,interior.lights);
    gl.bindVertexArray(null);
  }
  const apertures=roomWindows();
  function admitLight(u,id) {
    const panes=apertures(id,light.sun);
    if(!panes) return;
    gl.uniform1i(u.openingCount,panes.length/12);
    if(panes.length) gl.uniform4fv(u['lightsInWall[0]'],panes);
  }
  const indoor=prepareRooms(gl,upload,!lightweight);
  const studDetail=drawStudDetail(upload,draw);
  const drawRoom=indoorDrawer(gl,commands);
  const kitchenWalls=[kitchen,kitchenUpper,kitchenAttic].flatMap(p=>servicePartitions(p,serviceFloor+p.base));
  const annexeWalls=[...servicePartitions(lower,serviceFloor),...servicePartitions(upper,serviceFloor+flight),...servicePartitions(attic,serviceFloor+2*flight)];
  const kitchenSize=Math.min(size,1536);
  let kitchenCaster,kitchenSun;
  function castKitchen(mesh,now,running) {
    const sun=light.solar;
    if(sun[1]<=.01 || (!origin && kitchenSun &&
      holdLight(running,now-lastKitchen,Math.hypot(...sun.map((v,i)=>v-kitchenSun[i]))))) return;
    lastKitchen=now;
    kitchenCaster??=program(kitchenDepth,'void main(){}');
    kitchenSun=sun;
    origin=null; // Force a new exterior pass when leaving the building.
    gl.bindFramebuffer(FB,shadowBuffer);
    gl.viewport(0,0,kitchenSize,kitchenSize);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(kitchenCaster.p);
    gl.uniform3fv(kitchenCaster.u.kitchenSun,sun);
    draw(mesh);
    gl.bindFramebuffer(FB,null);
    gl.viewport(0,0,canvas.width,canvas.height);
  }
  // The pennon and the cloth share one small streaming buffer. Keep its
  // VAO and allocation across frames, including when the flag is lowered.
  const standard=houseStandard((mesh,block)=>{
    if(!block) {
      upload(mesh);
      mesh.capacity=mesh.count;
      return mesh;
    }
    const {count,bytes}=mesh.data;
    gl.bindBuffer(gl.ARRAY_BUFFER,block.buffer);
    if(count>block.capacity) {
      block.capacity=count;
      gl.bufferData(gl.ARRAY_BUFFER,count*20,gl.DYNAMIC_DRAW);
      memory.buffer(block.buffer,count*20);
    }
    gl.bufferSubData(gl.ARRAY_BUFFER,0,bytes.subarray(0,count*20));
    block.count=count;
    return block;
  });
  const feasts=feastScenes(block=>{
    Object.assign(block,indoorRanges(block.data));
    upload(block);
    return block;
  },block=>{
    upload.release(block.buffer);
    gl.deleteBuffer(block.buffer);
    gl.deleteVertexArray(block.vao);
  });
  function ornaments(name,seen) {
    const block=feasts.get(name);
    if(block) drawRoom(block,seen);
  }
  const localRooms=new Map();
  // Village interiors are self-contained. Retain only the current one,
  // including while the visitor stands across its threshold.
  let villageRoom;

  function localRoom(plan,build) {
    if(plan.holding!==undefined && villageRoom!==plan){
      const old=localRooms.get(villageRoom);
      if(old){
        upload.release(old.buffer);
        gl.deleteBuffer(old.buffer);
        gl.deleteVertexArray(old.vao);
        localRooms.delete(villageRoom);
      }
      villageRoom=plan;
    }
    if(!localRooms.has(plan)) {
      const mesh=localMesh(build);
      Object.assign(mesh,indoorRanges(mesh.data));
      upload(mesh);
      localRooms.set(plan,mesh);
    }
    return localRooms.get(plan);
  }
  const cemeterySite=funeralSite(terrain);
  const buildVault=()=>buildFamilyVault(cemeterySite);
  const buildFuneral=()=>buildFuneraryInterior(cemeterySite);
  const ribbons=new Float32Array(72);
  let ribbonCount=0;
  let drawFireworks, flash, light, litMinute, pending, lastLight=-Infinity;
  const lights=new Float32Array(61*3),pulse=new Float32Array(4),litAir=new Float32Array(3);
  const beam=new Float32Array(3);
  let silver=0;
  function lighting(u) {
    if(u.ribbonCount) {
      gl.uniform1i(u.ribbonCount,ribbonCount);
      if(ribbonCount) gl.uniform4fv(u['ribbons[0]'],ribbons,0,ribbonCount*8);
    }
    if(u.flashTint && u.lastFlash!==flash) {
      if(flash) {
        gl.uniform3f(u.flashOrigin,flash.x,flash.y,flash.z);
        gl.uniform3f(u.flashTint,flash.r,flash.g,flash.b);
      } else gl.uniform3f(u.flashTint,0,0,0);
      u.lastFlash=flash;
    }
    if(u['windowLights[0]'] && u.lastLight!==light) {
      gl.uniform3fv(u['windowLights[0]'],lights);
      u.lastLight=light;
    }
    calendar(u);
    if(u.solar) gl.uniform3fv(u.solar,light.solar);
    if(u.sunBand) gl.uniform4fv(u.sunBand,light.sunBand);
    if(u.moonSun) gl.uniform3fv(u.moonSun,light.moonSun);
    if(u.moonDisc) gl.uniform4f(u.moonDisc,...light.moon,light.radius);
    if(u.nightLight) gl.uniform4f(u.nightLight,light.nightSky,light.fraction,light.lunar,light.sidereal);
    gl.uniform3fv(u.sun,light.sun);
    if(u.lightning) gl.uniform4fv(u.lightning,pulse);
    gl.uniform3fv(u.ambientTint,pulse[3]?litAir:light.ambient);
    gl.uniform3fv(u.beam,beam);
    if(u.moonGlitter) gl.uniform1f(u.moonGlitter,silver);
    if(u.shadowDir) gl.uniform3fv(u.shadowDir,shadowDir??light.sun);
    if(u.hour) gl.uniform1f(u.hour,light.hour);
    if(u.dusk) gl.uniform1f(u.dusk,light.dusk);
  }
  return (camera,seconds,still=false,minutes=900,running=false,report)=>{
    // The shadow and mirror passes are expensive on integrated GPUs.
    // Sample the latest clock and camera when the previous frame is ready,
    // without blocking the interface or queuing obsolete time-lapse frames.
    const now=performance.now();
    const busy=!!pending && gl.clientWaitSync(pending,0,0)===gl.TIMEOUT_EXPIRED;
    if(meter?.enabled) meter.poll(now,busy);
    if(busy) return false;
    if(pending) {
      gl.deleteSync(pending);
      pending=null;
      if(!classic) budget.ready(now);
      vegetation.ready(now);
    }
    if(estateCheck.failed(now)) {
      if(simpleLand) throw new EmptyLandscape('No visible estate geometry with the light landscape shader.');
      // Keep the same camera, geometry, controls and WebGL context. Only
      // replace the landscape program, and redraw even a stationary view.
      try {
        land=program(meshVertex,lightFragment);
      } catch(error) {
        if(gl.isContextLost() || !(error instanceof GraphicsError)) throw error;
        throw new EmptyLandscape(error.message);
      }
      gl.deleteProgram(initialLand.p);
      simpleLand=true;
      last=null;
      reflectedView=null;
      console.warn('Empty estate draw. Using the light landscape shader.');
    }
    const {x,y,z,yaw,pitch,parish}=camera;
    updateBeds(camera.gardenWear);
    const agl=surveyHeight(camera);
    const level=levelOf(camera);
    const scale=classic?1:renderDensity(camera,budget.scale,now);
    if(current!==level){
      current=level;
      vegetation.configure(classic||lightweight?0:level);
      af=filtering.set(lightweight||classic?1:profiles[level].af);
      targets(level,scale,false);
      if(!level) drawExteriors.clear?.();
      renderScale=-1;
      last='';
    }
    if(resize && renderScale!==scale) {
      renderScale=scale;
      resize(scale);
    }
    const ahead=camera.mobile?predict(camera,now):null;
    const rapid=!!ahead && !camera.lockResolution && (camera.mounted || camera.carriage || camera.economy || camera.mapRoute?.effectiveRate>1);
    if(districts.count) {
      const ready=districts.advance(camera,canvas.width/canvas.height,ahead);
      gl.bindVertexArray(null);
      if(!ready){gl.flush();return false;}
    }
    const threshold=doorwayView(camera);
    const shift=threshold?.service?threshold.y-threshold.insideY:0;
    const eyeRise=groundLift(x,z);
    const outsideY=y+(camera.service?shift:0);
    const chapel=parish===family, enclosed=camera.inPalace || chapel || parish===crypt || parish===funeral || parish===vault || !!camera.service;
    if(!agl && !rooms && !enclosed && (Math.hypot(x,z+20)<165 || (ahead && Math.hypot(ahead.x,ahead.z+20)<165))) getPalace.warm();
    const showBotany=!agl && camera.detailed && !enclosed && !camera.inSee && !parish;
    // Fetch the two sheets at different points on the approach. A direct
    // arrival still requests both straight away in the indoor pass.
    if(!agl && !enclosed && Math.abs(x)<54 && z> -66 && z<20) {
      loadCollections();
      if(z> -56 && z<14) {
        loadSurveys();
        if(!rooms && !lightweight) furnishPalace(true);
      }
    }
    if(!agl && !enclosed && !lightweight) {
      if(Math.abs(x-family.x)<23 && Math.abs(z-family.z)<23) {
        indoor.approach('chapel');
        loadStatuary();
      } else if(x>0 && x<282 && z<0 && z> -370) {
        let nearest,dist=18**2;
        for(const door of serviceDoors) {
          const d=(x-door.x)**2+(z-door.z)**2;
          if(d<dist && (!yardPlans.has(door.service) || d<8**2)) {nearest=door;dist=d;}
        }
        if(!nearest && ahead && !camera.mounted && !camera.carriage) {
          for(const door of serviceDoors) {
            const d=(ahead.x-door.x)**2+(ahead.z-door.z)**2;
            if(d<dist && d<100){nearest=door;dist=d;}
          }
        }
        if(nearest) indoor.approach(nearest.service);
      }
    }
    if(chapel) loadStatuary();
    if(parish===funeral || Math.hypot(x-funeral.x,z-funeral.z)<20) loadStations();
    const nahujNearby=nearNahujChurch(x,z);
    const monasteryNearby=Math.abs(z+4500)<220 && Math.abs(x+50)<220;
    const liszniaNearby=Math.abs(z+6320)<220 && Math.abs(x-1764)<220;
    if(nahujNearby || monasteryNearby || liszniaNearby || parish || x< -660 && z< -30 && z> -150) loadPaintings();
    if(nahujNearby || monasteryNearby || parish===greek || Math.abs(x-greek.x)<34 && Math.abs(z-greek.z)<34) loadFeasts();
    if(parish===latin || Math.abs(x-latin.x)<34 && Math.abs(z-latin.z)<34) {
      loadStations();
      loadStatuary();
    }
    const {width,height}=canvas;
    const angle=gateAngle(x,z,still);
    // Limit sky and mirror updates with a stationary camera. A manual
    // time edit, or stopping the clock, always displays the exact instant.
    const feast=feasts.update(report.day,minutes,camera.detailed);
    const {day,sky:[cloud,rain,snow],heat}=report;
    const falling=!camera.inCastle && !still && !enclosed && !glassRoom(x,z) && !parkSheltered(camera) && !seeSheltered(camera) && !officeShelter(camera) && !worksShelter(camera) && !nahujShelter(camera) && !iceShelter(x,z,camera.aerial) && !camera.inSee && !parish && rain+snow>.035;
    const paused=wasRunning && !running;
    wasRunning=running;
    const celebration=Number.isFinite(camera.fireworks);
    islandParty=islandFeast(day,celebration);
    const relight=celebration!==(lights[0]>0) || paused || report!==season || minutes!==litMinute && (!running || !light ||
      // At fast time-lapse the disc can travel its own diameter
      // between two ordinary lighting updates. Keep the shadow budget
      // separate and track the low sun on every such displayed frame.
      (now-lastLight>=33 || (light.sunBand[2]>.02 && Math.abs(minutes-litMinute)>.08))
      && Math.abs(minutes-litMinute)>=1/60);
    if(relight) {
      season=report;
      gardens=gardenMask(report,minutes/60);
      light=daylight(minutes,day,report);
      windowLights(light,lights,celebration,day);
      const dim=(1-.88*cloud*cloud)*(1-.8*report.storm);
      light.beam=light.beam.map(v=>v*dim);
      light.ambient=light.ambient.map((v,i)=>v*(1-cloud*[.21,.17,.12][i]+heat*[.06,.01,-.06][i]-report.storm*[.31,.28,.22][i]));
      litMinute=minutes;
      lastLight=now;
    }
    const wickets=wicketAngles(x,z,still);
    const aspect=width/height, fy=Math.min(1,Math.sqrt(aspect))/Math.tan((camera.fov??57)*Math.PI/360), fx=fy/aspect;
    const forward=[Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];
    const right=[Math.cos(yaw),0,Math.sin(yaw)], up=cross(right,forward);
    // Cull the strips hidden by the eyepiece as well as the normal frustum.
    const position=[x,outsideY,z],lens=Math.max(fx,fy);
    const inView=camera.scope ? viewTest(position,forward,right,up,lens,lens,eyeRise)
      : viewTest(position,forward,right,up,fx,fy,eyeRise);
    const outdoors=camera.inPalace?palaceWindows(camera,inView):enclosed?null:inView;
    const bolt=outdoors && camera.lightning;
    pulse[3]=bolt?.power??0;
    if(bolt) {
      const dx=bolt.x-x,dy=bolt.y-y,dz=bolt.z-z,d=Math.hypot(dx,dy,dz);
      pulse[0]=dx/d; pulse[1]=dy/d; pulse[2]=dz/d;
      for(let i=0;i<3;i++) litAir[i]=light.ambient[i]+bolt.power*(.53+.09*i);
    }
    const staffDue=staff.update(camera,seconds,minutes,report,still,outdoors);
    const patchVersion=patches.update(camera,report);
    const birdDue=birds.update(camera,seconds,minutes,report,still,outdoors,now);
    windFrame(report,seconds,!outdoors,breeze);
    travel=drift(seconds,breeze);
    silver=0;
    beam.set(light.beam);
    if(light.lunar>0 && light.solar[1]<-.035) {
      const cloudAtMoon=moonCloud(grain,light,report,travel);
      const moon=moonlight(light,report,cloudAtMoon);
      silver=moon.silver;
      for(let i=0;i<3;i++) beam[i]*=moon.direct;
    }
    const fires=smoke.collect(x,z,outdoors,light.hour,report);
    if(meter?.enabled){timer.begin();meter.pass?.('shadow');}
    const recast=outdoors && cast(x,z,angle,light.sun,wickets,now,running,rapid);
    // From the crest, a level gaze takes in both millponds. The near-bank
    // pitch shortcut would leave their bed dry. At this distance fade to
    // a filtered sky reflection and avoid drawing the valley a second time.
    const lakeVisible=outdoors && y>0 && (y>50 ? outdoors(lakeBounds) :
      Math.abs(x)<1040 && z<1320 &&
      (z>135 || ((z> -5 || camera.inPalace) && forward[2]>-.45) || pitch<-.25) &&
      outdoors(camera.inPalace?lakeBounds:{l:-560,r:560,t:0,b:0,n:128,f:900}));
    const distantWater=lakeVisible && y>55 ? smoothStep(55,100,y)*smoothStep(300,505,Math.hypot(
      Math.max(0,x-lakeBounds.r,lakeBounds.l-x),Math.max(0,z-lakeBounds.f,lakeBounds.n-z))) : 0;
    const mirrorLake=lakeVisible && distantWater<1;
    if(mirrorLake && targetSizes(level,scale,classic,lightweight,maxTexture).width!==w) targets(level,scale,true);
    const display=fireworkFrame(camera.fireworks,still);
    // A shell behind the viewer can still light the shore in front.
    ribbonCount=mirrorLake?lakeRibbons(display,still,x,z,ribbons):0;
    flash=(outdoors || camera.inPalace) && display!==null?fireworkFlash(display,still):null;
    const fireworks=display!==null && outdoors && (outdoors(fireworkBounds) || mirrorLake) ? display : null;
    // Keep geometry stable across adaptive pixel-density changes. The
    // reflection has its own pixel footprint, independent of the display.
    const maxHeight=innerHeight*pixelRatio(innerWidth,innerHeight,devicePixelRatio,1,false,lightweight,classic,level);
    const detailScale=1/Math.max(720,maxHeight*fy*.48);
    const boats=camera.boats??homes;
    const showRooms=camera.inPalace || (!courtViewer(camera) && !enclosed && !parish && !camera.inSee &&
      Math.abs(x)<102 && z<36 && z> -81 && y<49 &&
      inView({l:-89,r:89,n:-62,f:3,b:palaceFloor-.2,t:palaceFloor+14}));

    let drawWalker;
    function pass(reflect,capture=null) {
      if(meter?.enabled) meter.pass?.(reflect?'lake':'view');
      const flip=([a,b,c])=>[a,reflect?-b:b,c];
      const eye=capture?.eye??flip([x,outsideY,z]), f=capture?.forward??flip(forward);
      const u=capture?.up??flip(up),r=capture?.right??right;
      const seen=reflect?viewTest(eye,f,r,u,fx,fy,capture?0:-eyeRise):interiorView(camera,inView);
      gl.bindFramebuffer(FB,capture?riverTarget.fb:reflect?mirror:null);
      gl.viewport(0,0,capture?riverTarget.width:reflect?w:width,capture?riverTarget.height:reflect?h:height);
      if(capture) gl.clearBufferfv(gl.COLOR,0,clearRiver);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(T,reflect?grainTexture:reflection);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      let lamp;
      function set(prog) {
        gl.useProgram(prog.p);
        const loc=prog.u;
        if(loc.handLamp) {
          if(lamp) gl.uniform4fv(loc.handLamp,lamp);
          else gl.uniform4f(loc.handLamp,0,0,0,0);
        }
        if(loc.craftLevel) gl.uniform1i(loc.craftLevel,reflect?0:level);
        lighting(loc);
        if(loc.eyeLift) gl.uniform1f(loc.eyeLift,capture?0:reflect?-eyeRise:eyeRise);
        if(prog===waterSky) gl.uniform3f(loc.eye,x,outsideY+eyeRise,z);
        else gl.uniform3fv(loc.eye,eye);
        gl.uniform3fv(loc.rightDir,r);
        gl.uniform3fv(loc.forwardDir,f);
        gl.uniform3fv(loc.upDir,u);
        gl.uniform2f(loc.lens,fx,fy);
        if(loc.surveyHeight) gl.uniform1f(loc.surveyHeight,agl);
        if(loc.scopeView) gl.uniform1i(loc.scopeView,camera.scope?1:0);
        gl.uniform1f(loc.wake,reflect?0:camera.wake);
      }
      if(capture) {
        set(land);
        const loc=land.u;
        gl.uniform1i(loc.mirrored,true);
        gl.uniform1i(loc.reachCapture,true);
        gl.uniform1i(loc.reachActive,false);
        gl.uniform4fv(loc.reachPlane,capture.plane);
        gl.uniform1i(loc.inRoof,false);
        gl.uniform1i(loc.openPalace,false);
        gl.uniform1i(loc.detailed,false);
        gl.uniform4f(loc.interior,0,0,0,0);
        gl.uniformMatrix4fv(loc.model,false,resetModel);
        gl.uniform4fv(loc.wickets,wickets);
        gl.uniform4f(loc.gate,gateX,gateZ,hinge,angle);
        gl.uniform1f(loc.clock,seconds);
        gl.uniform3fv(loc.shadowOrigin,origin??position);
        const radius=riverTarget.width===320?88:118;
        const nearby=b=>b.r>=x-radius && b.l<=x+radius && b.f>=z-radius && b.n<=z+radius && seen(b);
        for(const b of blocks) if(b.vao && nearby(b.bounds))
          drawVisible(b,nearby,eye,1/Math.max(155,riverTarget.height*fy*.45));
        drawForest.reflect(x,z,nearby);
        gl.uniform1i(loc.reachCapture,false);
        return;
      }
      if(!reflect && camera.walker) {
        walker??=skinnedWalker(gl,program,upload,draw);
        const prepared=walker(camera,light,set,enclosed||!!parish||camera.inSee||camera.inCastle,seconds,origin??position);
        drawWalker=prepared.draw;
        lamp=prepared.lamp;
      }
      // Keep a common eye height across the sill even where a yard
      // room is modelled against its own local vertical datum.
      const overlap=!reflect && threshold;
      const roomId=camera.service || overlap?.service;
      const roomParish=parish || overlap?.parish;
      const roomShift=overlap?shift:0;
      const roomSeen=roomShift?viewTest([x,outsideY-roomShift,z],f,right,u,fx,fy):seen;
      if(enclosed && !overlap && !camera.inPalace && parish!==vault && parish!==crypt) {
        set(land);
        gl.uniform1i(land.u.mirrored,false);
        gl.uniform4f(land.u.interior,0,0,0,0);
        portalModel=land.u.model;
        entranceLeaves(camera,seen,still,false,true);
        gl.uniformMatrix4fv(portalModel,false,resetModel);
      }
      function hearths(shader,test) {
        if(reflect) return;
        hearthView.paint(camera,test,light.hour,report,seconds,still,(block,matrix)=>{
          gl.uniformMatrix4fv(shader.u.model,false,matrix||resetModel);
          draw(block);
        });
        gl.uniformMatrix4fv(shader.u.model,false,resetModel);
      }
      const yard=yardPlans.get(roomId);
      if(yard) {
        const interior=indoor.get(yard.id);
        yardShader??=program('#define STUD_INTERIOR\n#define PALACE_INTERIOR\n#define SERVICE_INTERIOR\n'+meshVertex,yardFragment);
        yardWash??=texture(2,washSize,washSize,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE);
        gl.bindTexture(T,yardWash);
        if(lastYard!==yard.id) {
          gl.texSubImage2D(T,0,0,0,washSize,washSize,gl.RGBA,gl.UNSIGNED_BYTE,interior.wash);
          lastYard=yard.id;
        }
        set(yardShader);
        if(roomShift) gl.uniform3f(yardShader.u.eye,x,outsideY-roomShift,z);
        movingStud=poseStud(interior.rigs,seconds,still,seen,bones);
        lastStud=seconds;
        if(interior.rigs.length) gl.uniform4fv(yardShader.u['bones[0]'],bones);
        gl.uniform4f(yardShader.u.plan,yard.x,yard.z,yard.w,yard.d);
        gl.uniform1f(yardShader.u.forge,yard.kind==='forge'?1:0);
        gl.uniform1f(yardShader.u.sill,['cottage','laundry'].includes(yard.kind)?1:1.45);
        gl.uniform1f(yardShader.u.roofHeight,yard.kind==='glass'?-yard.h:yard.h);
        drawRoom(interior,roomSeen);
        if(camera.service) hearths(yardShader,roomSeen);
        if(yard.kind==='cottage') ornaments('village',seen);
        if(camera.detailed && !reflect && interior.rigs.length)
          moreExteriors=studDetail(yard,interior.rigs,seen,x,z);
        if(!overlap) return;
      }
      if(!yard && roomId && !villageRooms.has(roomId) && roomId!=='inn' && roomId!=='mill') {
        const interior=indoor.get(roomId);
        if(!serviceShader) {
          serviceShader=program('#define PALACE_INTERIOR\n#define SERVICE_INTERIOR\n'+meshVertex,serviceFragment);
          // Unit 2 is otherwise used for lake reflections, rebound each pass.
          serviceWash=texture(2,480,384,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,indoor.lights);
        }
        gl.bindTexture(T,serviceWash);
        if(roomId==='kitchen') castKitchen(interior,now,running);
        set(serviceShader);
        if(roomId==='annexe') admitLight(serviceShader.u,'annexe');
        gl.uniform3fv(serviceShader.u.kitchenSun,kitchenSun??light.sun);
        gl.uniform1f(serviceShader.u.kitchenScale,kitchenSize/size);
        if(camera.service) hearths(serviceShader,roomSeen);
        drawRoom(interior,wallVisibility(camera,seen,roomId==='kitchen'?kitchenWalls:annexeWalls));
        if(!overlap) return;
      }
      if(showRooms && !reflect) {
        if(camera.inPalace && camera.palaceRise>=3 && x< -17 && x> -66 && z> -14 && z<1) {
          loadAncestors();
          if(x> -31)loadFolios();
          loadGlobe();
        }
        if(camera.inPalace && camera.palaceRise<3 && Math.abs(x+23.73)<11 && Math.abs(z+3.74)<9) loadGlobe();
        if(!palace) {
          loadSurveys();
          loadCollections();
          palace=program('#define PALACE_INTERIOR\n'+meshVertex,palaceFragment);
          if(!rooms) furnishPalace(false);
          panes=localMesh(buildPanes);
          upload(panes);
        }
        set(palace);
        gl.uniform1f(palace.u.fromGarden,exteriorLight(camera));
        gl.uniform1f(palace.u.glassTime,still?0:seconds);
        // Supply the temperature before the opaque pass as well as the glass pass.
        gl.uniform1f(palace.u.outsideTemp,report.temp);
        if(palace.u.libraryEmbers) {
          const heat=libraryGrate?firing(libraryGrate,light.hour,report):0;
          const pulse=still?1:1+.047*Math.sin(7.3*seconds)+.029*Math.sin(13.1*seconds);
          gl.uniform1f(palace.u.libraryEmbers,heat<.045?0:heat*pulse);
        }
        gl.uniform1i(palace.u.treeLit,feast.treeLit);
        rooms(camera,still,seen,palace.u.model);
        gl.uniformMatrix4fv(palace.u.model,false,resetModel);
        ornaments('palace',seen);
        if(camera.inPalace) hearths(palace,seen);
        if(!outdoors) return;
      }
      const inRoof=camera.inPalace && y>palaceFloor+11.12 && !reflect;
      set(land);
      gl.uniform1i(land.u.reachActive,!reflect && !!reach);
      if(!reflect && reach) {
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(T,riverTarget.image);
        gl.uniform4fv(land.u.reachPlane,reach.plane);
        gl.uniform3fv(land.u.reachEye,reach.eye);
        gl.uniform3fv(land.u.reachForward,reach.forward);
        gl.uniform3fv(land.u.reachRight,reach.right.map(v=>v*reach.fx));
        gl.uniform3fv(land.u.reachUp,reach.up.map(v=>v*reach.fy));
      }
      const localLamps=land.u.lampCount && lightsAt(x,z);
      if(localLamps) {
        gl.uniform1i(land.u.lampCount,localLamps.length/4);
        if(localLamps.length) gl.uniform4fv(land.u['lamps[0]'],localLamps);
      }
      if(footing.update(x,z)){
        gl.activeTexture(gl.TEXTURE0+20);
        gl.bindTexture(T,footMap);
        gl.texSubImage2D(T,0,0,0,512,512,gl.RED,gl.UNSIGNED_BYTE,footing.data);
        gl.activeTexture(gl.TEXTURE2);
      }
      gl.uniform2f(land.u.footOrigin,footing.left,footing.top);
      const marks=camera.snowMarks;
      if(marks?.active) {
        if(trailVersion!==marks.revision) {
          // Preserve dirty bounds through skipped frames and upload once
          // even when the same landscape is reflected in the lake.
          const full=trailVersion<0 || !marks.width;
          const u=full?0:marks.x,v=full?0:marks.z;
          gl.activeTexture(gl.TEXTURE0+20);
          gl.bindTexture(T,footMap);
          gl.pixelStorei(gl.UNPACK_ROW_LENGTH,512);
          gl.texSubImage2D(T,0,u,512+v,full?512:marks.width,full?512:marks.height,
            gl.RED,gl.UNSIGNED_BYTE,marks.data,v*512+u);
          gl.pixelStorei(gl.UNPACK_ROW_LENGTH,0);
          gl.activeTexture(gl.TEXTURE2);
          trailVersion=marks.revision;
          marks.uploaded();
        }
        gl.uniform3f(land.u.trailOrigin,marks.left,marks.top,1);
      } else gl.uniform3f(land.u.trailOrigin,0,0,0);
      if(camera.inSee || parish || camera.service) {
        const id=camera.inSee?(camera.seeLevel===1?'see-upper':'see'):chapel?'chapel':parish===latin?'latin':parish===greek?'greek':camera.service;
        admitLight(land.u,parish===funeral?'funeral':id);
      }
      if(land.u.relief) gl.uniform1f(land.u.relief,showBotany && !reflect?2*vegetation.bonus:0);
      gl.uniform1i(land.u.detailed,!!camera.detailed && !reflect);
      gl.uniform1i(land.u.openPalace,showRooms && !reflect);
      gl.uniform1i(land.u.inRoof,inRoof);
      if(camera.inSee) gl.uniform4f(land.u.interior,house.x,house.floor,house.z,3);
      else if(parish===latin || parish===greek) gl.uniform4f(land.u.interior,parish.x,terrain(parish.x,parish.z),parish.z,parish===greek?2:1);
      else gl.uniform4f(land.u.interior,0,0,0,0);
      gl.uniform4fv(land.u.wickets,wickets);
      gl.uniform4f(land.u.gate,gateX,gateZ,hinge,angle);
      gl.uniform1f(land.u.clock,seconds);
      gl.uniform3fv(land.u.shadowOrigin,origin??position);
      gl.uniform1i(land.u.mirrored,reflect);
      if(!camera.inPalace && !camera.service) hearths(land,seen);
      if(roomId==='mill') {
        if(camera.service) hearths(land,seen);
        gl.uniform4f(land.u.interior,mill[0],millBase,mill[1],10);
        drawRoom(localRoom(mill,buildMillRooms),seen);
        if(seen(driveBounds)) {
          for(const rotor of rotors) {
            gl.uniformMatrix4fv(land.u.model,false,rotor.pose(seconds));
            draw(localRoom(rotor,rotor.build));
          }
          gl.uniformMatrix4fv(land.u.model,false,resetModel);
        }
        if(!overlap) return;
      }
      if(villageRooms.has(roomId)) {
        const p=villageRooms.get(roomId);
        gl.uniform4f(land.u.interior,p.x,p.base(terrain),p.z,11);
        drawRoom(localRoom(p,()=>buildVillageRooms(p,terrain)),seen);
        if(!overlap) return;
      }
      if(roomId==='inn') {
        gl.uniform4f(land.u.interior,inn[0],innFloor(terrain),inn[1],9);
        drawRoom(localRoom(inn,()=>buildInn(terrain)),seen);
        if(!overlap) return;
      }
      if(parish===vault) {
        gl.uniform4f(land.u.interior,vault.x, cemeterySite.y-vaultDepth,vault.z,8);
        drawRoom(localRoom(vault,buildVault),seen);
        if(!overlap) return;
      }
      if(parish===crypt || roomParish===funeral) {
        const below=parish===crypt;
        gl.uniform4f(land.u.interior,roomParish.x,below?cryptFloor:cemeterySite.y,roomParish.z,below?6:7);
        drawRoom(localRoom(roomParish,below?buildCrypt:buildFuneral),seen);
        if(!overlap) return;
      }
      if(roomParish===family) {
        gl.uniform4f(land.u.interior,family.x,22,family.z,5);
        drawRoom(indoor.get('chapel'),seen);
        ornaments('church',seen);
        if(!overlap) return;
      }
      if(overlap) gl.uniform4f(land.u.interior,0,0,0,0);
      // Glazed upper windows reveal the rooms at close range. Keep
      // distant views and the underground storey out of this extra pass.
      if(!camera.inSee && !camera.inPalace && !parish && !reflect && !enclosed &&
          (x-house.x)**2+(z-house.z)**2<72**2 && visible({x:house.x,y:house.floor+5.6,z:house.z},29))
        drawRoom(localRoom(upperHouse,upperHouse.build),seen);
      // Both landings must be visible from the half-landing.
      if(camera.inSee) for(const plan of [upperHouse,northCellar]) {
        gl.uniform4f(land.u.interior,house.x,house.floor,house.z,4);
        drawRoom(localRoom(plan,plan.build),seen);
        gl.uniform4f(land.u.interior,house.x,house.floor,house.z,3);
      }
      if(!reflect && !camera.inSee) {
        if(parish===latin || parish===greek) ornaments('church',seen);
        else if(!parish) ornaments('village',seen);
      }
      const pixel=reflect?1/Math.max(305,h*fy*.45):detailScale;
      // Project reflected scenery through the same panes, allowing for
      // wave displacement and small movements between mirror updates.
      const mirroredBox={};
      function throughWater(box) {
        if(!seen(box)) return false;
        const pad=1+.10*Math.max(x-box.l,box.r-x,z-box.n,box.f-z);
        mirroredBox.l=box.l-pad;mirroredBox.r=box.r+pad;
        mirroredBox.n=box.n-pad;mirroredBox.f=box.f+pad;
        mirroredBox.b=-box.t-pad;mirroredBox.t=-box.b+pad;
        return outdoors(mirroredBox);
      }
      const landscape=camera.inPalace?(reflect?throughWater:outdoors):seen;
      const testing=!reflect && !agl && !enclosed && !overlap && !parish && !camera.inSee &&
        !camera.inCastle && !camera.scope && !camera.boat?.aboard && !camera.aerial &&
        pitch<.12 && y>0 && y<55 && !lakeMargin(x,z) && estateCheck.begin(now);
      if(classic && !camera.inPalace && !camera.scope) {
        // Draw the original whole blocks outdoors. From the palace keep
        // the smaller, unindexed runs that fit through its windows.
        for(const b of blocks) if(b.vao && visible(b,b.radius)) draw(b);
      } else {
        const ground=terrainGrid && !reflect && !enclosed && !camera.inSee && !parish;
        const visibleLand=ground?terrainGrid.visibleFrom(eye,wallVisibility(camera,landscape,screens),6):landscape;
        for(const b of blocks) {
          if(!b.vao) continue;
          if(camera.inPalace && !reflect && !visibleFromPalace(b,camera)) continue;
          drawVisible(b,visibleLand,eye,pixel);
        }
      }
      if(testing) estateCheck.end();
      const colours=standard(landscape,report,minutes,seconds,still);
      if(colours) draw(colours);
      if(!reflect) drawPonds(landscape,draw);
      function visible(p,radius) {
        if(camera.inPalace) return landscape({
          l:p.x-radius,r:p.x+radius,n:p.z-radius,f:p.z+radius,b:p.y-radius,t:p.y+radius});
        const dot=v=>(p.x-x)*v[0]+(p.y-eye[1])*v[1]+(p.z-z)*v[2];
        const d=dot(f);
        return d> -radius && Math.abs(dot(right))*fx<d+radius*Math.hypot(1,fx)
          && Math.abs(dot(u))*fy<d+radius*Math.hypot(1,fy);
      }
      // Draw a single set of entrance leaves from either side, also
      // when the interior itself has dropped out of the distant view.
      portalModel=land.u.model;
      const ornamental=!agl && camera.detailed && !reflect && !enclosed && !camera.inSee && !parish;
      if(ornamental) moreExteriors=drawExteriors(eye,landscape,vegetation.bonus,camera.max && !lightweight && !classic);
      // The base meshes include all buildings. Do not stream street-level
      // joinery and verge detail underneath a passing survey camera.
      if(!reflect && agl<140) moreExteriors=drawLowerValley(camera,landscape)||moreExteriors;
      if(!camera.inPalace) entranceLeaves(camera,landscape,still);
      portals.atCamera(camera,still,landscape,ornamental);
      gl.uniformMatrix4fv(portalModel,false,resetModel);
      if(Math.hypot(x-latin.x,z-latin.z)<130) {
        gl.uniformMatrix4fv(land.u.model,false,clapperPose(towerBase,now/1000,still));
        draw(clapper);
        gl.uniformMatrix4fv(land.u.model,false,resetModel);
      }
      drawRoses(land,x,z,landscape,reflect);
      if(!agl && !reflect && !camera.inPalace && !parish && !camera.scope && !camera.inSee)
        drawCrops(x,z,day,visible);
      drawPeonies(...eye,day,reflect,visible);
      if(!reflect && !parish) drawForest(x,z,p=>visible(p,105),{eye:position,forward,right,up,fx:camera.scope?lens:fx,fy:camera.scope?lens:fy});
      if(showBotany && !reflect) drawBotany(x,z,landscape,yaw,pitch,fx,vegetation.limit,camera.max && !lightweight && !classic);
      if(!reflect && outdoors) {
        const drawMoving=(mesh,model)=>{
          gl.uniformMatrix4fv(land.u.model,false,model);
          draw(mesh);
        };
        staff.draw(seconds,still,drawMoving);
        drawClock(camera,minutes,terrain,drawMoving);
        gl.uniformMatrix4fv(land.u.model,false,resetModel);
      }
      // Test the skiffs at their current positions. The moving hulls receive
      // the cached shadows but never leave silhouettes at their old moorings.
      for(const boat of boats) {
        const dot=v=>(boat.x-x)*v[0]+(.5-eye[1])*v[1]+(boat.z-z)*v[2];
        const dist=dot(f);
        if(dist < -4 || Math.abs(dot(right))*fx>dist+4*Math.hypot(1,fx)
           || Math.abs(dot(u))*fy>dist+4*Math.hypot(1,fy)) continue;
        const parts=craft[boat.inside?1:0],pose=skiffPose(boat,still);
        if(boat.home??true) draw(parts.ropes);
        gl.uniformMatrix4fv(land.u.model,false,pose.hull);
        draw(parts.hull);
        if(!boat.aboard && boat.home===false) draw(parts.islandLines);
        for(const matrix of pose.oars) {
          gl.uniformMatrix4fv(land.u.model,false,matrix);
          draw(parts.oar);
        }
        gl.uniformMatrix4fv(land.u.model,false,resetModel);
      }
      if(birds.count || patchVersion) {
        flock??=birdRenderer(gl,program,commands,birds);
        flock.draw(set,reflect,seconds,patches,patchVersion);
      }
      if(!reflect && lakeVisible) {
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(T,reflection);
      }
      const sky=reflect || !lakeVisible?drySky:waterSky;
      set(sky);
      if(!reflect) {
        const b=camera.boat,trail=trackSkiff(b,seconds,still);
        if(lakeVisible) {
          gl.uniform1i(sky.u.washActive,trail.active);
          if(trail.active) {
            gl.uniform4f(sky.u.rowing,b.x,b.z,Math.sin(b.yaw)*b.speed,-Math.cos(b.yaw)*b.speed);
            gl.uniform4fv(sky.u['stern[0]'],trail.points);
            gl.uniform4fv(sky.u['sculls[0]'],trail.blades);
          }
        }
      }
      gl.uniform1f(sky.u.clock,seconds);
      gl.uniform1f(sky.u.ice,report.ice);
      if(!reflect && lakeVisible) gl.uniform1f(sky.u.distantWater,distantWater);
      if(!reflect && mirrorLake) {
        gl.uniform3fv(sky.u.mirrorRight,reflectedView.right);
        gl.uniform3fv(sky.u.mirrorUp,reflectedView.up);
        gl.uniform3fv(sky.u.mirrorForward,reflectedView.forward);
      }
      gl.bindVertexArray(null);
      // The depth-tested lake plane admits the submerged ground and the
      // actual feet of stones and reeds. Keep the sky and winter ice opaque.
      const shallows=!reflect && lakeVisible && y<54;
      if(shallows) {
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      }
      commands.drawArrays(gl.TRIANGLES,0,3);
      if(shallows) gl.disable(gl.BLEND);
      if(outdoors && Math.abs(f[1])<1/Math.hypot(1,fy)+.16)
        drawRidges(set,ridgeVisibility(y,report),mountainWeather(report),travel);
      if(!reflect && mirrorLake && birds.swimmers) flock.wake(set,reflectedView,seconds);
      if(!reflect && fires) {
        set(plume);
        gl.uniform4fv(plume.u['fires[0]'],smoke.data);
        gl.uniform1f(plume.u.clock,seconds);
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        commands.drawArraysInstanced(gl.TRIANGLES,0,6,18*fires);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
      if(fireworks!==null && landscape(fireworkBounds)) {
        drawFireworks??=fireworkRenderer(gl,program,commands);
        drawFireworks(fireworks,set,reflect?w:width,reflect?h:height,still);
      }
      // Draw the thin panes over the sky and the opaque garden. Ironwork,
      // foliage and masonry retain their own depth and cast the shadows.
      const glasshouses=visible({x:palm.x,y:21,z:palm.z},41) || visible({x:-249,y:24,z:50},29);
      const forcing=visible({x:-223,y:16,z:-114},38);
      const lakeHouse=visible({x:house.x,y:house.floor+1.7,z:house.z},28);
      if(glasshouses || forcing || lakeHouse || overlap || Math.abs(z-ZStation)<50) {
        gl.useProgram(land.p);
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        if(glasshouses) draw(glazing);
        if(forcing) draw(forcingPanes);
        if(lakeHouse) draw(seeGlass);
        if(!camera.inPalace) {
          portalModel=land.u.model;
          entranceLeaves(camera,landscape,still,true);
          gl.uniformMatrix4fv(portalModel,false,resetModel);
        }
        gl.depthMask(true);
        gl.disable(gl.BLEND);
        gl.bindVertexArray(null);
      }
      if(showRooms && !reflect) {
        set(palace);
        gl.uniform1f(palace.u.outsideTemp,report.temp);
        gl.uniform1f(palace.u.wetGlass,rain);
        gl.uniform2f(palace.u.glassWind,breeze[0]*breeze[2],breeze[1]*breeze[2]);
        gl.uniform1f(palace.u.glassTime,still?0:seconds);
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        draw(panes);
        portalModel=palace.u.model;
        portals.atCamera(camera,still,seen,false,true);
        gl.uniformMatrix4fv(portalModel,false,resetModel);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
        gl.bindVertexArray(null);
      }
      if(!reflect && falling) {
        fall??=program(fallVertex,fallFragment);
        set(fall);
        gl.uniform1f(fall.u.clock,seconds);
        gl.enable(gl.BLEND);
        gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        commands.drawArraysInstanced(gl.TRIANGLES,0,6,Math.ceil(5200*(rain+snow)));
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }
    }
    // The horse is local to the rider. A flick of its ear need not
    // invalidate the reflection or keep an idle scene redrawing.
    const flick=camera.mounted && !still ? earFlick(seconds) : 0;
    const pose=camera.mounted ? [camera.stride,camera.pace,camera.wake,flick,camera.coat].join(',') : '';
    // Keep the jets moving when the camera faces back towards the palace.
    const fountainVisible=report.temp>0 && day>=106 && day<=304 && Math.hypot(x,z-stagZ)<110 &&
      (-x*forward[0]+(stagZ-z)*forward[2]+7)>Math.abs(x*right[0]+(z-stagZ)*right[2])*fx;
    const rowing=camera.boat?.aboard?camera.boat:null;
    const cartDue=cart.update(camera,seconds,still,minutes);
    const key=[agl,patchVersion,pondRevision(),camera.snowMarks?.revision,camera.gardenWear?.revision,camera.walker?.time,camera.walker?.pace,camera.walker?.turn,camera.walker?.phase,camera.walker?.amount,camera.walker?.heading,camera.carriage?.heading,camera.waitingCoach?.x,camera.detailed,showBotany && vegetation.limit,x,y,z,yaw,pitch,width,height,fy,still,camera.inPalace,camera.service,camera.inSee,parish?.label,rowing?.yaw,rowing?.stroke,pulse[3],flash?display:fireworks].join(',');
    let mirrored=false;
    if(!mirrorLake) {
      reflectedView=null;
      mirrorDue=false;
    } else if(relight || key!==last || mirrorDue ||
              (!reflectedView || birdDue && birds.swimmers && now-reflectedView.time>=167)) {
      const force=relight && !running || reflectedView?.day!==day || !last;
      if(refreshMirror(reflectedView,now,position,forward,fx,fy,force,rapid)) {
        pass(true);
        reflectedView={time:now,eye:position,forward,right,up,fx,fy,day};
        mirrored=true;
        mirrorDue=false;
      } else mirrorDue=true;
    }
    // The room is otherwise stationary. Cap idle updates, leaving camera
    // movement at the normal display rate, even while a horse turns.
    const studDue=movingStud && yardPlans.has(camera.service) && !still && seconds-lastStud>=1/24;
    const smokeDue=fires && !still && seconds-lastWater>1/18;
    if(!enclosed && (streamX!==x || streamZ!==z || streamSeason!==pondRevision())) {
      streamX=x; streamZ=z;streamSeason=pondRevision();
      const burn=burnAt(x,z);
      nearStream=bank(x,z)<68 || !!(burn && flowing(burn.index));
    }
    const byLeat=x> -590 && x< -360 && z>64 && z<323;
    if(enclosed || parish || camera.inSee || agl>38 || !(nearStream || byLeat) || riverTarget===false) {
      reach=null;riverPending=false;
    } else {
      const small=camera.mobile || classic || lightweight || level===0 || scale<.82;
      riverPending=riverPending || key!==last || relight;
      if((riverPending || !still && reach && now-reach.time>=300) &&
          refreshRiver(reach,now,position,forward,fx,fy,rapid,small)) {
        const plane=findReach(position,inView);
        if(plane) riverTarget??=allocateRiver(small);
        const previous=reach;
        reach=plane && riverTarget?riverView(plane,position,forward,right,up,fx,fy,now):null;
        if(reach) pass(true,reach);
        if(reach || previous) mirrored=true;
        riverPending=false;
      }
    }
    const millDue=!still && seconds-lastWater>1/24 && (camera.service==='mill'
      ? inView(driveBounds) : !enclosed && Math.abs(x+495.27)<65 && Math.abs(z-130.43)<65 &&
        inView({l:-500,r:-490,b:-3.8,t:5.7,n:127,f:134}));
    // No additional pass on a ride. Only wake an otherwise idle outdoor
    // view at a limited rate, leaving shadows and reflections on their budgets.
    const windDue=!still && breeze[2]>0 && !parish && !camera.inSee && seconds-lastWater>1/(lightweight?15:24);
    const mistDue=lakeVisible && !still && report.mist>.01 && seconds-lastWater>1/12;
    if(hearthView.due(still,seconds-lastWater) || estateCheck.retry || staffDue || cartDue || moreExteriors || mistDue || windDue || birdDue || smokeDue || millDue || studDue || meter?.needsFrame || recast || mirrored || relight || key!==last || pose!==lastHorse || (camera.inPalace && outdoors && !still && rain>.05 && seconds-lastWater>1/15) || (!enclosed && !still && (falling || mirrorLake || fountainVisible || nearStream || reach) && seconds-lastWater>1/30)) {
      moreExteriors=false;
      pass(false);
      drawWalker?.();
      if(camera.mounted) {
        drawHorse ??= horse(gl,program,commands);
        drawHorse(camera,fx,fy,origin,still,flick,lighting,seconds);
      }
      if(camera.carriage || camera.waitingCoach) {
        drawCoach ??= carriageView(gl,program,commands);
        drawCoach(camera,fx,fy,lighting,null,origin);
      }
      cart.draw(camera,fx,fy,lighting);
      // Contact reconstruction uses the walking near plane.
      if(level>0 && !lightweight && !camera.scope && !agl) contacts(width,height,fy);
      // Do not queue a backlog of water frames ahead of a date change.
      if(meter?.enabled) meter.submitted(now,width,height,height/Math.round(maxHeight),{
        cpu:performance.now()-now,gpu:timer.end(),level:profiles[level].name,
        path:classic?'Classic':lightweight?'Light':'Adaptive',af,shadow:size,mirror:mirrorLake?w:0,
        multi:!!multi,plants:showBotany?vegetation.limit:0,woods:drawForest.compute,
        ornaments:(drawExteriors.bytes||0)/1048576,...memory.read()
      });
      if(!classic) budget.submit(now);
      vegetation.submit(now,showBotany && !lightweight && scale===1);
      pending=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      lastHorse=pose;
      lastWater=seconds;
    }
    if(meter?.enabled) timer.end();
    last=key;
    return true;
  };
}
