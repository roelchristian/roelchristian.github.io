import {marble,wool,metal,carved,opal,field} from './stairCraft.js';

// Survey coordinates, as in shadePalace. Light through the three east
// windows falls across both flights. The lower row ends below the gallery.
export const stairLighting=`
  if((type>=${marble}. && type<=${field}.) || (type==61. && pos.x< -12.7 && pos.x> -18.8 &&
      pos.z< -12.48 && pos.z> -20.21 && pos.y<28.6)) {
    vec3 V=normalize(view),R=reflect(-V,N);
    vec2 uv=abs(N.y)>.66?pos.xz:vec2(abs(N.z)>.66?pos.x:pos.z,pos.y);
    vec2 span=fwidth(uv);
    float detail=1.-smoothstep(.002,.015,max(span.x,span.y));
    float side=clamp((pos.z+20.75)*.145,0.,1.);
    vec3 sky=normalize(vec3(.32,.68,-1.));
    float diffuse=max(dot(N,sky),0.);
    vec3 lamp=landing?vec3(-20.088,27.34,-16.58+sign(pos.z+16.58)*2.72):
                      vec3(-12.95,24.12,-16.595+sign(pos.z+16.595)*1.34);
    vec3 L=lamp-pos;
    float pool=1./(1.+.65*dot(L,L));
    vec3 warm=vec3(1.,.72,.40);
    float glint=pow(max(dot(R,sky),0.),19.)+.39*pow(max(-R.z,0.),5.);
    float gleam=pow(max(dot(R,normalize(L)),0.),25.)*(.11+pool);
    vec3 shine=ambientTint*glint+warm*(.19+1.26*dusk)*gleam;
    float mottling=noise(uv*4.4)-.5;
    if(type==${opal}.) {
      float h=landing?(pos.y-27.196)/.322:(pos.y-23.93)/.382;
      float globe=1.-smoothstep(.02,.54,abs(h-.49));
      float wash=.52+.25*globe+.14*max(dot(N,V),0.)+.05*tex;
      lit=base*wash*(ambientTint*.72+vec3(.28,.255,.22)+dusk*vec3(.94,.71,.4));
      lit+=.26*shine;
    } else {
      // Recessed stone, slightly warmer reflected light under the rail.
      lit*=.84+.23*diffuse+.065*(1.-side);
      lit+=base*warm*(.045+.29*dusk)*(.35+max(dot(N,normalize(L)),0.))*(.19+pool);
      if(solar.z<-.075 && solar.y>0.) {
        vec2 hit=pos.xy+solar.xy*((-20.84-pos.z)/solar.z);
        float bay=hit.x+(hit.x< -17.21?19.:hit.x< -13.685?15.42:11.95);
        float h=hit.y-22.,head=h<5.?4.05:10.14,sill=h<5.?1.21:6.49;
        float blur=.024+.028*max(pos.z+20.84,0.);
        float opening=1.-smoothstep(-blur,blur,max(abs(bay)-.66,max(sill-h,h-head)));
        float bar=min(abs(bay)-.042,abs(mod(head-h+.365,.73)-.365)-.018);
        float sunlit=opening*(.38+.62*smoothstep(-blur,blur,bar));
        if(!upper && h>5.) lit+=base*daylightBeam*sunlit*max(0.,dot(solar,N))*.65;
      }
      if(type==${marble}. || type==${field}.) {
        vec2 stone=vec2(uv.x*.82-uv.y*.41,uv.x*.46+uv.y*.85);
        float seam=abs(noise(stone*vec2(1.7,5.6)+mottling*.46)-.54);
        float vein=1.-smoothstep(.005,.054+span.y,seam);
        float polished=type==${field}.?.32:.82;
        lit*=1.+.04*mottling+.016*tex-polished*(.033+.045*detail)*vein;
        lit+=.077*shine;
        if(type==${field}.) {
          vec2 q=vec2(abs(pos.z+16.595),pos.y-22.);
          float trim=min(abs(q.x-1.19),min(abs(q.y-4.24),abs(length(vec2(q.x,max(q.y-7.06,0.)))-1.17)));
          // The two rectangular side panels have their own lower rails.
          if(q.x>1.42) trim=min(abs(abs(q.x-2.72)-.68),min(abs(q.y-3.967),abs(q.y-8.373)));
          float shadow=exp(-14.*trim);
          if(q.x<1.22 && q.y<8.27) {
            float roundel=length(vec2(q.x*.86,q.y-5.89));
            shadow+=.84*(1.-smoothstep(.79,1.14,roundel));
          }
          lit*=1.-.22*shadow;
        }
      } else if(type==${wool}.) {
        // Small alternating sprigs on a rubbed madder ground. Wrap
        // the repeat over the noses rather than restarting at each step.
        float travel=pos.x+sign(abs(pos.z+16.595)-1.64)*(pos.y-22.);
        vec2 q=vec2((pos.z+16.595)*5.4,travel*4.55);
        q.x+=.5*mod(floor(q.y),2.);
        vec2 bud=abs(fract(q)-.5);
        float leaf=1.-smoothstep(.014,.056,abs(bud.x-.153*sin(10.2*bud.y)));
        leaf+=.63*(1.-smoothstep(.035,.088,length(bud-vec2(.19,0.))));
        float visible=1.-smoothstep(.012,.046,max(span.x,span.y));
        float pile=noise(uv*vec2(158.,229.))-.5;
        if(craftLevel>0){
          float px=max(span.x,span.y);
          float knot=sin(1280.*pos.z)*cos(1450.*travel);
          lit*=1.+.082*knot*(1.-smoothstep(.0007,.003,px));
          if(craftLevel>1 && px<.0016) lit*=1.+.14*(noise(uv*511.)-.5)*(1.-smoothstep(.0004,.0016,px));
        }
        lit*=.95+.17*detail*pile+.12*mottling+.086*visible*leaf*(1.-smoothstep(.18,.32,bud.y));
        lit+=base*.084*ambientTint*pow(1.-abs(dot(N,V)),2.);
      } else if(type==${metal}. || type==${carved}.) {
        bool gilt=base.r>base.b*1.52 && base.g>base.r*.57;
        float gloss=(type==${metal}. || gilt)?.43:.17;
        vec3 reflection=mix(vec3(.78,.85,.91),vec3(1.,.76,.41),float(gilt));
        lit*=.96+.09*mottling+.046*tex;
        lit+=reflection*gloss*(shine+ambientTint*.19*max(0.,R.y));
        if(type==${carved}.) {
          lit*=.89+.20*N.x+.09*N.y;
          lit+=base*warm*.14*dusk;
        }
      } else lit+=.12*shine;
    }
  }
`;
