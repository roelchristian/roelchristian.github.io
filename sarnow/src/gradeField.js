import {rawLift} from './eminence.js';

// World space is the survey plus this displacement. Keep local floor,
// collision, room pack and material coordinates in their surveyed frame.
// One two-metre grid for both renderers, with 1/256 m vertical precision.
export const gridWidth=512,gridHeight=448;
let data;
export function gradePixels() {
  if(data)return data;
  data=new Uint8Array(2*gridWidth*gridHeight);
  let i=0;
  for(let z=-576;z<320;z+=2)for(let x=-512;x<512;x+=2) {
    const h=Math.round(rawLift(x,z)*256);
    data[i++]=h>>8;
    data[i++]=h&255;
  }
  return data;
}
function height(i) {return data[i]+data[i+1]/256;}
export function lift(x,z) {
  if(!(x> -512 && x<510 && z> -576 && z<318))return 0;
  if(!data)gradePixels();
  const u=(x+512)*.5,v=(z+576)*.5,a=u|0,b=v|0;
  const i=2*(b*gridWidth+a),j=i+2*gridWidth,f=u-a;
  return (1-v+b)*((1-f)*height(i)+f*height(i+2))+
    (v-b)*((1-f)*height(j)+f*height(j+2));
}
export const gradeGLSL=`
uniform highp sampler2D estateGrade;
uniform highp float eyeLift;
float gradeDelta(vec2 p) {
  vec2 uv=(p+vec2(513.,577.))/vec2(1024.,896.);
  return dot(textureLod(estateGrade,uv,0.).rg,vec2(255.,255./256.))-eyeLift;
}
`;
