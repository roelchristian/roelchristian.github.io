// Keep the south garden, chapel steps and croquet court on separate
// benches. On the rose walk the entire rise is taken up before the apse.
export const croquet=[86,143,30,20];
const blend=t=>t<=0?1:t>=1?0:1-t*t*(3-2*t);
export function lawnGrade(x,z,h){
  if(x<45 || x>118 || z<14 || z>186) return h;
  function bench(y,a,b,c,d,margin){
    const f=blend(Math.max(a-x,x-b,c-z,z-d)/margin);
    h+=f*(y-h);
  }
  if(z>=27 && x>=52.5)bench(20.72,52.5,69.5,27,67,3.5);
  bench(21.11,77,94,34,58,7);
  bench(21.45,76,82,22,31,5);
  bench(20.72+1.08*(1-blend((z-67)/35)),53,69,67,103,7);
  bench(21.8,52,70,103,127,7);
  bench(20.62,84,98,98,116,9);
  bench(18.24-.002*(z-143),71,102,133,154,6);
  // Carry the terrace to the crest of the path. Ease the descent to
  // the evening walk over 47 metres, leaving the croquet drain intact.
  if(z>=119 && x>49 && x<71){
    const v=Math.max(0,z-130);
    const weight=blend((z-166)/18)*blend((x-65)/6)*blend((53-x)/4)*blend((127-z)/8);
    h+=(21.8-.112*v-h)*weight;
  }
  if(x>49 && x<52.5 && z>65 && z<=96){
    const f=blend((x-49)/3.5)*blend((67-z)/2)*blend((z-76)/20);
    h+=(20.3-h)*f;
  }
  return h;
}
