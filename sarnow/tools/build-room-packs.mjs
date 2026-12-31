// Optional build. Run from sarnow after installing meshoptimizer@1.3.0.
// Every pack must pass a byte-for-byte round trip before it can be served.
import {mkdir,writeFile,readFile,copyFile} from 'node:fs/promises';
import {strict as assert} from 'node:assert';
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
import {roomGeometry,roomLayout} from '../src/roomGeometry.js';
import {palaceGeometry,palaceLayout} from '../src/palaceGeometry.js';
import {yardPlans} from '../src/yardPlan.js';
import {packRoom,unpackRoom,chunksFor} from '../src/roomPacks.js';

const base=new URL('../',import.meta.url);
const html=await readFile(new URL('index.html',base),'utf8');
const release=html.match(/style\.css\?v=([\w-]+)(?=["&])/)?.[1];
assert(release);
const dir=new URL('packs/'+release+'/',base);
await mkdir(dir,{recursive:true});
const decoder=new URL(import.meta.resolve('meshoptimizer/decoder'));
await copyFile(decoder,new URL('decoder.mjs',dir));
await copyFile(new URL('LICENSE.md',decoder),new URL('LICENSE.md',dir));
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready]);
for(const name of ['palace','kitchen','annexe','chapel',...yardPlans.keys()]) {
  const palace=name==='palace';
  const layout=palace?palaceLayout():roomLayout(name);
  const scene=palace?palaceGeometry():roomGeometry(name,name!=='chapel');
  const packed=packRoom(scene,layout,release,MeshoptEncoder);
  const check=unpackRoom(packed.buffer,layout,release,MeshoptDecoder);
  assert.deepEqual(check,scene);
  assert.equal(unpackRoom(packed.buffer,layout,release+'-stale',MeshoptDecoder),null);
  const chunks=chunksFor(name);
  const step=palace && packed.length>8*2097152 && packed.length<=9*2097152 ? 2097152 : Math.ceil(packed.length/chunks.length);
  assert(step<=8388608);
  for(const [i,file] of chunks.entries()) await writeFile(new URL(file,dir),packed.subarray(i*step,(i+1)*step));
  console.log(name,packed.length);
}
