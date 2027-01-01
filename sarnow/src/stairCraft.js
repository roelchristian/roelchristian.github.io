// Turned work in the local frame of the state stair. Consecutive rings
// share a profile, with no hidden discs at the mouldings.
import {surface,quad,tri,TAU} from './mesh.js';

export const marble=131,wool=132,metal=133,carved=134,opal=135,field=136;
const ivory=0xece0ca, buff=0xb7a78e, honey=0xb59052, bronze=0x775131, dark=0x503927;
export function turning(p,u,v,y,profile,n=10) {
  let prev;
  for(const [h,r,c] of profile) {
    const row=Array.from({length:n},(_,i)=>p(u+r*Math.cos(TAU*i/n),v+r*Math.sin(TAU*i/n),y+h));
    if(prev) for(let i=0;i<n;i++) {
      const j=(i+1)%n;
      if(r) quad(prev[i],prev[j],row[j],row[i],c);
      else tri(prev[i],prev[j],row[i],c);
    }
    prev=row;
  }
}

const spindle=[[0,.081],[.04,.078,buff],[.066,.055,ivory],[.11,.061,0xd8c7ab],
  [.18,.097,ivory],[.24,.095,ivory],[.335,.061,0xe4d4bb],[.47,.039,ivory],
  [.505,.058,0xcab89c],[.534,.057,ivory],[.56,.044,buff],[.62,.076,ivory]];
const rakingSpindle=spindle.map(([h,r,c])=>[h*.55/.62,r,c]);
export function baluster(p,u,v,y,raking=false) {
  turning(p,u,v,y,raking?rakingSpindle:spindle,8);
}

// Pair of cast standards. Flutes taper into the raised collars. A
// pierced gallery shades the base of the milk glass at each corner.
export function standard(p,u,v) {
  surface(metal,3);
  turning(p,u,v,1.09,[[0,.115],[.028,.115,bronze],[.046,.106,honey],[.064,.072,bronze],
    [.096,.086,honey],[.128,.082,bronze],[.156,.052,honey],[.183,.059,dark],
    [.21,.055,honey],[.471,.043,bronze],[.49,.059,honey],[.511,.056,dark],
    [.538,.066,honey],[.576,.048,bronze],[.63,.088,bronze],[.665,.086,honey],
    [.712,.053,bronze],[.752,.105,bronze],[.795,.15,honey],[.812,.154,dark],
    [.832,.158,honey],[.843,.158,bronze],[.846,0,dark]],16);
  for(let i=0;i<12;i++) {
    const a=TAU*i/12;
    const edge=(r,h,w)=>p(u+r*Math.cos(a)-w*Math.sin(a),v+r*Math.sin(a)+w*Math.cos(a),h);
    quad(edge(.056,1.302,-.004),edge(.056,1.302,.004),edge(.044,1.56,.003),edge(.044,1.56,-.003),honey);
    tri(edge(.093,1.721,-.016),edge(.093,1.721,.016),edge(.067,1.684,0),honey);
  }
  surface(opal,3);
  turning(p,u,v,1.93,[[0,.135],[.382,.19,0xf5e8cd]],8);
  surface(metal,3);
  for(let i=0;i<8;i++) {
    const a=TAU*i/8;
    const edge=(r,h,w)=>p(u+r*Math.cos(a)-w*Math.sin(a),v+r*Math.sin(a)+w*Math.cos(a),h);
    for(const [l,r,col] of [[-.009,0,bronze],[0,.009,honey]]) {
      quad(edge(.139,1.93,l),edge(.139,1.93,r),edge(.194,2.312,r),edge(.194,2.312,l),col);
    }
    const face=(t,h)=>{
      const r=(.135+.055*h/.382)*1.018;
      return p(u+r*((1-t)*Math.cos(a)+t*Math.cos(a+TAU/8)),v+r*((1-t)*Math.sin(a)+t*Math.sin(a+TAU/8)),1.93+h);
    };
    for(const h of [.027,.344]) {
      quad(face(0,h),face(1,h),face(1,h+.006),face(0,h+.006),honey);
      const dy=h<.1?1:-1;
      quad(face(.36,h),face(.5,h+.024*dy),face(.64,h),face(.5,h-.009*dy),bronze);
    }
  }
  turning(p,u,v,2.308,[[0,.204],[.016,.213,bronze],[.032,.217,honey],[.044,.205,bronze],
    [.058,.194,dark],[.089,.127,bronze],[.132,.092,bronze],[.148,.09,honey],
    [.157,.044,bronze],[.181,.052,honey],[.229,.03,bronze],[.25,0,honey]],16);
  surface(marble,3);
}

export function sconce(p,block,length,c) {
  const at=(x,y,d)=>p(length-d,c+x,y);
  surface(metal,3);
  // Oval backplate with a raised boss and a scrolled lower bracket.
  const oval=(i,w,h,d)=>at(w*Math.cos(TAU*i/20),5.09+h*Math.sin(TAU*i/20),d);
  for(let i=0;i<20;i++) {
    const outline=(j)=>oval(j,.126,.353,.29),rim=j=>oval(j,.105,.329,.331);
    quad(outline(i),outline(i+1),rim(i+1),rim(i),honey);
    tri(rim(i),rim(i+1),at(0,5.09,.368),bronze);
  }
  block(length-.41,c,5.004,.25,.05,.047,bronze);
  let prev;
  for(const [d,y] of [[.34,4.85],[.405,4.84],[.465,4.88],[.492,4.972],[.53,5.02]]) {
    const row=[at(-.019,y-.02,d),at(.019,y-.02,d),at(.019,y+.02,d),at(-.019,y+.02,d)];
    if(prev) for(let i=0;i<4;i++) quad(prev[i],row[i],row[(i+1)%4],prev[(i+1)%4],i===2?honey:bronze);
    prev=row;
  }
  const bowl=(y,profile)=>turning(p,length-.492,c,y,profile,16);
  bowl(4.94,[[0,.014],[.052,.041,honey],[.103,.038,bronze],[.125,.07,honey],[.164,.075,dark],
    [.209,.12,bronze],[.239,.151,honey],[.259,.151,bronze],[.27,0,dark]]);
  surface(opal,3);
  bowl(5.196,[[0,.131],[.047,.153,0xf6e8ce],[.132,.177,0xfff2da],[.194,.17,0xfff2da],
    [.263,.141,0xf9ecd6],[.322,.088,0xe0cfb7]]);
  surface(metal,3);
  bowl(5.51,[[0,.097],[.023,.101,honey],[.051,.053,bronze],[.075,.027,honey],[.103,.036,bronze],[.14,0,honey]]);
  surface(marble,3);
}

// Acanthus eyes and a shell at the keystone, picked out in the same
// pale stone as the arch. The flutes are hollow, with narrow raised lips.
export function dressing(p,length,axis) {
  const at=(x,y,d)=>p(length-d,axis+x,y);
  surface(marble,3);
  for(const sign of [-1,1]) {
    for(let k=-2;k<=2;k++) {
      const x=sign*1.655+k*.061;
      let prev;
      for(const [dx,d] of [[-.027,.339],[-.023,.348],[-.014,.336],[.013,.333],[.023,.347],[.027,.339]]) {
        const a=at(x+dx,3.78,d),b=at(x+dx,8.428,d);
        if(prev) quad(prev[0],a,b,prev[1],d<.338?buff:ivory);
        prev=[a,b];
      }
    }
    for(let j=-2;j<=2;j++) {
      const x=sign*1.655+j*.082;
      tri(at(x-.039,8.69,.366),at(x+.039,8.69,.366),at(x,8.551,.389),buff);
      tri(at(x-.039,8.69,.37),at(x,8.682,.403),at(x,8.55,.391),ivory);
      tri(at(x+.039,8.69,.37),at(x,8.682,.403),at(x,8.55,.391),0xdac9af);
    }
    const cx=sign*1.052,cy=8.081;
    for(let k=0;k<12;k++) {
      const a=k*TAU/12;
      const leaf=(r,t,d)=>at(cx+r*Math.cos(a+t),cy+r*Math.sin(a+t),d);
      const centre=leaf(.022,0,.34),tip=leaf(.165,0,.305),spine=leaf(.091,0,.35);
      for(const s of [-1,1]) {
        const edge=leaf(.116,s*.241,.297);
        tri(centre,spine,edge,s<0?ivory:buff);
        tri(edge,spine,tip,s<0?0xf5e7ca:0xd3c1a7);
      }
    }
  }
  for(let i=-5;i<=5;i++) {
    const a=i*.123;
    const rib=(r,t,d)=>at(Math.sin(a+t)*r,8.105+Math.cos(a+t)*r,d);
    const l=rib(.327,-.062,.378),r=rib(.327,.062,.378),tip=rib(.356,0,.395);
    const base=rib(.045,0,.417),spine=rib(.268,0,.419);
    tri(base,l,spine,buff);tri(base,spine,r,ivory);
    tri(l,tip,spine,0xdbcbb4);tri(r,tip,spine,ivory);
  }
}

// Matched covered breccia vases with gilt-bronze mounts. Their dies
// interrupt the gallery rail without projecting into either return.
export function landingUrn(p,block,v,y) {
  const wine=0x743c36, vein=0x92584a;
  for(const [h,w,d,c] of [[0,.346,.11,buff],[.11,.31,.055,ivory],
    [.165,.274,.75,ivory],[.915,.301,.05,buff],[.965,.347,.075,ivory],
    [1.04,.274,.036,bronze],[1.076,.252,.068,wine],[1.144,.246,.015,honey]])
    block(0,v,y+h,w,w,d,c);
  for(const s of [-1,1]) {
    block(s*.137,v,y+.231,.016,.196,.62,honey);
    block(s*.144,v,y+.253,.012,.158,.576,wine);
  }
  surface(metal,3);
  turning(p,0,v,y+1.157,[[0,.115],[.031,.119,honey],[.05,.086,bronze],
    [.095,.068,honey],[.125,.082,bronze],[.147,.124,honey]],12);
  surface(marble,3);
  turning(p,0,v,y+1.303,[[0,.122],[.075,.175,vein],[.198,.197,wine],
    [.27,.172,wine],[.323,.105,vein],[.355,.114,wine]],16);
  surface(metal,3);
  turning(p,0,v,y+1.657,[[0,.117],[.023,.137,honey],[.045,.12,bronze],
    [.084,.062,honey],[.088,.031,bronze],[.117,.042,honey],[.167,0,honey]],12);
  // The two handles spring from the lip and turn back into the shoulder.
  for(const sign of [-1,1]) {
    let prev;
    for(const [r,h] of [[.118,.378],[.209,.423],[.257,.409],[.268,.358],[.239,.29],[.174,.224]]) {
      const row=[[-1,0],[0,1],[1,0],[0,-1]].map(([a,b])=>
        p(a*.018,v+sign*(r+b*.018),y+1.303+h+b*.014));
      if(prev) for(let k=0;k<4;k++) {
        const j=(k+1)%4;
        quad(prev[k],prev[j],row[j],row[k],k<2?honey:bronze);
      }
      prev=row;
    }
  }
  surface(marble,3);
}
