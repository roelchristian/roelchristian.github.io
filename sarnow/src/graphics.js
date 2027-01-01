// A browser may hand back a non-null context which is already lost. A shader
// status query on that object returns null too, even with valid shader source.
export class GraphicsError extends Error {}

import {savedPath,rememberPath,mobileTrial} from "./quality.js";
// Retain the classic path for recovery and desktop Safari. An
// explicit classic link also makes this path reproducible in other engines.
export function graphicsRecovery(href,replace,vendor=globalThis.navigator?.vendor) {
  const url=new URL(href);
  const params=url.searchParams;
  const fallback=params.get('fallback')==='1';
  // Older automatic recoveries left the tab pinned to software, even after
  // Safari had recovered. A deliberate ?graphics=software link still works.
  const legacy=!fallback && params.get('resume')==='1' && ['software','light'].includes(params.get('graphics'));
  const mode=legacy?'classic':params.get('graphics');
  let refreshURL;
  if(legacy || fallback) {
    const clean=new URL(url);
    clean.searchParams.delete('fallback');
    clean.searchParams.delete('surface');
    if(legacy || mode==='map') clean.searchParams.set('graphics','classic');
    refreshURL=clean.href;
  }
  const full=!['light','software','map'].includes(mode);
  const apple=vendor==='Apple Computer, Inc.';
  const choice=mode || savedPath();
  let classic=full && (choice==='classic' || (apple && !['full','adaptive'].includes(choice)));
  const native=full && url.searchParams.get('surface')==='native';
  let pending=false;
  return {
    full,native,get classic(){return classic;},refreshURL,
    calibrate(gl,nav,ratio) {
      if(full && apple && !choice && !native && mobileTrial(gl,nav,ratio)) classic=false;
    },
    light:mode==='light',
    software:mode==='software',
    map:mode==='map',
    get pending(){return pending;},
    recover(error) {
      if(pending || mode==='map') return;
      pending=true;
      if(error instanceof EmptyLandscape && (full || mode==='light')) {
        // Both landscape programs failed. Do not load either of them again.
        url.searchParams.delete('surface');
        url.searchParams.set('graphics','software');
      } else if(full && !classic && (apple || choice==='adaptive')) {
        rememberPath('classic');
        url.searchParams.set('graphics','classic');
        url.searchParams.delete('surface');
      } else if(full && !native) {
        // Retain all the shaders and textures, changing only the canvas format.
        url.searchParams.set('graphics',classic?'classic':'full');
        url.searchParams.set('surface','native');
      } else {
        url.searchParams.delete('surface');
        url.searchParams.set('graphics',mode==='light'?'software':mode==='software'?'map':'light');
      }
      // A fallback lasts for this attempt only. The live recovery object
      // remembers its place even when the address bar is cleaned up.
      url.searchParams.set('fallback','1');
      url.searchParams.set('resume','1');
      replace(url);
    }
  };
}

export const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));

export function waitForRestore(canvas,gl,timeout=3800) {
  return new Promise(resolve=>{
    function finish() {
      clearTimeout(timer);
      canvas.removeEventListener('webglcontextrestored',finish);
      resolve(!gl.isContextLost());
    }
    const timer=setTimeout(finish,timeout);
    canvas.addEventListener('webglcontextrestored',finish);
    if(!gl.isContextLost()) finish();
  });
}

// No scene resources exist yet. A restored context can be used as-is without
// replacing the canvas, losing the user's camera or starting a second tour.
export async function openContext(canvas,recovery,progress) {
  let reason='';
  const lost=e=>{e.preventDefault();reason=e.statusMessage||'';};
  const failed=e=>{reason=e.statusMessage||'';};
  canvas.addEventListener('webglcontextlost',lost);
  canvas.addEventListener('webglcontextcreationerror',failed);
  try {
    const options=recovery.native?{alpha:true,antialias:false}:
      {alpha:false,antialias:!recovery.light};
    let gl=canvas.getContext('webgl2',options);
    if(!gl && recovery.full && !recovery.native) {
      gl=canvas.getContext('webgl2',{alpha:true,antialias:true}) ||
         canvas.getContext('webgl2',{alpha:true,antialias:false});
    }
    if(!gl) {
      if(reason) throw new GraphicsError('WebGL 2 creation · '+reason);
      return null;
    }
    // Let the GPU process finish initialising before issuing the first shader.
    await nextFrame();
    if(gl.isContextLost()) {
      progress('Waiting for WebGL to recover…');
      if(!await waitForRestore(canvas,gl))
        throw new GraphicsError('WebGL 2 context lost during creation. '+reason);
    }
    return gl;
  } finally {
    canvas.removeEventListener('webglcontextlost',lost);
    canvas.removeEventListener('webglcontextcreationerror',failed);
  }
}

export function checkContext(gl,stage) {
  if(gl.isContextLost()) throw new GraphicsError('WebGL context lost during '+stage+'.');
}

// Submit both shaders before asking the driver for status. Read compile logs
// only on a failed link, never on a lost context.
function submit(gl,vertex,fragment,label) {
  checkContext(gl,'shader submission');
  const program=gl.createProgram();
  if(!program) throw new GraphicsError(label+' · Could not create the shader program.');
  const shaders=[];
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=gl.createShader(type);
    if(!shader) throw new GraphicsError(label+' · Could not create a shader.');
    gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+src);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    shaders.push(shader);
  }
  gl.linkProgram(program);
  return {program,finish(){
    try {
      checkContext(gl,label);
      if(gl.getProgramParameter(program,gl.LINK_STATUS)) return program;
      checkContext(gl,label);
      for(const shader of shaders) if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {
        throw new GraphicsError(label+' · '+(gl.getShaderInfoLog(shader)?.trim() || 'Could not compile the shader.'));
      }
      throw new GraphicsError(label+' · '+(gl.getProgramInfoLog(program)?.trim() || 'Could not link the shader program.'));
    } finally {
      for(const shader of shaders) gl.deleteShader(shader);
    }
  }};
}

export function linkProgram(gl,vertex,fragment,label='3D view') {
  return submit(gl,vertex,fragment,label).finish();
}

export async function preparePrograms(gl,sources) {
  const extension=gl.getExtension('KHR_parallel_shader_compile');
  const jobs=sources.map(([label,vertex,fragment])=>submit(gl,vertex,fragment,label));
  if(extension) {
    gl.flush();
    const start=performance.now();
    while(jobs.some(job=>!gl.getProgramParameter(job.program,extension.COMPLETION_STATUS_KHR))) {
      checkContext(gl,'shader compilation');
      if(performance.now()-start>15000) throw new GraphicsError('Shader compilation timed out.');
      await nextFrame();
    }
  }
  return jobs.map(job=>job.finish());
}

// The hills, sky and walker have independent programs. Check the static
// estate alone, before those other draws can conceal a failed landscape.
// Poll after the renderer's existing fence, without reading back pixels.
export class EmptyLandscape extends GraphicsError {}
export function landscapeCheck(gl) {
  let query,misses=0,due=0;
  const target=gl.ANY_SAMPLES_PASSED;
  let enabled=typeof gl.createQuery==='function' && target!=null;
  return {
    get retry(){return enabled && misses>0;},
    begin(now) {
      if(!enabled || query || now<due || gl.isContextLost()) return false;
      query=gl.createQuery();
      if(!query){enabled=false;return false;}
      gl.beginQuery(target,query);
      return true;
    },
    end(){gl.endQuery(target);},
    failed(now) {
      if(!query || gl.isContextLost() || !gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)) return false;
      const drawn=gl.getQueryParameter(query,gl.QUERY_RESULT);
      gl.deleteQuery(query);
      query=null;
      if(drawn==null){enabled=false;return false;}
      if(drawn){misses=0;due=now+5000;return false;}
      if(++misses<2) return false;
      misses=0;
      return true;
    }
  };
}
