// WebGL remains responsible for presentation. The optional compute pass
// classifies nearby stand records in the background, never awaiting a GPU
// readback on the animation thread. Five inward normals, in world space.
export function sightPlanes({eye,forward,right,up,fx,fy}) {
  const data=new Float32Array(24);
  data.set(eye);
  data.set(forward,4);
  let i=8;
  for(const [axis,f] of [[right,fx],[up,fy]]) for(const sign of [-1,1]) {
    const scale=1/Math.hypot(1,f);
    for(let k=0;k<3;k++) data[i+k]=(forward[k]+sign*f*axis[k])*scale;
    i+=4;
  }
  return data;
}

// A conservative envelope includes wind deflection, the root flare and
// crown lean. Far stands have their own, much wider combined silhouettes.
export function stemVisible(planes,data,j) {
  const scale=-data[j+3],x=data[j]-planes[0],y=data[j+1]+12*scale-planes[1],z=data[j+2]-planes[2];
  const min=-19*scale-2;
  for(let i=4;i<24;i+=4)
    if(x*planes[i]+y*planes[i+1]+z*planes[i+2]<min) return false;
  return true;
}

// Retain the asynchronous result only while the eye and every plane
// remain within the exact slack allowed in the compute shader.
export function currentSight(a,b) {
  if(!a || !b) return false;
  for(let i=0;i<24;i+=4) {
    const d=(a[i]-b[i])**2+(a[i+1]-b[i+1])**2+(a[i+2]-b[i+2])**2;
    if(d>(i===0?4:.0016)) return false;
  }
  return true;
}
const code=`
@group(0) @binding(0) var<uniform> planes: array<vec4f,6>;
@group(0) @binding(1) var<storage,read> stems: array<vec4f>;
@group(0) @binding(2) var<storage,read_write> mask: array<u32>;
@compute @workgroup_size(64) fn classify(@builtin(global_invocation_id) id: vec3u) {
  let i=id.x;
  if(i>=u32(planes[0].w)) {return;}
  let stem=stems[i];
  let delta=stem.xyz-vec3f(0.,stem.w*12.,0.)-planes[0].xyz;
  let minDot=19.*stem.w-4.1-.041*length(delta);
  var keep=1u;
  for(var k=1u;k<6u;k++) {
    if(dot(delta,planes[k].xyz)<minDot) {keep=0u; break;}
  }
  mask[i]=keep;
}`;

export function woodlandCompute(invalidate,enabled=new URLSearchParams(globalThis.location?.search).get('webgpu')==='1') {
  const api=globalThis.navigator?.gpu;
  let status=enabled?'fallback':'off',device,program,uniform,input,output,readback,bind;
  let pending=false,cache,last=-Infinity,closed=false;
  const capacity=65536; // about twice a fully occupied 720 m disk
  function close() {
    if(closed) return;
    closed=true;status='fallback';cache=null;
    device?.destroy();
  }
  async function prepare() {
    const adapter=await api.requestAdapter();
    if(!adapter || closed) return;
    device=await adapter.requestDevice();
    if(closed) {device.destroy();return;}
    device.lost.then(close,close);
    device.addEventListener('uncapturederror',close);
    const pipeline=await device.createComputePipelineAsync({
      layout:'auto',compute:{module:device.createShaderModule({code}),entryPoint:'classify'}
    });
    if(closed) return;
    const U=GPUBufferUsage;
    uniform=device.createBuffer({size:96,usage:U.UNIFORM|U.COPY_DST});
    input=device.createBuffer({size:capacity*16,usage:U.STORAGE|U.COPY_DST});
    output=device.createBuffer({size:capacity*4,usage:U.STORAGE|U.COPY_SRC});
    readback=device.createBuffer({size:capacity*4,usage:U.MAP_READ|U.COPY_DST});
    bind=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),
      entries:[uniform,input,output].map((buffer,binding)=>({binding,resource:{buffer}}))});
    program=pipeline;
    status='ready';
  }
  if(enabled && api) prepare().catch(close);

  let source,offsets,revision=-1,count=0;
  async function submit(planes,patches,version) {
    pending=true;
    if(version!==revision) {
      source??=new Float32Array(capacity*4);
      offsets=new Map();
      count=0;
      for(const p of patches) {
        if(!p.stems || p.order>890*890) continue;
        const n=p.stems.length/4;
        if(n+count>capacity) break;
        offsets.set(p,count);
        source.set(p.stems,count*4);
        count+=n;
      }
      revision=version;
      if(count) device.queue.writeBuffer(input,0,source,0,count*4);
    }
    if(!count) {pending=false;return;}
    const view=planes.slice();
    view[3]=count;
    device.queue.writeBuffer(uniform,0,view);
    const encoder=device.createCommandEncoder(),pass=encoder.beginComputePass();
    pass.setPipeline(program);pass.setBindGroup(0,bind);
    pass.dispatchWorkgroups(Math.ceil(count/64));pass.end();
    encoder.copyBufferToBuffer(output,0,readback,0,count*4);
    device.queue.submit([encoder.finish()]);
    await readback.mapAsync(GPUMapMode.READ,0,count*4);
    if(closed) return;
    const mask=new Uint32Array(readback.getMappedRange(0,count*4)).slice();
    readback.unmap();
    cache={view,offsets,mask,version};
    pending=false;
    status='active';
    invalidate();
  }
  return {
    close,
    get status(){return status;},
    classify(planes,patches,version) {
      if(closed || !program) return null;
      if(cache?.version===version && currentSight(cache.view,planes)) return cache;
      const now=performance.now();
      if(!pending && now-last>=100) {
        last=now;
        submit(planes,patches,version).catch(close);
      }
      return null;
    }
  };
}
