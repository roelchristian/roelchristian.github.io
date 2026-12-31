// GPU queries are single-flight, optional, and never waited on.
export function gpuClock(gl){
  const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  let pending,active=false,value;
  return {
    begin(){
      if(!ext || active) return;
      if(pending){
        const invalid=gl.getParameter(ext.GPU_DISJOINT_EXT);
        if(!invalid && !gl.getQueryParameter(pending,gl.QUERY_RESULT_AVAILABLE)) return;
        value=invalid?undefined:gl.getQueryParameter(pending,gl.QUERY_RESULT)/1e6;
        gl.deleteQuery(pending);
      }
      pending=gl.createQuery();
      if(pending){gl.beginQuery(ext.TIME_ELAPSED_EXT,pending);active=true;}
    },
    end(){
      if(active){gl.endQuery(ext.TIME_ELAPSED_EXT);active=false;}
      return value;
    }
  };
}
export function quantiles(values) {
  const a=values.slice().sort((a,b)=>a-b);
  return [.5,.95,.99].map(p=>a[Math.ceil(p*a.length)-1]??0);
}
export function accounting(gl){
  // Owner-reported allocation sizes only. No driver, MSAA, UI or private browser storage.
  const buffers=new WeakMap(),images=new WeakMap();
  let vertices=0,textures=0;
  return {
    buffer(b,n) {vertices+=n-(buffers.get(b)||0); if(n) buffers.set(b,n);else buffers.delete(b);},
    image(unit,n){ textures+=n-(images.get(unit)||0); images.set(unit,n); },
    read(){return {geometryMB:vertices/1048576,textureMB:textures/1048576};}
  };
}
export function setFiltering(gl){
  const ext=gl.getExtension('EXT_texture_filter_anisotropic');
  const limit=ext?gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT):1;
  const surfaces=new Map();
  let amount=1;
  function apply(unit,tex){
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,amount);
  }
  return {
    add(unit,tex){
      if(ext && [3,4,5,6,7,8,9,10,12,13,14,15,16,18].includes(unit)){
        surfaces.set(unit,tex);
        apply(unit,tex);
      }
    },
    set(n){
      n=Math.min(limit,n);
      if(n!==amount){amount=n;for(const [unit,tex] of surfaces) apply(unit,tex);}
      return amount;
    }
  };
}
