// A lost context can first appear as a null shader status, before the browser
// delivers webglcontextlost. Handle both signals with one bounded recovery.
export class GraphicsError extends Error {}

export function graphicsRecovery(href,replace) {
  const url=new URL(href);
  const mode=url.searchParams.get('graphics');
  let pending=false;
  return {
    light:mode==='light',
    software:mode==='software',
    map:mode==='map',
    get pending(){return pending;},
    recover() {
      if(pending || mode==='map') return;
      pending=true;
      url.searchParams.set('graphics',mode==='light'?'software':mode==='software'?'map':'light');
      url.searchParams.set('resume','1');
      replace(url);
    }
  };
}

export function linkProgram(gl,vertex,fragment) {
  const check=(value,stage,log)=>{
    if(value) return value;
    const detail=log?.()?.trim();
    throw new GraphicsError(gl.isContextLost()?'The browser lost its 3D graphics context.':
      detail || 'The graphics driver could not '+stage+'.');
  };
  const program=check(gl.createProgram(),'create a shader program');
  for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
    const shader=check(gl.createShader(type),'create a shader');
    gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+src);
    gl.compileShader(shader);
    check(gl.getShaderParameter(shader,gl.COMPILE_STATUS),'compile the shader',()=>gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  check(gl.getProgramParameter(program,gl.LINK_STATUS),'link the shader program',()=>gl.getProgramInfoLog(program));
  return program;
}
