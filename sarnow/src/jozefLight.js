// Local material numbers belong to the palace pass. Pigments are also
// ordinary colours, so the same geometry works in the software renderer.
export const mirror=124,glaze=125,glass=126,linenWeave=127,quilted=128,wallSilk=129,carpetPile=130;

// The private apartment occupies the north-west return, in the survey's
// east/south coordinates. Keep the bedroom, cabinet and service lobby
// exact rather than extending the old rectangular wash across other rooms.
const privateRooms=[
  [17,[-12,-42,.1,-38]],
  [16,[-12,-38,-7.32,-34.04]],
  [18,[-7.32,-38,-3.32,-34.04]],
  [35,[-3.32,-38,.1,-36.18],[-3.32,-36.18,-1.25,-34.04]],
  [15,[.1,-42,4.79,-36.18]],
  [26,[-12,-34.04,-1.25,-28]]
];
const within=([l,t,r,b],e,s)=>e>=l && s>=t && e<r && s<b;
export function privateRoomAt(e,s) {
  return privateRooms.find(([, ...rects])=>rects.some(rect=>within(rect,e,s+20)))?.[0]??0;
}
const scalar=x=>Number.isInteger(x)?x+'.':String(x);
const vec=(x,y)=>'vec2('+scalar(x)+','+scalar(y)+')';
const roomTests=privateRooms.map(([id,...rects])=>
  'if('+rects.map(([l,t,r,b])=>'withinPrivate(es,'+vec(l,t)+','+vec(r,b)+')').join(' || ')+') return '+id+';'
).join('\n  ');

export const privateLightGLSL=`
uniform vec3 beam;
bool withinPrivate(vec2 es,vec2 lo,vec2 hi) {
  return all(greaterThanEqual(es,lo)) && all(lessThan(es,hi));
}
int privateRoom(vec2 es) {
  ${roomTests}
  return 0;
}
vec2 nearerPrivate(vec2 p,vec2 a,vec2 b) {
  return dot(p-a,p-a)<dot(p-b,p-b)?a:b;
}
vec2 privateWindow(vec2 p,int chamber) {
  if(chamber==16) return vec2(-11.29,-35.);
  if(chamber==17) {
    vec2 bay=vec2(-11.29,-39.52);
    bay=nearerPrivate(p,bay,vec2(-9.56,-41.29));
    bay=nearerPrivate(p,bay,vec2(-5.45,-41.29));
    return nearerPrivate(p,bay,vec2(-1.32,-41.29));
  }
  if(chamber==26) return vec2(-11.29,-30.48);
  return vec2(2.79,-41.29);
}
float insetShade(vec2 p,vec2 halfSize,float blur) {
  return 1.-smoothstep(0.,blur,length(max(abs(p)-halfSize,vec2(0.))));
}
// Trace the first wall met by a ray from either dressing glass. A softened
// elevation stands in for the reflected joinery, with no second render pass.
vec3 dressingGlass(vec3 origin,vec3 ray,float grainValue) {
  vec3 bounds=mix(vec3(-37.89,0.,-7.56),vec3(-34.2,5.6,-4.40),step(vec3(0.),ray));
  vec3 t=abs(bounds-origin)/max(abs(ray),vec3(.001));
  vec3 hit=origin+ray*min(t.x,min(t.y,t.z));
  float u=t.x<t.z ? hit.z : hit.x;
  float h=hit.y;
  vec3 c=mix(vec3(.57,.56,.50),vec3(.80,.77,.67),smoothstep(1.04,1.15,h));
  c+=.105*insetShade(vec2(0.,h-1.09),vec2(0.,.023),.044);
  c-=.17*(1.-smoothstep(.18,.29,h));
  c-=.09*insetShade(vec2(abs(fract(u)-.5)-.41,h-.63),vec2(.012,.3),.03);
  vec3 wood=vec3(.39,.24,.16);
  if(t.z<t.x) {
    if(ray.z>0.) {
      float door=abs(hit.x+36.59);
      c=mix(c,wood,insetShade(vec2(door,h-1.61),vec2(.5,1.6),.038));
      c+=.08*insetShade(vec2(door-.36,h-1.6),vec2(.018,1.36),.04);
      c=mix(c,vec3(.19,.2,.22),insetShade(vec2(hit.x+35.58,h-1.35),vec2(.29,.51),.07));
    } else {
      // The former linen door is closed; the returned wall is continuous.
      c=mix(c,wood*.76,insetShade(vec2(hit.x+35.15,h-1.1),vec2(.68,1.1),.053));
    }
  } else {
    c=mix(c,wood,insetShade(vec2(hit.z+5.51,h-.4),vec2(.68,.4),.037));
    c=mix(c,vec3(.52,.61,.60),insetShade(vec2(hit.z+5.49,h-1.64),vec2(.33,.4),.046));
  }
  return mix(c,vec3(.50,.60,.59),.33)+.035*grainValue;
}

// Contact where objects meet their supports. Work in local coordinates
// at the measured height of the writing leather, tray and washstand.
float tableShade(vec2 es,float h) {
  if(h<.787 || h>.831) return 0.;
  vec2 q=es-vec2(2.78,-40.31);
  if(abs(q.x)<.966 && abs(q.y)<.45) {
    float shadow=insetShade(q-vec2(-.08,.08),vec2(.343,.255),.035);
    shadow=max(shadow,insetShade(q-vec2(.588,.152),vec2(.213,.153),.03));
    shadow=max(shadow,insetShade(q-vec2(-.654,.089),vec2(.16,.198),.048));
    shadow=max(shadow,insetShade(q-vec2(.03,-.262),vec2(.182,.077),.03));
    return shadow*(1.-smoothstep(.801,.807,h));
  }
  q=es-vec2(-5.45,-37.47);
  if(abs(q.x)<.64 && abs(q.y)<.31) {
    return max(1.-smoothstep(.106,.22,length(q-vec2(-.116,.028))),
               1.-smoothstep(.08,.141,length(q-vec2(.321,-.042))));
  }
  q=vec2(-7.65,-30.48)-es;
  if(abs(q.x)<.59 && abs(q.y)<.385) {
    if(h<.802) return insetShade(q+vec2(.116,0.),vec2(.282,.212),.032);
    float r=min(length(q-vec2(-.018,.094)),length(q-vec2(-.29,.061)));
    return max(1.-smoothstep(.064,.109,r),1.-smoothstep(.05,.098,length(q+vec2(.174,.101))));
  }
  return 0.;
}
`;

export const privateShading=`
  if(upper && pos.x>= -62. && pos.x< -48. && pos.z>= -15.79 && pos.z< 1.) {
    vec2 es=vec2(-11.-pos.z,pos.x+20.);
    int chamber=privateRoom(es);
    if(chamber!=0) {
      vec3 at=vec3(es.y,h,pos.z), V=normalize(view), normal=normalize(N);
      bool bedroom=chamber==17, study=chamber==15,
        dressing=chamber==18, saloon=chamber==26, lobby=chamber==35;
      vec2 lamp=bedroom?vec2(-.80,-38.85):chamber==16?vec2(-9.71,-34.56):
        study?nearerPrivate(es,vec2(3.42,-40.53),vec2(3.87,-36.72)):vec2(-4.15,-28.84);
      vec3 L=vec3(lamp.y-es.y,1.29-h,es.x-lamp.x);
      float d2=dot(L,L);
      vec3 lampDir=L*inversesqrt(max(d2,.0001));
      float falloff=(dressing || lobby)?0.:1./(1.+3.15*d2);
      vec3 ray=reflect(-V,normal);
      vec3 warm=vec3(1.,.677,.344);
      float cosView=clamp(abs(dot(normal,V)),0.,1.);
      float grazing=1.-cosView;
      // Keep the cool highlights directed towards the nearest actual
      // casement. All three north windows now belong to the bedroom.
      vec2 bay=privateWindow(es,chamber);
      vec3 skyDir=normalize(vec3(bay.y-es.y,2.85-h,es.x-bay.x));
      float window=(dressing || lobby ? .12 : 1.)*(1.-dusk);
      float exposure=dot(normal,skyDir);
      lit*=.91+.14*exposure*window;
      lit+=base*warm*falloff*(.058+1.06*dusk)*(.53+.47*max(0.,dot(normal,lampDir)));
      if(type==${mirror}. && dressing) {
        lit=dressingGlass(at,ray,tex)*(.78*ambientTint+.23*dusk*warm);
        lit+=vec3(.088,.106,.105)*(.3+grazing);
      }
      if(type==61. || type==65. || type==69. || type==107. || type==${glaze}. || type==${glass}.) {
        float bright=type==${glass}.?.68:type==${glaze}.?.36:type==69.?.41:type==107.?.09:.095;
        float focus=bright>.3?63.:14.;
        float shine=pow(max(dot(ray,skyDir),0.),focus);
        float flame=pow(max(dot(ray,lampDir),0.),focus*.68);
        lit+=bright*(vec3(.89,.95,1.)*window*shine+warm*flame*falloff*(.48+3.*dusk));
        lit+=bright*pow(grazing,3.)*(.25*ambientTint+.1*dusk*warm);
        if(type==${glass}.) {
          float band=smoothstep(.56,.97,cos(10.*ray.x+3.*ray.z));
          lit+=vec3(.125,.16,.17)*band*(.4+grazing)*ambientTint;
        }
      }
      if(type==61.) {
        // Long grain broken by small curls where a board has been quartered.
        vec2 q=abs(normal.y)>.65?pos.xz:vec2(abs(normal.z)>.62?pos.x:pos.z,h);
        float warp=noise(q*vec2(4.6,1.7));
        float cut=noise(vec2(39.*q.x+3.7*warp,2.1*q.y));
        lit*=.88+.15*cut+.09*warp;
      }
      if(type==${wallSilk}. || type==${quilted}. || type==${linenWeave}. || type==${carpetPile}.) {
        vec2 q=abs(normal.y)>.58?pos.xz:vec2(abs(normal.z)>.6?pos.x:pos.z,h);
        vec2 delta=fwidth(q);
        float pixel=max(delta.x,delta.y);
        float yarn=sin(857.*q.x)*sin(983.*q.y);
        lit*=1.+.086*yarn*(1.-smoothstep(.001,.004,pixel))+.019*tex;
        if(type==${quilted}.) {
          vec2 cord=abs(fract((q.x+vec2(q.y,-q.y))/.142)-.5);
          float seam=min(cord.x,cord.y);
          lit*=1.+(.096*cos(6.283*cord.x)*cos(6.283*cord.y)-.24*exp(-seam*31.))*(1.-smoothstep(.006,.028,pixel));
        } else if(type==${wallSilk}.) {
          float strip=abs(fract(q.x*6.25)-.5);
          lit*=1.+(.015*cos(q.x*39.27)-.038*exp(-abs(strip-.39)*92.))*(1.-smoothstep(.007,.027,pixel));
        } else if(type==${carpetPile}.) {
          // The vine winds between the stepped flowers in the pile. Fit
          // the repeat to the knotted field, stopping at the guard stripes.
          vec2 centre=chamber==16?vec2(-9.35,-36.03):study?vec2(2.47,-38.88):vec2(-7.55,-30.9);
          vec2 field=chamber==16?vec2(1.52,1.405):study?vec2(1.65,1.525):vec2(2.95,2.3);
          field-=.23*min(field.x,field.y);
          vec2 p=abs(es-centre);
          if((chamber==16 || study || saloon) && all(lessThan(p,field))) {
            vec2 cell=p*(round(field/.30)+.65)/field;
            vec2 leaf=abs(fract(cell+.5)-.5);
            float v=abs(leaf.x+leaf.y-.71-.05*sin(10.*leaf.x));
            float petal=length((leaf-vec2(.36,.34))*vec2(1.,1.7));
            float stem=1.-smoothstep(.008,.036,v);
            float knot=1.-smoothstep(.01,.04,abs(petal-.105));
            float flower=1.-smoothstep(.018,.054,abs(length(leaf)-.19));
            float faded=(1.-smoothstep(.009,.034,pixel))*(.8+.2*noise(q*11.));
            lit=mix(lit,lit*vec3(1.41,1.18,.92),faded*max(max(.75*stem,knot),flower));
          }
          lit*=.885+.145*noise(q*136.)+.072*noise(q*vec2(3.,27.));
        }
      }
      if(type==122. || type==123. || type==${quilted}.) lit+=.11*base*grazing*grazing*ambientTint;
      if(type==${linenWeave}. && bedroom && h<.72) {
        // The underside of the pillowcase and exposed ticking beneath it.
        // Resolve to the relocated bed's own W-facing coordinate system.
        vec2 bed=vec2(es.y+39.85,-1.26-es.x);
        if(abs(bed.x)<.70 && bed.y> -1.05 && bed.y< -.425) {
          float under=(1.-smoothstep(.619,.704,h))*smoothstep(.425,.545,-bed.y);
          lit*=1.-.23*under;
        }
      }
      lit*=1.-.36*tableShade(es,h);
      if(!dressing && !lobby && h>.79 && h<.804) lit*=.62+.38*smoothstep(.107,.18,length(es-lamp));
      // A soft shoulder on sunlit linen and on walls close to a lamp.
      vec3 excess=max(lit-.72,vec3(0.));
      lit=min(lit,vec3(.72))+excess/(1.+3.45*excess);
    }
  }
`;
