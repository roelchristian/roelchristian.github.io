import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
test('Travel icons share the estate release and work without remote fonts or images',()=>{
  const page=read('index.html'),css=read('travel-controls.css');
  const release=page.match(/style\.css\?v=([\w-]+)/)[1];
  assert(page.includes('travel-controls.css?v='+release));
  assert(!/url\(['"]?https?:/.test(css));
  for(const [,name] of css.matchAll(/var\(--trip-([a-z]+)\)/g))
    assert(css.includes('--trip-'+name+':url('),name);
  for(const mode of ['foot','horse','coach']){
    const svg=page.match(new RegExp('id="travel-'+mode+'"><svg[^>]*>(.*?)</svg>'))[1];
    const mask=css.split('--trip-'+mode+':url(')[1].split('\n')[0];
    assert(decodeURIComponent(mask).includes(svg),mode+' icon differs from the Travel menu');
  }
});
