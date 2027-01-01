import {routeLayout,routeRevision,routeState} from './routeSnapshot.js';

function spawn(){
  const url=new URL('./routeWorker.js',import.meta.url);
  url.search=new URL(import.meta.url).search;
  return new Worker(url,{type:'module',name:'Sarnów routes'});
}

// One solver, one in-flight message and at most the latest request for
// each surface. Rapid taps never enqueue a sequence of obsolete searches.
export function routeQueue(solve,create=spawn,timeout=6500,idle=20000){
  const waiting=new Map();
  let worker,active,alarm,expiry,id=0,sent=0,unsupported=false;
  function retire(){
    clearTimeout(expiry);
    worker?.terminate();
    worker=null;
    sent=0;
  }
  function rest(){
    if(worker&&!active){
      clearTimeout(expiry);
      expiry=setTimeout(retire,idle);
    }
  }
  function finish(job,result){
    if(active!==job)return;
    clearTimeout(alarm);
    active=null;
    if(!job.cancelled){
      // A midnight market, seasonal planting or refreshed pond can change
      // access while the worker is busy. Never publish the old geometry.
      if(job.rev!==routeRevision()){
        job.retries++;
        waiting.set(job.key,job);
      } else {
        try {job.done(result,job.rev);} finally {pump();}
        return;
      }
    }
    pump();
  }
  function local(job){
    clearTimeout(alarm);
    // Leave a paint opportunity for feedback even on a browser without
    // module workers. Use current collision data for the fallback.
    alarm=setTimeout(()=>{
      if(active!==job)return;
      if(job.cancelled)return finish(job);
      job.rev=routeRevision();
      let result;
      try {result=solve(job.payload);} catch {result=null;}
      finish(job,result);
    },0);
  }
  function fault(w){
    if(worker!==w)return;
    retire();
    unsupported=true;
    if(active)local(active);
  }
  function warm(){
    if(!worker&&!unsupported){
      try {
        const w=worker=create();
        w.onerror=e=>{e.preventDefault?.();fault(w);};
        w.onmessageerror=()=>fault(w);
        w.onmessage=({data})=>{
          if(worker!==w || !active || data?.id!==active.id)return;
          if(!data.result || data.layout!==routeLayout())return fault(w);
          finish(active,data.result);
        };
      } catch {retire();unsupported=true;}
    }
    rest();
  }
  function pump(){
    if(active)return;
    if(!waiting.size)return rest();
    clearTimeout(expiry);
    const job=active=waiting.values().next().value;
    waiting.delete(job.key);
    job.id=++id;
    job.rev=routeRevision();
    warm();
    if(!worker || job.retries>=2)return local(job);
    const w=worker;
    try {
      const state=routeState(sent);
      sent+=state.added.length/3;
      alarm=setTimeout(()=>fault(w),timeout);
      w.postMessage({id:job.id,layout:routeLayout(),state,payload:job.payload},[state.added.buffer]);
    } catch {fault(w);}
  }
  function request(key,payload,done){
    if(active?.key===key)active.cancelled=true;
    const job={key,payload,done,retries:0};
    waiting.set(key,job);
    pump();
    return ()=>{
      job.cancelled=true;
      if(waiting.get(key)===job)waiting.delete(key);
    };
  }
  function dispose(){
    clearTimeout(alarm);waiting.clear();active=null;retire();
  }
  function prefetch(){
    // Reserve scarce mobile memory for the scene until a route is requested.
    const nav=globalThis.navigator;
    if(nav?.connection?.saveData || nav?.deviceMemory<=4 ||
       (nav?.maxTouchPoints>0 && nav.hardwareConcurrency<=4))return;
    warm();
  }
  return {request,warm:prefetch,dispose};
}
