// The tether keeps the muzzle by the rail. Only the ears and switch move
// in the outdoor pass, avoiding another palette of skeletal transforms.
import {pair} from './innYardPlan.js';

const sides=pair.map(({a})=>'vec2('+Math.cos(a).toFixed(6)+','+Math.sin(a).toFixed(6)+')');
export const innMotion=`
  if(kind>=122. && kind<=127.) {
    bool grey=kind<125.;
    vec2 side=grey?${sides[0]}:${sides[1]};
    float part=kind-(grey?122.:125.);
    // The room byte holds the root height above the inn yard datum.
    float h=vertex.y+11.-room*.025;
    if(clock>0. && !depthOnly) {
      float t=clock*(grey?1.07:.89)+(grey?2.5:.4);
      if(part==0.) {
        float w=clamp(-h*.84,0.,1.);
        float beat=smoothstep(.18,.99,sin(.82*t+.42*sin(t*.37)));
        float arc=beat*sin(5.2*t-.9*w);
        pos.xz+=side*w*w*(.33*arc+.024*sin(t*2.3));
        pos.y+=w*w*.068*arc*arc;
      } else {
        float t1=t+part*1.91;
        float turn=smoothstep(.79,1.,sin(1.31*t1+.65*sin(1.64*t1)));
        float tip=max(0.,h)*turn;
        pos.xz+=tip*(side*(part==1.?-.33:.33)+vec2(side.y,-side.x)*.44);
        pos.y-=tip*.16;
      }
    }
    pigment.a=0.;
    room=0.;
  }
`;
