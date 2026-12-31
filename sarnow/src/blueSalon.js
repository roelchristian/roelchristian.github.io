// Plate XXXI, 4. Local x across each piece, z outwards, y above parquet.
import {quad,tri,surface,tint,TAU,randomStream} from './mesh.js';
import {turning} from './stairCraft.js';
import {glaze} from './jozefLight.js';
const brass=0xab8349,light=0xd2b275,bronze=0x745031,cream=0xefe6cf;
const use=id=>surface(id,3),{sin,cos}=Math;

// A closed tube along a curve in a vertical plane. The cross section
// follows the slope at each station, including the scroll below a burner.
function curve(p,x,z,h,a,path,r,c,n=6) {
  let last;
  for(let i=0;i<path.length;i++){
    const [s,y]=path[i],b=path[Math.min(path.length-1,i+1)],f=path[Math.max(0,i-1)];
    const t=Math.atan2(b[1]-f[1],b[0]-f[0]);
    const row=Array.from({length:n},(_,j)=>{
      const v=j*TAU/n,u=s-r*sin(t)*cos(v),w=r*sin(v);
      return p(x+u*cos(a)-w*sin(a),z+u*sin(a)+w*cos(a),h+y+r*cos(t)*cos(v));
    });
    if(last) for(let j=0;j<n;j++) {
      const k=(j+1)%n;
      quad(last[j],last[k],row[k],row[j],c);
    }
    last=row;
  }
}

export function lustre({p}) {
  use(0);
  turning(p,0,0,4.814,[[0,.146],[.026,.226,cream],[.041,.29,0xc2ad8d],
    [.051,.31,cream],[.069,.391,cream],[.087,.41,0xbda388],[.111,.56,cream],[.127,.57,cream]],32);
  use(69);
  turning(p,0,0,2.729,[[0,.013],[.041,.056,brass],[.08,.043,bronze],[.102,.089,light],
    [.12,.086,bronze],[.167,.155,brass],[.203,.178,light],[.222,.178,bronze],
    [.232,.185,light],[.25,.178,brass],[.31,.143,brass],[.345,.074,bronze],
    [.36,.089,light],[.384,.073,brass],[.435,.034,bronze],[.49,.059,brass],
    [.523,.022,light],[1.915,.022,brass],[1.936,.06,bronze],[1.96,.056,light],
    [2.08,.148,brass],[2.10,.155,bronze]],20);
  for(let j=0;j<6;j++) {
    const a=j*TAU/6,x=.548*cos(a),z=.548*sin(a);
    curve(p,0,0,2.954,a,[[.14,0],[.218,-.014],[.323,-.063],[.40,-.079],
      [.46,-.074],[.514,-.046],[.54,-.005],[.548,.074]],.019,brass);
    curve(p,0,0,2.954,a,[[.306,-.049],[.35,.018],[.397,.046],[.437,.037],
      [.449,.011],[.429,-.004],[.411,.005]],.01,bronze,5);
    turning(p,x,z,2.975,[[0,.029],[.042,.051,bronze],[.064,.04,light],[.081,.095,brass],
      [.096,.105,light],[.11,.073,bronze],[.143,.059,brass],[.157,.081,light]],12);
    use(100);
    turning(p,x,z,3.13,[[0,.079],[.048,.101,cream],[.136,.104,0xffefd5],
      [.18,.093,0xffeed1],[.206,.073,cream],[.22,.069,0xeed7ae],[.22,.058,cream],
      [.202,.055,0xd8b88d]],16);
    use(69);
    turning(p,x,z,3.128,[[0,.081],[.01,.085,brass],[.016,.084,light]],14);
  }
}

export function teaService({p}) {
  const y=.756;
  use(glaze);
  // Two cups, one with its handle turned back towards the settee.
  for(const [x,z,a] of [[.246,-.18,.46],[-.058,-.316,2.94]]) {
    turning(p,x,z,y,[[0,.043],[.006,.061,cream],[.019,.086,cream],[.022,.086,brass],
      [.022,.079,cream],[.011,.056,cream],[.011,0,cream]],18);
    turning(p,x,z,y+.011,[[0,.023],[.006,.027,cream],[.011,.026,brass],[.023,.037,cream],
      [.048,.044,cream],[.054,.045,0x41627c],[.068,.046,cream],[.07,.046,brass],
      [.07,.042,cream],[.054,.041,cream],[.054,0,0x653819]],18);
    curve(p,x,z,y,a,[[.042,.066],[.058,.071],[.068,.062],[.063,.049],[.036,.034]],.004,cream);
  }
  // A low fluted porcelain bowl leaves the view across the table clear.
  turning(p,-.092,.119,y,[[0,.066],[.013,.077,brass],[.024,.055,cream],
    [.048,.069,0x365975],[.084,.119,cream],[.112,.139,0x426883],
    [.121,.142,light],[.125,.13,cream],[.112,0,0x415039]],24);
  use(0);
  const rnd=randomStream(326);
  for(let j=0;j<17;j++) {
    const a=j*2.4,r=.18*rnd()+.031,x=-.092+r*cos(a),z=.119+r*sin(a);
    const v=p(x,z,y+.108+.075*rnd()),b=p(-.092,.119,y+.12);
    for(const k of [-1,1]) tri(b,p((x-.092)/2+k*.034*sin(a),(z+.119)/2-k*.034*cos(a),y+.184),v,k<0?0x465537:0x617149);
  }
  for(let j=0;j<9;j++){
    const a=j*2.4,r=.042*Math.sqrt(j),x=-.092+r*cos(a),z=.119+r*sin(a);
    const h=y+.239-r*.53+.023*rnd(),c=[0xb76360,0xe4b6a0,0xe9d7b6,0x8f494b][j%4];
    for(let i=0;i<13;i++){
      const t=i*2.4+a,f=.052-.0028*i;
      const petal=k=>p(x+f*cos(t+k),z+f*sin(t+k),h+.009*cos(k*3)-f*.52);
      const v=p(x,z,h-.049);
      tri(v,petal(-.87),petal(0),tint(c,.83+.02*i));
      tri(v,petal(0),petal(.87),tint(c,.97+.014*i));
      tri(p(x,z,h-.018),petal(-.87),petal(.87),tint(c,.82+.23*rnd()));
    }
  }
}

// Two companion views in different light, one across the water, the
// other towards a hillside chapel. Paint in shallow planes inside the slip.
export function parkView({p,B},w,evening) {
  const h=.615*w,mid=2.48,rnd=randomStream(evening?192:814);
  use(61);
  for(const [z,d,c] of [[.023,.27,0x503623],[.044,.24,bronze],[.061,.208,light],
    [.075,.184,0x7b5736],[.089,.097,brass],[.1,.062,0x422e1d],[.112,.034,light]])
    B(0,z,mid-(h+d)/2,w+d,.024,h+d,c);
  use(0);
  const v=(x,y,t)=>p(w*x,.126+t*.0015,mid+h*y);
  const sky=evening?0x9d8180:0x82989e,haze=evening?0xf5cd92:0xe0d5b8;
  tri(v(-.5,-.5,0),v(.5,-.5,0),v(.5,.5,0),haze,haze,sky);
  tri(v(-.5,-.5,0),v(.5,.5,0),v(-.5,.5,0),haze,sky,sky);
  const stroke=(x,y,a,b,t,c)=>quad(v(x-a,y,t),v(x-.3*a,y+b,t),v(x+a,y,t),v(x+.37*a,y-b,t),c);
  for(let i=0;i<55;i++) {
    const x=rnd()*.82-.41;
    stroke(x,.26+.072*sin(15*x)+.08*rnd(),.019+rnd()*.069,.002+.014*rnd(),1+i*.012,tint(haze,.85+rnd()*.13));
  }
  for(const [k,col] of [0x817f74,0x676c5b,0x4b543c,evening?0xa78252:0x738382,0x5d6038,0x333d27].entries()) {
    const y=x=>.057-k*.081+.072*sin(8*x+k*3)+.014*cos(x*22)+rnd()*.016;
    let prev=y(-.5);
    for(let j=0;j<54;j++) {
      const x=j/54-.5,u=(j+1)/54-.5,next=y(u),t=k+2;
      quad(v(x,-.5,t),v(u,-.5,t),v(u,next,t),v(x,prev,t),tint(col,.975+.05*rnd()));
      prev=next;
    }
  }
  if(evening) {
    quad(v(.105,-.097,8),v(.22,-.097,8),v(.22,-.025,8),v(.105,-.025,8),0xc5a573);
    tri(v(.09,-.024,8),v(.235,-.024,8),v(.135,.031,8),0x704535);
    quad(v(.11,-.087,9),v(.143,-.087,9),v(.143,.054,9),v(.11,.054,9),0xe0c48e);
    tri(v(.102,.054,9),v(.15,.054,9),v(.125,.158,9),0x4e463c);
  } else for(let i=0;i<64;i++) {
    const x=(rnd()-.5)*.32;
    stroke(x,-.26+.06*rnd(),.027*rnd()+.003,.003,8+i*.01,tint(haze,.61+.39*rnd()));
  }
  for(const side of [-1,1]) for(let j=0;j<4;j++) {
    const x=side*(.41-j*.049),top=.28-j*.085-.13*rnd(),u=x+.03*rnd();
    tri(v(x-.016,-.438,10),v(x+.017,-.438,10),v(u,top,10),0x373226);
    for(let i=0;i<40;i++) {
      const a=rnd()*TAU,r=Math.sqrt(rnd()),z=sin(a)*r;
      stroke(u+.049*cos(a)*r,top+z*.131,.012+rnd()*.018,.011+.03*rnd(),11+i*.026+j*1.1,
        tint(evening?0x493e25:0x39422a,.76+.42*rnd()+.24*z));
    }
  }
}

// The visible flanks of the Kachelofen. Return the ribs along the face
// towards the player. The lower course remains clear of the fire door.
export function faience(p,max) {
  use(glaze);
  for(const face of [0,1]) {
    const at=(x,h,z)=>face?p(-.942*.395-z,x,h):p(x,.883*.395+z,h);
    const pitch=(face?.883:.942)*.79/3;
    for(let j=0;j<5;j++) for(const i of [-1,0,1]){
      const u=i*pitch,y=1.304+.316*(j+.5);
      const tile=(k,r,z)=>at(u+cos(k*TAU/8)*r,y+sin(k*TAU/8)*r*1.22,z);
      for(let k=0;k<8;k++){
        quad(tile(k,.105,.001),tile(k+1,.105,.001),tile(k+1,.093,.011),
          tile(k,.093,.011),k<4?0xa7b9a9:0xdce1c4);
        quad(tile(k,.093,.011),tile(k+1,.093,.011),tile(k+1,.079,.002),
          tile(k,.079,.002),k<4?0xceddc8:0x96ad9e);
        if(max) tri(tile(k,k%2?.035:.066,.002),tile(k+1,k%2?.066:.035,.002),
          at(u,y,.018),k%2?0xb6c8b6:0xd8e0cd);
      }
    }
  }
}
