import {readFile,readdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {fetchRoom,chunksFor} from '../src/roomPacks.js';
import {palaceLayout} from '../src/palaceGeometry.js';
import {roomLayout} from '../src/roomGeometry.js';
import {readAtlas} from '../src/texturePacks.js';
const base=new URL('../',import.meta.url),release=(await readFile(new URL('index.html',base),'utf8')).match(/style\.css\?v=([\w-]+)/)[1];
const root=new URL('packs/'+release+'/',base);
const packs=await readdir(root).catch(()=>[]);
if(packs.length){
  const files=packs.filter(f=>f.endsWith('.ktx2'));
  assert.equal(files.length,6);
  for(const file of files){
    const data=new Uint8Array(await readFile(new URL(file,root)));
    assert(readAtlas(data.buffer).length>8);
    assert(!readAtlas(data.slice(0,-32).buffer));
  }
  assert(chunksFor('palace').every(name=>packs.includes(name)));
  globalThis.self={location:new URL('src/palaceWorker.js?v='+release,base)};
  globalThis.fetch=async url=>new Response(await readFile(url));
  assert((await fetchRoom('palace',palaceLayout())).parts.length>1);
  assert((await fetchRoom('kitchen',roomLayout('kitchen'))).mesh.data.count>0);
  assert.equal(await fetchRoom('kitchen','stale'),null);
}
