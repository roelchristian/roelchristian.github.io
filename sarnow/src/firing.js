// An ordinary day in residence. Tile stoves are charged in batches. They
// continue to give off heat long after the firebox has gone dark.
const unit=x=>Math.min(1,Math.max(0,x));
function burn(t,a,b) {
  const u=unit(Math.min(t-a,b-t)*1.55);
  return u*u*(3-2*u);
}
export function firing(f,hour,w) {
  const t=hour+(f.seed-.5)*.46;
  const wet=(w.sky?.[1]||0)+.55*(w.sky?.[2]||0);
  const outside=w.temp-2.6*wet;
  const cold=unit((16-outside)/13);
  const meals=Math.max(burn(t,4.4,8.5),burn(t,10,13.7),burn(t,16,20.7));
  const stove=f.kind!=='open' && f.kind!=='grate';
  const charge=Math.max(burn(t,4.6,8.2),cold*burn(t,12,14.6),burn(t,16.2,19.8));
  switch(f.use) {
    case 'range':return burn(t,4,21.4)*(.32+.53*meals+.12*cold);
    case 'bake':return .94*burn(t,3.8,9.2);
    case 'wash':return .74*burn(t,5.2,14);
    case 'house':return Math.max(.83*meals,cold*charge);
    case 'inn':return Math.max(.45*meals,cold*burn(t,5,23));
    case 'guest':return 0;
    case 'pavilion':return outside<1?0:cold*burn(t,14.6,20.5);
    case 'riding':return cold*Math.max(burn(t,6.5,10.5),burn(t,14,17.4));
    case 'lodge':return cold*burn(t,4.5,22.4);
    case 'service':return cold*charge;
    case 'bedroom':return cold*Math.max(burn(t,5,8.2),burn(t,18,21.8));
    case 'saloon':return cold*(stove?burn(t,11,15):burn(t,15,21.8));
    case 'dining':return cold*Math.max(.54*burn(t,11.6,14),burn(t,17,20.7));
    case 'billiard':case 'smoking':return cold*burn(t,18.7,23.6);
    case 'library':
      // On cold evenings keep the reading-room grate going after dinner.
      return cold*(stove?charge:burn(t,8,20.6+1.9*unit((9-outside)/9)));
    case 'study':return cold*(stove?charge:burn(t,8,20.6));
    case 'jozef':return cold*Math.max(burn(t,7,9.5),burn(t,16.5,23));
    default:return cold*(stove?charge:burn(t,13.7,22.6));
  }
}
