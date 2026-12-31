import {observances} from './feastCalendar.js';
import {localMesh} from './mesh.js';
import {palaceFeasts} from './palaceFeasts.js';
import {churchFeasts} from './churchFeasts.js';
import {villageFeasts} from './villageFeasts.js';

// Share geometry between passes. Only retain the current observance, and
// defer construction until a visit actually calls for the relevant scene.
const builders={palace:palaceFeasts,church:churchFeasts,village:villageFeasts};
export function feastScenes(prepare,release=()=>{}) {
  let stamp,key,flags;
  const meshes=new Map();
  function update(day,minutes,detailed) {
    const now=day*2880+2*Math.floor(minutes)+Number(!!detailed);
    if(stamp===now) return flags;
    stamp=now;
    const f=observances(day,minutes,!!detailed);
    const next=Object.keys(f).filter(k=>k!=='day'&&f[k]).join('/')+
      (day===306||f.easterTable&&day===96||f.tree&&day<=6?'/reduced':'');
    if(next!==key) {
      for(const mesh of meshes.values()) if(mesh) release(mesh);
      meshes.clear();
      key=next;
    }
    flags=f;
    return f;
  }
  function get(name) {
    if(!meshes.has(name)) {
      const block=localMesh(()=>builders[name](flags));
      meshes.set(name,block.data.count?prepare(block):null);
    }
    return meshes.get(name);
  }
  return {update,get};
}
