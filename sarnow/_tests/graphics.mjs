import assert from 'node:assert/strict';
import {GraphicsError,graphicsRecovery,linkProgram,openContext,waitForRestore,preparePrograms} from '../src/graphics.js';
import {prepareDetail} from '../src/detail.js';

const page='https://example.org/sarnow/?view=bridge&ride&time=16:00#walk';
const attempts=[];
for(const mode of ['full','light','software','map',null]) {
  const before=attempts.length;
  const recovery=graphicsRecovery(attempts.at(-1)??page,url=>attempts.push(url));
  assert.equal(recovery.full,before<2);
  assert.equal(recovery.native,before===1);
  recovery.recover(); // synchronous compilation failure
  recovery.recover(); // deferred webglcontextlost event
  assert.equal(attempts.length,before+Number(!!mode));
  assert.equal(recovery.pending,!!mode);
  if(mode) {
    const url=attempts.at(-1);
    assert.equal(url.searchParams.get('graphics'),mode);
    assert.equal(url.searchParams.get('surface'),mode==='full'?'native':null);
    assert.equal(url.searchParams.get('resume'),'1');
    assert.equal(url.searchParams.get('view'),'bridge');
    assert(url.searchParams.has('ride'));
    assert.equal(url.searchParams.get('time'),'16:00');
    assert.equal(url.hash,'#walk');
  }
}

// Reopening a saved Safari recovery must try full WebGL, without
// accidentally re-entering the same retry chain on a genuine loss.
const apple='Apple Computer, Inc.';
const old='https://example.org/sarnow/?graphics=software&resume=1';
let destination;
const legacy=graphicsRecovery(old,url=>destination=url,apple);
assert(legacy.full && legacy.classic && !legacy.software);
assert.equal(legacy.refreshURL,old.replace('software','classic'));
assert(graphicsRecovery(page,assert.fail,apple).classic);
assert(!graphicsRecovery(page,assert.fail,'Google Inc.').classic);
assert(graphicsRecovery(old.split('&')[0],assert.fail,apple).software);
assert(graphicsRecovery(page.replace('#walk','&graphics=classic#walk'),assert.fail,'Google Inc.').classic);
legacy.recover();
for(const mode of ['classic','light','software','map']) {
  const actual=graphicsRecovery(destination,url=>destination=url,apple);
  assert.equal(destination.searchParams.get('graphics'),mode);
  assert.equal(destination.searchParams.get('fallback'),'1');
  assert(actual[mode]);
  assert(!new URL(actual.refreshURL).searchParams.has('fallback'));
  assert(graphicsRecovery(actual.refreshURL,assert.fail,apple).full);
  actual.recover();
}
assert.equal(legacy.refreshURL,old.replace('software','classic'));

// Simulate a lost but non-null WebGL context. WebKit delivers the loss
// event after getContext returns. Its default action prevents restoration.
const full=graphicsRecovery(page,assert.fail);
const canvas=new EventTarget();
const device={isContextLost:()=>lost};
let lost=true;
const options=[];
canvas.getContext=(kind,attributes)=>{
  assert.equal(kind,'webgl2');
  options.push(attributes);
  return device;
};
const nextFrame=globalThis.requestAnimationFrame;
let frames=0;
globalThis.requestAnimationFrame=callback=>{frames++;queueMicrotask(callback);};
try {
  let waiting=false;
  const opening=openContext(canvas,full,()=>{
    waiting=true;
    queueMicrotask(()=>{
      lost=false;
      canvas.dispatchEvent(new Event('webglcontextrestored'));
    });
  });
  const loss=()=>canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));
  assert.equal(loss(),false);
  assert.equal(await opening,device);
  assert(waiting);
  assert.equal(options.length,1);
  assert.equal(loss(),true); // temporary listener removed
  assert.equal(await waitForRestore(canvas,device,0),true);
  lost=true;
  assert.equal(await waitForRestore(canvas,device,0),false);
  lost=false;

  // A rejected multisampled surface can still support the full shader set.
  options.length=0;
  canvas.getContext=(_,attrs)=>{options.push(attrs);return attrs.antialias?null:device;};
  assert.equal(await openContext(canvas,full,assert.fail),device);
  assert.deepEqual(options.map(o=>o.antialias),[true,true,false]);
  options.length=0;
  assert.equal(await openContext(canvas,graphicsRecovery(attempts[0],assert.fail),assert.fail),device);
  assert.deepEqual(options.map(o=>o.antialias),[false]);
  canvas.getContext=()=>null;
  assert.equal(await openContext(canvas,full,assert.fail),null);
  canvas.getContext=()=>{
    canvas.dispatchEvent(Object.assign(new Event('webglcontextcreationerror'),{statusMessage:'driver declined'}));
    return null;
  };
  await assert.rejects(openContext(canvas,full,assert.fail),/driver declined/);

  // Both stages and all requested programs should be submitted before
  // the first status read, with or without parallel shader compilation.
  const sources=[['Landscape','v1','f1'],['Sky','v2','f2']];
  for(const parallel of [false,true]) {
    const programs=[],deleted=[];
    const start=frames;
    let flushed=false;
    const gl={
      VERTEX_SHADER:1,FRAGMENT_SHADER:2,LINK_STATUS:3,
      isContextLost:()=>false,
      getExtension:name=>parallel && name==='KHR_parallel_shader_compile'?{COMPLETION_STATUS_KHR:4}:null,
      createProgram(){const p={stages:[]};programs.push(p);return p;},
      createShader:type=>({type}),shaderSource(){},compileShader(){},
      attachShader(p,s){p.stages.push(s);},deleteShader(s){deleted.push(s);},
      linkProgram(p){assert.deepEqual(p.stages.map(s=>s.type),[1,2]);p.linked=true;},
      flush(){flushed=true;},
      getProgramParameter(p,key) {
        assert.equal(programs.length,2);
        assert(programs.every(p=>p.linked));
        if(key===4) {assert(flushed);return frames>start;}
        assert.equal(key,this.LINK_STATUS);
        assert(!parallel || frames>start);
        return true;
      },
      getShaderParameter:assert.fail
    };
    assert.deepEqual(await preparePrograms(gl,sources),programs);
    assert.equal(new Set(deleted).size,4);
  }
} finally {
  if(nextFrame) globalThis.requestAnimationFrame=nextFrame;
  else delete globalThis.requestAnimationFrame;
}

const program={};
const gl={
  createProgram:()=>program,createShader:()=>({}),shaderSource(){},compileShader(){},
  getShaderParameter:()=>null,getShaderInfoLog:()=>null,isContextLost:()=>true,
  attachShader(){},deleteShader(){},linkProgram(){},getProgramParameter:()=>false,getProgramInfoLog:()=>null
};
const link=()=>linkProgram(gl,'vertex','fragment');
assert.throws(link,e=>e instanceof GraphicsError && /lost/.test(e.message));
gl.isContextLost=()=>false;
assert.throws(link,/compile the shader/);
gl.getShaderInfoLog=()=>'bad line 7';
assert.throws(link,/bad line 7/);
gl.getShaderParameter=()=>true;
assert.throws(link,/link the shader program/);
gl.getProgramParameter=()=>true;
assert.equal(link(),program);
gl.createShader=()=>null;
assert.throws(link,/create a shader/);
gl.createShader=()=>({});
gl.getExtension=()=>({COMPLETION_STATUS_KHR:4});
gl.flush=()=>{};
gl.getProgramParameter=()=>{gl.isContextLost=()=>true;return null;};
gl.getShaderParameter=assert.fail;
await assert.rejects(preparePrograms(gl,[['Landscape','v','f']]),e=>e instanceof GraphicsError && /lost/.test(e.message));

const data={xyz:new Float32Array(450),bytes:new Uint8Array(1800),count:90};
assert(prepareDetail(data).indices);
const light=prepareDetail(data,false);
assert.equal(light.indices,undefined);
assert.equal(light.runs[0].end,data.count);
console.log('Lost graphics context, shader diagnostics, bounded recovery and unindexed geometry passed.');

// An intact sky over an empty estate must not initiate a chain of WebGL
// reloads. Retry a single miss and recover only after two completed draws.
const {landscapeCheck,EmptyLandscape}=await import('../src/graphics.js');
{
  let visible=false,ready=false,deleted=0;
  const gpu={
    ANY_SAMPLES_PASSED:1,QUERY_RESULT_AVAILABLE:2,QUERY_RESULT:3,
    isContextLost:()=>false,createQuery:()=>({}),deleteQuery(){deleted++;},
    beginQuery(t){assert.equal(t,1);},endQuery(t){assert.equal(t,1);},
    getQueryParameter(q,p){return p===2?ready:visible;}
  };
  const check=landscapeCheck(gpu);
  const draw=t=>{assert(check.begin(t));check.end();};
  draw(1);
  assert(!check.failed(2));
  assert(!check.begin(3));
  ready=true;
  assert(!check.failed(4) && check.retry);
  draw(5);
  visible=true;
  assert(!check.failed(6) && !check.retry);
  assert(!check.begin(2000));
  visible=false;
  draw(5010);
  assert(!check.failed(5011) && check.retry);
  draw(5012);
  assert(check.failed(5013) && !check.retry);
  assert.equal(deleted,4);
  assert(!landscapeCheck({}).begin(1));
  assert(!landscapeCheck({...gpu,createQuery:()=>null}).begin(2));
  for(const mode of ['classic','full','light']) {
    const original=new URL(page);
    original.searchParams.set('graphics',mode);
    original.searchParams.set('surface','native');
    const tries=[];
    const r=graphicsRecovery(original,url=>tries.push(url),apple);
    r.recover(new EmptyLandscape());
    r.recover();
    assert.equal(tries.length,1);
    assert.equal(tries[0].searchParams.get('view'),'bridge');
    assert.equal(tries[0].searchParams.get('surface'),null);
    assert(graphicsRecovery(tries[0],assert.fail,apple).software);
  }
}

// A solid deck can stand over deep water. Do not suppress the estate
// query there, or let the recovery reuse either visibility optimisation.
{
  const {onLanding}=await import('../src/follies.js');
  const {lakeMargin}=await import('../src/estate.js');
  assert(onLanding(0,342) && lakeMargin(0,342)>0);
  assert(!onLanding(25,342));
  const source=(await import('node:fs')).readFileSync(new URL('../src/renderer.js',import.meta.url),'utf8');
  assert(source.includes('(!lakeMargin(x,z) || onLanding(x,z)) && estateCheck.begin(now)'));
  assert(source.includes('multi && !recoveredLand'));
  assert(source.includes('terrainGrid && !recoveredLand'));
}
