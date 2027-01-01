// Positions here are in the unraised palace frame used by shadePalace.
// The seven garden bays share the ordinary palace window projection.
import {glass,glaze,wallSilk} from './jozefLight.js';

export const libraryFunctions=`
uniform float libraryEmbers;
float westBay(float x,bool maps) {
  if(maps) return x< -62.5?-64.25:-60.75;
  float pitch=27.2/7.;
  return -15.97+pitch*clamp(floor((x+15.97)/pitch+.5),-3.,3.);
}
float libraryPane(vec2 hit,vec2 slope,bool maps,float penumbra) {
  float centre=westBay(hit.x,maps);
  bool high=!maps && hit.y>5.;
  float sill=high?6.49:1.11,head=high?10.14:4.76;
  float dx=abs(hit.x-centre);
  float outer=max(abs(hit.x+.71*slope.x-centre)-.74,hit.y+.71*slope.y-head);
  float rim=max(outer,max(dx-.68,max(sill-hit.y,hit.y-head)));
  float bar=min(dx-.038,abs(dx-.37)-.016);
  float rail=head-.63;
  bar=min(bar,abs(hit.y-rail)-.033);
  if(hit.y<rail) {
    float spacing=(rail-sill)/3.;
    bar=min(bar,min(abs(hit.y-sill-spacing),abs(hit.y-sill-2.*spacing))-.016);
  }
  return (1.-smoothstep(-penumbra,penumbra,rim))*(.29+.71*smoothstep(-penumbra,penumbra,bar));
}
float librarySun(vec3 p,bool maps) {
  if(solar.z<.10 || solar.y<.012) return 0.;
  vec2 slope=solar.xy/solar.z;
  float reach=(maps?1.91:-2.76)-p.z;
  vec2 hit=p.xy+slope*reach;
  float pass=libraryPane(hit,slope,maps,.017+.018*reach);
  // Moving from the gallery side towards an upper light, rays which
  // would first have to pass through the solid deck are occluded.
  if(!maps && hit.y>5. && p.y<5.36) {
    vec2 deck=p.xz+(5.36-p.y)*solar.xz/solar.y;
    if(deck.x< -18.83 || (deck.y< -7.52 && deck.x< -13.49)) pass=0.;
  }
  return pass*smoothstep(.012,.16,solar.y);
}
float readingShade(vec2 q) {
  float shade=insetShade(q-vec2(-.03,1.23),vec2(.342,.20),.048);
  shade=max(shade,insetShade(q-vec2(.143,-1.191),vec2(.281,.19),.022));
  shade=max(shade,insetShade(q-vec2(.28,-.872),vec2(.192,.098),.037));
  shade=max(shade,insetShade(q-vec2(-.34,-1.),vec2(.128,.17),.055));
  shade=max(shade,insetShade(q-vec2(.338,.313),vec2(.179,.127),.048));
  shade=max(shade,insetShade(q-vec2(.48,.66),vec2(.125,.168),.086));
  shade=max(shade,insetShade(q-vec2(.47,1.23),vec2(.073,.094),.014));
  shade=max(shade,insetShade(q-vec2(-.414,.895),vec2(.076,.033),.022));
  return max(shade,insetShade(q-vec2(-.415,.736),vec2(.145,.057),.025));
}
float planShade(vec2 q) {
  float edge=insetShade(q,vec2(.58,.545),.017);
  float roll=min(abs(q.y+.885-.047*(q.x+.019)),min(abs(q.y+.688+.058*(q.x-.025)),abs(q.y-.751-.122*(q.x-.038))));
  return max(.62*edge,(1.-smoothstep(.015,.09,roll))*(1.-smoothstep(.446,.51,abs(q.x))));
}
`;

export const libraryLighting=`
  if(longLibrary || (upper && !attic && pos.x< -59. && pos.x> -66. && pos.z> -11.5 && pos.z<2.)) {
    bool maps=pos.x< -59.;
    vec3 p=vec3(maps?pos.x:pos.x+18.43,pos.y-27.38,pos.z-(maps?0.:1.18));
    vec3 V=normalize(view),ray=reflect(-V,N);
    float side=westBay(p.x,maps);
    vec3 window=vec3(side,maps?2.66:2.935,maps?1.91:-1.27);
    vec3 lightDir=normalize(window-p);
    vec3 lamp=maps?vec3(-65.58,1.585,-7.76):vec3(-16.09,1.315,-6.93);
    vec3 low=lamp-p;
    vec3 other=vec3(-17.83,1.204,-3.84)-p;
    if(!maps && dot(other,other)<dot(low,low)) low=other;
    if(!maps) {
      // Two window tables and the two pendants over the end passages.
      vec3 sideLamp=(pos.x< -27.71?vec3(-31.18,1.29,-2.90):vec3(-22.40,1.29,-1.41))-vec3(pos.x,p.y,pos.z);
      if(pos.x< -37.) {
        vec3 readingLamp=vec3(-44.707,1.22,-2.58)-vec3(pos.x,p.y,pos.z);
        if(dot(readingLamp,readingLamp)<dot(sideLamp,sideLamp)) sideLamp=readingLamp;
      }
      if(dot(sideLamp,sideLamp)<dot(low,low)) low=sideLamp;
    }
    float d2=dot(low,low);
    vec3 lampDir=low*inversesqrt(max(.0001,d2));
    vec3 pendant=(maps?vec3(-62.5,3.07,-5.88):vec3(-15.97,3.404,-6.93))-p;
    if(!maps) {
      vec3 endLamp=(pos.x< -34.4?vec3(-46.66,2.89,-5.75):vec3(-22.14,3.71,-5.75))-vec3(pos.x,p.y,pos.z);
      if(dot(endLamp,endLamp)<dot(pendant,pendant)) pendant=endLamp;
    }
    float pool=(.58+.42*max(0.,dot(N,normalize(pendant))))/(1.+.25*dot(pendant,pendant));
    float nearLamp=(.53+.47*max(0.,dot(N,lampDir)))/(1.+2.94*d2);
    float daylight=1.-dusk, grazing=1.-clamp(dot(V,N),0.,1.);
    float resin=max(0.,dot(ray,lightDir));
    vec3 warm=vec3(1.,.72,.402);
    float daylightPatch=maps?librarySun(p,true):0.;
    // Fade the sky reflection under the gallery, with no hard stripe
    // at the rail. The deck stops the pendants shining through its floor.
    float east=maps?0.:smoothstep(6.9,11.25,-pos.z);
    float shade=east*(1.-smoothstep(5.6,6.1,p.y));
    float screen=1.-.19*east-.15*shade*smoothstep(.4,4.2,p.y);
    float spill=maps?1.:1.-smoothstep(8.05,9.8,-pos.z)*smoothstep(5.55,6.02,p.y);
    pool*=spill;
    nearLamp*=spill;
    lit*=screen*(.887+.14*daylight*dot(N,lightDir));
    lit+=base*daylightBeam*daylightPatch*(.16+.62*max(0.,dot(N,solar)))*screen;
    if(maps) lit+=base*warm*((.085*dayFill+1.365*oil)*nearLamp+(.166*dayFill+1.406*oil)*pool);
    else {
      float cold=1.-smoothstep(-2.,11.,outsideTemp);
      // Blue-grey light stays in the reveals. The table lamps come into
      // their own sooner at winter twilight, well below the gallery.
      float reveal=(1.-smoothstep(.15,3.4,-pos.z))*(1.-smoothstep(4.6,5.6,p.y));
      lit*=vec3(1.)+vec3(-.088,-.022,.094)*cold*reveal*daylight;
      float wick=oil*(1.+.68*cold*daylight);
      vec3 oilTint=mix(warm,vec3(1.,.656,.335),cold);
      lit+=base*oilTint*(wick*(1.56+.48*cold)*nearLamp+.78*oil*pool)*(1.-.42*east);
      // Only the open grate throws light on the parquet and nearby oak.
      // Restrict the reflection to the room side of the chimney breast.
      if(libraryEmbers>0. && pos.x< -42. && pos.z> -7. && p.y<4.6) {
        vec3 fire=vec3(-47.585,.51,-2.58)-vec3(pos.x,p.y,pos.z);
        float r2=dot(fire,fire);
        vec3 dir=fire*inversesqrt(max(.001,r2));
        float washFire=(1.-smoothstep(5.,18.,r2))/(1.+.93*r2);
        float opening=smoothstep(-.24,.28,-fire.x+.41-.46*abs(fire.z));
        float bounce=.27+.73*max(0.,dot(N,dir));
        float sheen=(type==61. || type==69.)?.16*pow(max(0.,dot(ray,dir)),12.):0.;
        lit+=vec3(1.,.466,.157)*libraryEmbers*opening*washFire*
             (.78+.92*dusk)*(base*bounce+vec3(sheen));
      }
    }
    // Soft reflected lamplight keeps the bindings legible in the recess.
    lit+=base*warm*(.062*oil*east);
    resin*=1.-.13*east;
    if(type==61. || type==65. || type==69. || type==107. || type==${glass}. || type==${glaze}.) {
      bool bright=type==69. || type==${glass}. || type==${glaze}.;
      float gloss=bright?.34:type==107.?.116:.073;
      float spec=bright?54.:16.;
      float moon=pow(resin,spec);
      float lampGlint=pow(max(0.,dot(ray,lampDir)),spec*.81);
      lit+=gloss*(moon*ambientTint*screen+warm*spill*lampGlint*(.14*dayFill+3.94*oil)/(1.+d2));
      lit+=gloss*grazing*grazing*(.145*ambientTint+.09*oil*warm);
      if(type==61.) {
        vec2 q=abs(N.y)>.62?p.xz:vec2(abs(N.x)>.62?p.z:p.x,p.y);
        float curl=noise(q*vec2(5.2,1.9));
        float grainLine=noise(vec2(49.*q.x+4.*curl,2.1*q.y));
        lit*=.872+.179*grainLine+.077*curl;
      }
    } else if(type==67.) {
      float spine=abs(pictureUV.x-.5);
      float curl=cos(spine*3.14159);
      float edgeWear=(1.-smoothstep(.014,.055,abs(spine-.43)))*smoothstep(.42,.83,noise(vec2(p.x+p.z,p.y)*86.));
      // A calf binding catches a narrow strip of the nearest window.
      float shoulder=pictureUV.x-.5;
      float sideLight=dot(lightDir,cross(N,vec3(0.,1.,0.)));
      float glint=shoulder-.23*sideLight;
      float pores=noise(vec2(p.x+p.z,p.y)*182.);
      lit*=.94+.108*pores;
      lit+=ambientTint*screen*daylight*.084*exp(-78.*glint*glint)*(.5+.5*pores);
      lit+=vec3(.062,.046,.03)*edgeWear;
      float raised=pow(max(0.,curl),4.);
      lit+=raised*(.045*ambientTint*resin+warm*.11*oil*pool);
      lit*=.74+.26*smoothstep(0.,.13,1.-pictureUV.y);
    } else if(type==109.) {
      vec2 q=vec2(-11.-p.z,p.x)-(maps?vec2(-5.12,-62.5):vec2(-4.07,-15.97));
      vec2 rim=(maps?vec2(.58,1.05):vec2(.61,1.54))-abs(q);
      lit*=.82+.18*smoothstep(0.,.035,min(rim.x,rim.y));
      lit*=1.-.39*(maps?planShade(q):readingShade(q));
      lit+=.05*grazing*ambientTint*base;
    } else if(type==102. || type==105. || type==68. || type==104.) {
      float fold=abs(fract(pictureUV.x*4.+.5)-.5);
      float sep=1.-smoothstep(.002,.011,fold);
      vec2 border=min(pictureUV,1.-pictureUV);
      float age=1.-smoothstep(0.,.042,min(border.x,border.y));
      lit*=1.-.11*age-(type==102.?.075*sep:0.);
      if(type==102.) {
        vec2 q=abs(vec2(-5.88-p.z,p.x+62.5));
        vec2 local=vec2(-5.88-p.z,p.x+62.5);
        float boxDist=length(local-vec2(-.292,-.251));
        lit*=.59+.41*smoothstep(.087,.108,boxDist);
        float leg=abs(q.x-.32*(local.y-.079));
        lit*=1.-.24*(1.-smoothstep(.003,.016,leg))*smoothstep(.06,.09,local.y)*(1.-smoothstep(.36,.393,local.y));
        lit*=.72+.28*smoothstep(.031,.063,length(q-vec2(.497,.466)));
      }
      if(type==68. || type==104. || type==102.) {
        float fibre=noise(pictureUV*vec2(460.,1230.));
        lit*=.95+.09*fibre;
        if(type!=102.) {
          float reveal=min(border.x,border.y);
          lit*=.74+.26*smoothstep(0.,.022,reveal);
          lit+=.067*ambientTint*pow(resin,20.);
        }
      }
    } else if(type==103.) {
      // Printed globe gores under a thin, slightly glossy varnish.
      vec3 gn=normalize(p-vec3(-61.1,.96,-3.45));
      float seam=abs(fract(pictureUV.x*12.+.5)-.5);
      float join=1.-smoothstep(.002,.019,seam);
      float sideRing=abs(dot(gn.xz,vec2(-.586,.81)));
      float shadow=min(abs(gn.y+.075),sideRing);
      lit*=.96-.09*join-.26*(1.-smoothstep(.036,.155,shadow));
      lit+=.046*ambientTint*pow(max(0.,dot(reflect(-V,gn),lightDir)),5.);
      lit+=.122*ambientTint*pow(max(0.,dot(reflect(-V,gn),lightDir)),19.);
    } else if(type==123. && p.z> -3.55) {
      // The silk on the west windows has a subdued, self-coloured diaper.
      vec2 st=p.xy*vec2(10.,6.);
      vec2 diamond=abs(fract(st)-.5);
      float line=abs(diamond.x+diamond.y-.5);
      float fade=1.-smoothstep(.04,.36,length(fwidth(st)));
      lit*=1.-fade*.14*(1.-smoothstep(.012,.052,line));
      lit+=base*ambientTint*.16*grazing*grazing;
    } else if(type==101. || type==${wallSilk}.) {
      vec2 q=type==101.?p.xz:vec2(abs(N.x)>.6?p.z:p.x,p.y);
      float thread=noise(q*vec2(164.,258.));
      lit*=.962+.076*thread;
    }
    // Roll off the brightest whites on the open catalogue and surveys.
    vec3 excess=max(lit-.75,vec3(0.));
    lit=min(lit,vec3(.75))+excess/(1.+3.94*excess);
  }
`;
