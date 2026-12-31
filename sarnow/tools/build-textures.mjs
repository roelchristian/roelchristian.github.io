// Optional Linux x64 build. The installed encoder is never shipped to the visitor.
import {readFile,writeFile,mkdir,mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {createDefaultContainer,write,VK_FORMAT_ASTC_6x6_UNORM_BLOCK} from 'ktx-parse';
import {readAtlas} from '../src/texturePacks.js';
const exe=fileURLToPath(new URL('./bin/linux-x64/astcenc-sse2',import.meta.resolve('@gpu-tex-enc/astc')));
const root=fileURLToPath(new URL('../',import.meta.url));
const release=(await readFile(join(root,'index.html'),'utf8')).match(/style\.css\?v=([\w-]+)/)[1];
const dir=join(root,'packs',release);
await mkdir(dir,{recursive:true});
const tmp=await mkdtemp(join(tmpdir(),'sarnow-'));
try{
  for(const name of ['paintings','feasts','statuary','stations','collections','surveys']){
    const original=join(root,name+'.webp'),image=sharp(original);
    const {width,height}=await image.metadata();
    const k=createDefaultContainer();
    Object.assign(k,{pixelWidth:width,pixelHeight:height,levelCount:Math.floor(Math.log2(Math.max(width,height)))+1,
      vkFormat:VK_FORMAT_ASTC_6x6_UNORM_BLOCK});
    Object.assign(k.dataFormatDescriptor[0],{colorModel:162,transferFunction:1,
      texelBlockDimension:[5,5,0,0],bytesPlane:[16,0,0,0,0,0,0,0],
      samples:[{bitOffset:0,bitLength:127,channelType:0,samplePosition:[0,0,0,0],sampleLower:0,sampleUpper:4294967295}]});
    const src=join(tmp,'in.png'),dst=join(tmp,'out.astc');
    for(let i=0;i<k.levelCount;i++){
      await sharp(original).resize(Math.max(1,width>>i),Math.max(1,height>>i),{fit:'fill'}).png().toFile(src);
      execFileSync(exe,['-cl',src,dst,'6x6','-fast','-j','2','-silent']);
      const levelData=(await readFile(dst)).subarray(16);
      k.levels.push({levelData,uncompressedByteLength:levelData.length});
    }
    const bytes=write(k);
    assert.equal(readAtlas(bytes.slice().buffer)?.length,k.levelCount);
    await writeFile(join(dir,name+'.ktx2'),bytes);
    console.log(name,bytes.length);
  }
}finally{await rm(tmp,{recursive:true,force:true});}
