// Narrow KTX2 reader for pre-transcoded, linear ASTC 6x6 atlases.
// Reject arrays, cubes, supercompression, incomplete mips and unexpected formats.
export function readAtlas(data) {
  const dv=new DataView(data),u=o=>dv.getUint32(o,true);
  if(data.byteLength<104 || data.byteLength>16777216 ||
    ![171,75,84,88,32,50,48,187,13,10,26,10].every((v,i)=>dv.getUint8(i)===v) ||
    u(12)!==165 || u(16)!==1 || u(28) || u(32) || u(36)!==1 || u(44)) return;
  const w=u(20),h=u(24),n=u(40);
  if(!w || !h || Math.max(w,h)>4096 || n!==Math.floor(Math.log2(Math.max(w,h)))+1 || data.byteLength<80+24*n) return;
  const levels=[];
  let end=data.byteLength;
  for(let i=0;i<n;i++){
    const p=80+i*24,start=u(p),length=u(p+8),width=Math.max(w>>i,1),height=Math.max(h>>i,1);
    if(u(p+4)||u(p+12)||u(p+20)||u(p+16)!==length || start<80+24*n || start+length>end ||
      length!==16*Math.ceil(width/6)*Math.ceil(height/6)) return;
    levels.push({width,height,bytes:new Uint8Array(data,start,length)});
    end=start;
  }
  return levels;
}
export function compressedArt(gl,source){
  const url=new URL(source),release=url.searchParams.get('v');
  if(!release || !/^[\w-]+$/.test(release) || new URLSearchParams(location.search).get('ktx')!=='1') return;
  const ext=gl.getExtension('WEBGL_compressed_texture_astc');
  if(!ext) return;
  return async (file,unit,texture)=>{
    const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),4000);
    try{
      const path='../packs/'+release+'/'+file.replace('.webp','.ktx2');
      const pack=new URL(path,url);
      if(url.searchParams.has('retry')) pack.searchParams.set('retry',url.searchParams.get('retry'));
      const result=await fetch(pack,{signal:abort.signal});
      if(!result.ok) return;
      const levels=readAtlas(await result.arrayBuffer());
      if(!levels || gl.isContextLost()) return;
      gl.activeTexture(gl.TEXTURE0+unit);
      gl.bindTexture(gl.TEXTURE_2D,texture);
      let size=0;
      levels.forEach(({width,height,bytes},i)=>{
        gl.compressedTexImage2D(gl.TEXTURE_2D,i,ext.COMPRESSED_RGBA_ASTC_6x6_KHR,width,height,0,bytes);
        size+=bytes.byteLength;
      });
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      return size;
    }catch{return;}finally{clearTimeout(timer);}
  };
}
