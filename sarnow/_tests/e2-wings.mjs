import assert from 'node:assert/strict';
import test from 'node:test';
import {e2Height,e2Plan,e2Room} from '../src/e2Plan.js';
import {buildE2Exterior,buildE2Interior,buildE2Panes} from '../src/e2Wings.js';
import {palaceStep} from '../src/palaceAccess.js';
import {storey} from '../src/palaceStairs.js';
import {pavilionDrawer} from '../src/palaceRender.js';
import {localMesh} from '../src/mesh.js';

test('The gallery returns meet the projecting salons and furnished pavilions',()=>{
  const {floors,windows,items,lights}=e2Plan(false),upper=e2Plan(true);
  for(const side of [-1,1]){
    const rect=(l,t,r,b)=>[l,side<0?-b:t,r,side<0?-t:b];
    assert.deepEqual(floors.filter(r=>side*r[1]>0),[rect(-4,66,6,90),rect(-9,70,-4,82),rect(-50,90,6,112)]);
    const centres=list=>list.filter(([,x])=>side*x>62&&side*x<90).map(([,x])=>side*x);
    assert.deepEqual(centres(windows.filter(w=>w[2]==='E')),[68,72,76,80,84,88]);
    assert.deepEqual(centres(windows.filter(w=>w[2]==='W')),[68,72,80,84,88]);
    assert.deepEqual(centres(upper.windows.filter(w=>w[2]==='W')),[68,72,76,80,84,88]);
    for(const kind of ['bench',side<0?'bust':'flowers'])
      assert.deepEqual(centres(items.filter(item=>item[5]===kind && item[0]>0)),kind==='bench'?[74,82]:[70,78,86]);
    assert.deepEqual(centres(lights),[70,78,86]);
    assert.equal(e2Room(side*76,-13.79)[3],side<0?'Sculpture gallery':'Flower gallery');
    assert.equal(e2Room(side*76,-13.79,true)[3],side<0?'Print gallery':'Promenade gallery');
    assert.equal(e2Height(side*64,-22.65),null);
    assert.equal(e2Height(side*64,-22.65,true),storey);
    assert.equal(e2Height(side*76,-2),0);
    assert.equal(e2Height(side*76,-2,true),null);
    for(const plan of [e2Plan(false),upper]) {
      assert(!plan.items.some(([e,x])=>e< -50 || Math.abs(x)<90 && e< -8.56));
      assert(!plan.walls.some(([l,,r])=>l< -50||r>13.05));
    }
    assert.equal(e2Height(side*112.2,-15.6),null);
    assert.equal(upper.items.filter(([e,x,,,,k])=>x*side>90 && k==='bed' && e< -20).length,2);
  }
});

test('Both gallery doors, enfilades, private stairs and upper returns are continuous in either direction',()=>{
  for(const side of [-1,1]){
    const camera={inPalace:true,palaceRise:0};
    const route=[[2.79,55],[2.79,101],[-39,101],[-50,101],[2.79,101],[2.79,106],[4.55,106],
      [4.55,109.05],[-6.95,109.05],[-6.95,106.55],
      ...(side<0?[[-17,106.55],[-17,101]]:[[-28.5,106.55],[-28.5,101]]),[-39,101],[-50,101],[2.79,101],[2.79,64],[11.65,64],[11.65,61.05]];
    for(const end of [storey,0]){
      for(let i=1;i<route.length;i++){
        const [e,s]=route[i-1], [u,v]=route[i];
        const steps=Math.ceil(Math.hypot(u-e,v-s)*10);
        for(let j=0;j<=steps;j++) {
          const x=side*(s+(v-s)*j/steps),z=-11-e-(u-e)*j/steps;
          assert.ok(palaceStep(camera,x,z),'blocked at '+[x,z,camera.palaceRise]);
          assert.ok(camera.inPalace);
        }
      }
      assert.equal(camera.palaceRise,end);
      route.reverse();
    }
    assert.equal(e2Height(side*62,-13.79,true),null);
    assert.equal(e2Height(side*62,-22.65),null);
  }
});

test('Every pavilion map marker has standing room and the correct room name',()=>{
  for(const upper of [false,true]){
    const plan=e2Plan(upper);
    for(const label of plan.labels) {
      const [e,x]=label;
      assert.equal(e2Height(x,-11-e,upper),upper?storey:0);
      assert.deepEqual(e2Room(x,-11-e,upper),label);
    }
    for(const [e,x,u,v] of plan.furniture)assert.equal(e2Height((x+v)/2,-11-(e+u)/2,upper),null);
  }
});

test('Both tiers of pavilion glazing, roofs and furnishings use bounded static geometry',()=>{
  const panes=[];
  buildE2Panes(panes);
  assert.equal(panes.length,e2Plan(true).windows.length+e2Plan(false).windows.length);
  for(const [build,limit] of [[buildE2Exterior,22500],[buildE2Interior,57000],[()=>buildE2Panes(true),2*panes.length]]){
    const {data:{count,xyz}}=localMesh(build);
    assert.ok(count>0 && count/3<=limit);
    for(let i=0;i<count;i++){
      const x=xyz[i*5],y=xyz[i*5+1],z=xyz[i*5+2];
      assert.ok(Math.abs(x)>61.5&&Math.abs(x)<113&&y>18&&y<44&&z>=-24.5&&z<=39.5);
    }
  }
});

test('The southern screens, walks and covered kitchen way clear the pavilion',async()=>{
  const {roads,walls,crossings}=await import('../src/grounds.js');
  const {canStand}=await import('../src/estate.js');
  const footprints=e2Plan(false).floors.filter(r=>r[1]>0);
  function clear([x,z],[u,v],pad) {
    if(Math.max(x,u)<61 || Math.min(x,u)>113 || Math.max(z,v)<-18 || Math.min(z,v)>40)return;
    const n=Math.ceil(Math.hypot(x-u,z-v)*10);
    for(let j=0;j<=n;j++) {
      const s=x+(u-x)*j/n,e=-11-z-(v-z)*j/n;
      // The centre walk and the two screens end on masonry.
      if(Math.abs(s-76)<.001 && -11-e>=-2.001)continue;
      if((s===92 || s===90.45 || s===93.55) && -11-e<=-17)continue;
      if((s===94.5 || s===112) && -11-e<=-17)continue;
      for(const [l,t,r,b] of footprints)
        assert.ok(Math.hypot(Math.max(0,l-e,e-r),Math.max(0,t-s,s-b))>=pad,
          'service route inside south range at '+[s,-11-e]);
    }
  }
  for(const [line,width] of roads)for(let i=1;i<line.length;i++)clear(line[i-1],line[i],width/2);
  for(const [x,z,u,v] of walls)clear([x,z],[u,v],.34);
  for(const [a,b] of [[92,-26.7],[92.5,-26.7],[101.26,-18],[110.1,-18],[129.5,-60]])
    assert.ok(canStand(a,b),'blocked kitchen route at '+[a,b]);
  assert.equal(crossings[0][1]+crossings[0][3]/2,-17);
  assert.equal(crossings[0][1]-crossings[0][3]/2,-29);
});

test('Walk under cover from the pavilion stair hall to the kitchen and back',async()=>{
  const {buildCourts}=await import('../src/buildings.js');
  const {travel,eyeHeight}=await import('../src/travel.js');
  const {palaceFloor}=await import('../src/palaceThresholds.js');
  const {position,resumePosition}=await import('../src/tourState.js');
  buildCourts(()=>{});
  const c={x:92,z:-15,y:palaceFloor+eyeHeight(false),inPalace:true,palaceRise:0,
    boats:[],pitch:0,service:null,label:'Kitchen'};
  function walk(x,z){
    c.yaw=Math.atan2(x-c.x,c.z-z);
    const d=Math.hypot(x-c.x,z-c.z),n=Math.ceil(d*15);
    for(let j=0;j<n;j++)travel(c,d/(2.65*n),{f:1},{});
    assert.ok(Math.hypot(x-c.x,z-c.z)<.001,'stopped at '+[c.x,c.z]);
  }
  walk(92,-31.5);
  assert.equal(c.inPalace,false);
  walk(96.8,-31.5);
  assert.equal(c.service,'kitchen');
  const old=position(c,false,false);
  delete old.serviceNorth;
  old.x-=14;
  assert.equal(resumePosition(old).x,c.x);
  walk(92,-31.5);
  walk(92,-15);
  assert.equal(c.inPalace,true);
});

test('The garden glass matches each indoor light and the plinth clears the finished floors',async()=>{
  const {palaceFloor}=await import('../src/palaceThresholds.js');
  const {palette}=await import('../src/palacePalette.js');
  const {bytes,xyz,count}=localMesh(buildE2Exterior).data;
  const panes=[];
  buildE2Panes(panes);
  let glazing=0,plinth=0,slates=0;
  for(let i=0;i<count;i++){
    const k=i*20,type=bytes[k+19],y=xyz[i*5+1];
    if(type===13){
      assert(y<palaceFloor-.03);
      plinth++;
    }
    if(type===11){
      assert.equal(bytes[k+16]*65536+bytes[k+17]*256+bytes[k+18],palette.slate);
      slates++;
    }
    if(type!==15||bytes[k+15]!==3)continue;
    const x=xyz[i*5],z=xyz[i*5+2],near=(u,a,b)=>u>=a-.00001&&u<=b+.00001;
    assert(panes.some(q=>near(x,q.l,q.r)&&near(y,q.b,q.t)&&near(z,q.n,q.f)));
    glazing++;
  }
  assert(plinth>0&&slates>0);
  // Each lower light has an eight-triangle fan above its rectangular
  // sash; all its vertices must lie within the corresponding pane.
  assert.equal(glazing,panes.length*6+e2Plan(false).windows.length*24);
  const lower=e2Plan(false).windows.length;
  for(const p of panes.slice(0,lower))assert(Math.abs(p.t-(palaceFloor+4.78))<.00001);
  for(const [i,p] of panes.slice(lower).entries()){
    const gallery=Math.abs(e2Plan(true).windows[i][1])<90;
    assert(Math.abs(p.t-(palaceFloor+storey+(gallery?3.62:4.68)))<.00001);
  }
});

test('Bay buffers are bounded, reused and independent of drawing quality',()=>{
  let count=0,bytes=0,calls=0;
  const draw=pavilionDrawer({},part=>{
    const {xyz,count:n}=part.data;
    assert(n*20<1.5*1024**2);
    for(let i=0;i<n;i++)assert(Number.isFinite(xyz[i*5]+xyz[i*5+1]+xyz[i*5+2]));
    count++;bytes+=n*20;
  },()=>calls++);
  draw({x:0},()=>false);assert.equal(count,0);
  for(let frame=1;frame<=10;frame++){
    draw({x:0},()=>true);assert.equal(count,2*frame);
  }
  const before=calls;
  draw({x:0},()=>true);
  assert.equal(count,20);assert.equal(calls-before,20);
  assert(bytes<5*1024**2);
});

test('A walking route reaches each marked destination without stepping through furniture',async()=>{
  const {planRoute}=await import('../src/mapRoutes.js');
  const {palaceDestinations}=await import('../src/mapRooms.js');
  for(const upper of [false,true]){
    const find=([e,s])=>palaceDestinations.find(d=>d.x===s && d.z===-11-e && d.palaceRise===(upper?storey:0));
    for(const q of e2Plan(upper).labels){
      const start=find(e2Plan(upper).labels[q[1]<0?0:5]),end=find(q);
      assert.ok(start&&end,q[3]);
      if(start===end)continue;
      const {points}=planRoute(start,end);
      assert.ok(points.length>1,q[3]);
      const camera={inPalace:true,palaceRise:upper?storey:0};
      for(let i=1;i<points.length;i++){
        const [x,z]=points[i-1],dx=points[i][0]-x,dz=points[i][1]-z;
        const steps=Math.ceil(Math.hypot(dx,dz)*20);
        for(let j=1;j<=steps;j++)assert.ok(palaceStep(camera,x+dx*j/steps,z+dz*j/steps),q[3]);
      }
    }
  }
});

test('The loggia thresholds retain their adjoining room on both floors',()=>{
  for(const side of [-1,1])for(const upper of [false,true]){
    const label=e2Room(side*101,38.3,upper);
    assert.notEqual(label[3],'Pavilion stair hall');
    for(const z of [38.46,38.75,39])assert.equal(e2Room(side*101,z,upper),label);
  }
});

test('Solid pavilion floors hide the other storey but leave stair views open',async()=>{
  const {palaceVisibility}=await import('../src/palaceRender.js');
  const {palaceFloor}=await import('../src/palaceThresholds.js');
  for(const side of [-1,1])for(const upper of [false,true]){
    const eye=palaceFloor+1.65+(upper?storey:0),target=eye+(upper?-storey:storey);
    for(const [x,z,expected] of [[101,13,false],[109.05,-10,true],[94.705,28,side>0],[94.705,37,false]]){
      const s=side*x,see=palaceVisibility({x:s,z,y:eye},()=>true);
      assert.equal(see({l:s-.08,r:s+.08,n:z-.08,f:z+.08,b:target-.08,t:target+.08}),expected);
    }
  }
});

test('Furnishings leave the full surveyed door openings and partition walls clear',()=>{
  for(const upper of [false,true]){
    const p=e2Plan(upper);
    for(const [i,f] of p.furniture.entries()){
      const [a,b,c,d]=f;
      for(const g of [...p.walls,...p.lintels,...p.furniture.slice(i+1)]){
        const [l,t,r,u]=g;
        if(c<=l+.001||r<=a+.001||d<=t+.001||u<=b+.001)continue;
        // The reredos and the adjoining altar plinth meet in one rebate.
        assert(!upper && a===-30.5 && b===92.845 && l===-31.505 && t===93.085,JSON.stringify([f,g]));
      }
    }
  }
});
