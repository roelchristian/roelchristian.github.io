// A page-local dictionary of exact 32-bit words. Every
// 192-vertex visibility run is independently readable. Treating both
// attributes and coordinates as bits preserves NaNs, colour and flex tags.
const run=192,page=3072,words=5;
const encoded=new Uint32Array(page*words+1024),codes=new Uint8Array(encoded.buffer);
const slots=new Uint16Array(1024),indices=new Uint8Array(run*words);
const output=new Uint32Array(page*words);
const scratch={bytes:new Uint8Array(output.buffer),xyz:new Float32Array(output.buffer),
  normals:new Int8Array(output.buffer)};

export function packScenery(bytes) {
  const source=new Uint32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4);
  if(source.length>output.length)throw RangeError('Oversized exterior page');
  let offset=Math.ceil(source.length/(words*run)),item=0;
  for(let start=0;start<source.length;start+=run*words) {
    const end=Math.min(start+run*words,source.length),base=offset;
    encoded[item++]=base;
    let cursor=start;
    while(cursor<end) {
      // Stop a sub-run when the next distinct word needs a ninth bit.
      slots.fill(0);
      const table=offset+1;
      let distinct=0,n=0;
      while(cursor<end) {
        const v=source[cursor];
        let hash=Math.imul(v^(v>>>16),0x9e3779b1)>>>22;
        while(slots[hash] && encoded[offset+slots[hash]]!==v)hash=(hash+1)&1023;
        if(!slots[hash]) {
          if(distinct===256)break;
          encoded[table+distinct]=v;
          slots[hash]=++distinct;
        }
        indices[n++]=slots[hash]-1;
        cursor++;
      }
      encoded[offset]=(distinct<<16)|n;
      const first=table+distinct;
      codes.set(indices.subarray(0,n),first*4);
      offset=first+((n+3)>>>2);
    }
    // A run of unrelated words is cheaper to copy verbatim.
    if(offset-base>=end-start+1) {
      encoded[base]=0;
      encoded.set(source.subarray(start,end),base+1);
      offset=base+1+end-start;
    }
  }
  const data=encoded.slice(0,offset);
  return {data,codes:new Uint8Array(data.buffer)};
}

// Call after culling. The shared output uses the original page indices
// and remains valid until the next run is read.
export function readScenery(packed,start,end) {
  const {data,codes}=packed;
  let offset=data[start/run],pos=start*words;
  const stop=end*words;
  while(pos<stop) {
    const header=data[offset++];
    if(!header) {
      for(;pos<stop;pos++)output[pos]=data[offset++];
      break;
    }
    const n=header&65535,first=offset+(header>>>16);
    let i=first*4;
    for(const last=pos+n;pos<last;pos++)output[pos]=data[offset+codes[i++]];
    offset=first+((n+3)>>>2);
  }
  return scratch;
}

// WebGL keeps the estate packed until each block is ready for upload.
// Decode into a single reusable staging area, preserving authored order.
export function sealUploadPage({bytes,count}) {
  return {encoded:packScenery(bytes),count};
}
sealUploadPage.recycleSource=true;
export function uploadStaging(){
  let buffer=new Uint8Array(0);
  return data=>{
    const size=data.count*20;
    if(buffer.length<size) buffer=new Uint8Array(Math.max(55296*20,size));
    let offset=0;
    for(const {encoded,count} of data.pages()) {
      for(let start=0;start<count;start+=run) {
        const end=Math.min(start+run,count);
        const source=readScenery(encoded,start,end);
        buffer.set(source.bytes.subarray(start*20,end*20),offset);
        offset+=(end-start)*20;
      }
    }
    if(offset!==size) throw Error('Incomplete exterior vertex stream');
    return {count:data.count,bytes:buffer.subarray(0,size),xyz:new Float32Array(buffer.buffer,0,size/4)};
  };
}
