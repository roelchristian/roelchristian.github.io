// Optional, same-origin room packs. Workers always verify the full layout
// before using a pack. A missing, stale or invalid pack falls back to the
// procedural builder and cannot disable entry into a building.
import {indoorRanges} from './indoorMesh.js';
import {padStud} from './studMotion.js';

export function packRoom(scene,layout,release,encoder) {
  const parts=scene.parts??[scene.mesh];
  const chunks=[],sizes=[];
  function encode(bytes,stride) {
    if(!bytes) return;
    const count=bytes.length/stride;
    const stream=encoder.encodeVertexBuffer(bytes,count,stride);
    chunks.push(stream);
    sizes.push([stride,count,stream.length]);
  }
  for(const p of parts) encode(p.data.bytes,20);
  encode(scene.mesh?.wash,4);
  encode(scene.lights,4);
  const header=new TextEncoder().encode(JSON.stringify({release,layout,sizes,parts:parts.length,
    palace:!!scene.parts,rigs:scene.mesh?.rigs,wash:!!scene.mesh?.wash,lights:!!scene.lights}));
  const out=new Uint8Array(4+header.length+chunks.reduce((n,x)=>n+x.length,0));
  new DataView(out.buffer).setUint32(0,header.length,true);
  out.set(header,4);
  let p=4+header.length;
  for(const chunk of chunks) {out.set(chunk,p);p+=chunk.length;}
  return out;
}

export function unpackRoom(buffer,layout,release,decoder) {
  const n=new DataView(buffer).getUint32(0,true);
  if(n>4*1024*1024 || n+4>=buffer.byteLength) return null;
  const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,n)));
  if(meta.release!==release || meta.layout!==layout || meta.parts<1 ||
    meta.parts>128 || meta.sizes.length!==meta.parts+Number(meta.wash)+Number(meta.lights)) return null;
  // Only the surveyed, multi-part palace includes the two-storey
  // library. Retain the smaller bound for all other interiors.
  const limit=(meta.palace && meta.parts>1 && meta.lights && !meta.wash?104:96)*1024*1024;
  let cursor=n+4,total=0,index=0;
  function read(stride) {
    const [size,count,length]=meta.sizes[index++];
    total+=count*stride;
    if(size!==stride || !Number.isSafeInteger(count) || count<=0 || !Number.isSafeInteger(length) ||
       length<=0 || total>limit || cursor+length>buffer.byteLength) throw new RangeError('Invalid room pack');
    const bytes=new Uint8Array(count*stride);
    decoder.decodeVertexBuffer(bytes,count,stride,new Uint8Array(buffer,cursor,length));
    cursor+=length;
    return bytes;
  }
  const parts=[];
  for(let i=0;i<meta.parts;i++) {
    const bytes=read(20),count=bytes.length/20;
    if(count%3) return null;
    const ranges=indoorRanges({count,xyz:new Float32Array(bytes.buffer)});
    if(meta.rigs?.length) padStud(ranges,bytes);
    parts.push({...ranges,radius:0,data:{bytes,count}});
  }
  const wash=meta.wash?read(4):null,lights=meta.lights?read(4):null;
  if(cursor!==buffer.byteLength) return null;
  if(meta.palace) return lights?{parts,lights}:null;
  return {mesh:{...parts[0],wash,rigs:meta.rigs},lights};
}

export function roomPackURL(href,name) {
  const url=new URL(href),release=url.searchParams.get('v');
  if(!release || !/^[a-zA-Z0-9_-]+$/.test(release) || !/^[a-zA-Z0-9_-]+$/.test(name)) return;
  return new URL('../packs/'+release+'/'+name+'.bin',url);
}

export const chunksFor=name=>name==='palace'?Array.from({length:9},(_,i)=>'palace-'+i+'.bin'):[name+'.bin'];
export async function fetchRoom(name,layout) {
  const url=roomPackURL(self.location.href,name);
  if(!url) return;
  const release=new URL(self.location.href).searchParams.get('v');
  const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),8500);
  try {
    const chunks=await Promise.all(chunksFor(name).map(async file=>{
      const response=await fetch(new URL(file,url),{signal:stop.signal});
      if(!response.ok || Number(response.headers.get('content-length'))>8388608) throw new Error('Room pack unavailable');
      const chunk=await response.arrayBuffer();
      if(chunk.byteLength>8388608) throw new Error('Invalid room part');
      return chunk;
    }));
    const data=chunks.length===1?chunks[0]:await new Blob(chunks).arrayBuffer();
    const {MeshoptDecoder}=await import(new URL('decoder.mjs',url).href);
    await MeshoptDecoder.ready;
    return unpackRoom(data,layout,release,MeshoptDecoder);
  } finally { stop.abort(); clearTimeout(timer); }
}
