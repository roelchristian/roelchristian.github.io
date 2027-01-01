import {leafDetail} from './exteriorDetail.js';
import {box,localMesh,surface} from './mesh.js';
import {courtLeaf} from './palaceFronts.js';
import {terraceLeaf,terraceGlass} from './terraceDoor.js';
import {portals as thresholds,palaceFloor} from './palaceThresholds.js';
import {palette as C} from './palacePalette.js';

function serviceLeaf(span) {
  const u=span/2;
  surface(17);
  box(u,.048,0,span-.004,2.786,.084,C.oak);
  for(const side of [-1,1]) {
    surface(17);
    for(const [y,h] of [[.235,.704],[1.132,1.49]]) {
      box(u,y,.045*side,span-.17,h,.022,0x39281e);
      box(u,y+.048,.06*side,span-.247,h-.096,.018,0x785035);
    }
    surface(18);
    box(span-.095,.925,.068*side,.063,.217,.053,0x9b672e);
    box(span-.137,1.046,.111*side,.159,.042,.057,0xd8aa53);
  }
}

function ease(x) {
  x=Math.min(1,Math.max(0,x));
  return x*x*(3-2*x);
}

// Keep the leaves open while the walker is in their sweep, including
// when backing up on the landing or pausing just inside the reveal.
function opening(site,x,z,rise,previous,still) {
  if(Math.abs(rise)>1.1) return 0;
  const a=x-site.x,b=z-site.z,along=a*site.dx+b*site.dz;
  const across=Math.max(0,Math.abs(a*site.dz-b*site.dx)-site.width/2);
  const d=Math.hypot(Math.max(0,along,-along-site.width/2),across*2.6);
  // In reduced motion the pair is already open throughout the approach.
  // Ease it shut only at a distance, before the furnished rooms disappear.
  if(still) return ease((21-d)/12);
  // Give the terrace pair time to clear a walker approaching either jamb.
  const approach=site.terrace?ease((2.9-d)/1.91):ease((2.38-d)/1.91);
  return Math.max(approach,Math.min(previous,ease((3.75-d)/2)));
}

// Both sides of a portal share one pair of moving leaves. The reflected
// landscape, software and transparent passes all use these hinge poses.
export function palacePortals(upload,draw) {
  const matrix=new Float32Array(16);
  matrix[5]=matrix[15]=1;
  matrix[13]=palaceFloor;
  const parts=thresholds.map(site=>{
    const {x,z,width,court}=site, terrace=site.terrace||site.garden, span=width/2-.042;
    const build=court?courtLeaf:terrace?terraceLeaf:serviceLeaf;
    const leaf=localMesh(()=>build(span));
    upload(leaf);
    const glass=terrace && localMesh(()=>terraceGlass(span));
    if(glass) upload(glass);
    const r=span+.24;
    return {site,span,leaf,glass,amount:0,bounds:{l:x-r,r:x+r,n:z-r,f:z+r,b:palaceFloor,t:palaceFloor+3.6}};
  });
  let lastX,lastZ;
  function render(x,z,still,rise,visible,panes,detailed=false) {
    const reset=still || Math.abs(x-lastX)>2 || Math.abs(z-lastZ)>2;
    lastX=x;lastZ=z;
    for(const part of parts) {
      const {site,span,bounds,leaf,glass}=part;
      if(panes && !glass) continue;
      const {dx,dz}=site;
      part.amount=opening(site,x,z,rise,reset?0:part.amount,still);
      if(visible && !visible(bounds)) continue;
      if(detailed && !part.trim) {
        part.trim=localMesh(()=>leafDetail(span,site.court,site.terrace||site.garden));
        upload(part.trim);
      }
      const theta=part.amount*Math.PI/2,c=Math.cos(theta),s=Math.sin(theta);
      for(const side of [-1,1]) {
        // Local X runs from hinge to latch, Z faces out when shut.
        const ux=-side*dz,uz=side*dx;
        matrix[0]=ux*c-dx*s; matrix[2]=uz*c-dz*s;
        matrix[8]=dx*c+ux*s; matrix[10]=dz*c+uz*s;
        matrix[12]=site.x-ux*span+.092*dx;
        matrix[14]=site.z-uz*span+.092*dz;
        draw(panes?glass:leaf,matrix);
        if(detailed) draw(part.trim,matrix);
      }
    }
  }
  const doors=(x,z,still,rise=0,visible,detailed=false)=>render(x,z,still,rise,visible,false,detailed);
  doors.glass=(x,z,still,rise=0,visible)=>render(x,z,still,rise,visible,true);
  // The chase camera can be several metres behind the walker. Use the
  // same position for the opaque, reflected, glazed and software passes.
  doors.atCamera=(camera,still,visible,detailed=false,panes=false)=>{
    const {x,z}=camera.walker??camera;
    render(x,z,still,camera.palaceRise??0,visible,panes,detailed);
  };
  return doors;
}
