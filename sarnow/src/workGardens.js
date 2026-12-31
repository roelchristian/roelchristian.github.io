// The forcing yard between the gardener's west beds and the first
// vineries. Gardeners can still bring a barrow through either door.
import {terrain,trees} from './estate.js';
import {box,ring,quad,tri,surface,tint,randomStream} from './mesh.js';
import {register} from './exteriorDetail.js';

const fir=0x946e48,green=0x496056,slate=0x495253,iron=0x524c40;
function obstacle(x,z,length,r) {
  for(let i=0,n=Math.ceil(length/r);i<=n;i++)
    trees.push([x,z+length*(i/n-.5),r,'fixture']);
}

// Hinged sash lights face south. Two are propped open, the last
// has been lifted off entirely to allow a flat of plants to harden.
function frames(x,z,offset) {
  const y=terrain(x,z);
  obstacle(x,z,2.8,.93);
  surface(61);
  for(const s of [-1,1]) {
    box(x+s*.76,y-.075,z,.075,.54-s*.094,3.78,fir);
    box(x,y-.075,z+s*1.87,1.53,.44,.067,0x78523b);
  }
  surface(36);
  box(x,y,z,1.47,.175,3.68,0x553c2f);
  for(let i=0;i<4;i++) {
    const b=z+(i-1.5)*.93,gap=(i+offset)%5;
    surface(90);
    for(let j=0;j<9;j++) {
      const a=x+(j%3-1)*.4,v=b+(Math.floor(j/3)-1)*.235;
      for(const s of [-1,1]) tri([a,y+.162,v],[a+s*.18,y+.289,v-.098],
        [a+s*.137,y+.304,v+.084],j%2?0x688044:0x537739);
    }
    if(gap===4) continue;
    const lift=gap===1?.38:0;
    function p(t,d,h=0){return [x-.79+1.58*t,y+.565+t*(lift-.183)+h,b+d];}
    surface(22);
    quad(p(0,-.45),p(0,.45),p(1,.45),p(1,-.45),0x94afac);
    surface(61);
    for(const d of [-.436,0,.436]) {
      quad(p(0,d-.021,.023),p(1,d-.021,.023),p(1,d+.021,.023),p(0,d+.021,.023),green);
      quad(p(0,d-.021,.023),p(1,d-.021,.023),p(1,d-.021,-.022),p(0,d-.021,-.022),fir);
    }
    for(const side of [0,1]) box(...p(side,0,-.026),.052,.056,.91,green);
    if(lift) box(x+.743,y+.36,b+.407,.042,lift,.046,fir);
    register(p(.5,0),1.25,()=>{
      for(const t of [.25,.5,.75]) box(...p(t,0,.009),.014,.014,.86,0xc0b395);
      for(const d of [-.31,.31]) box(...p(0,d,.012),.114,.018,.045,iron);
    });
  }
}

function tub(x,z,r,water) {
  const y=terrain(x,z),h=1.7*r;
  trees.push([x,z,r+.27,'fixture']);
  surface(61);
  ring(x,y-.056,z,r*.88,h,r,fir);
  ring(x,y+h-.056,z,r*.9,.009,r*.9,water?0x38514e:0x54402e);
  surface(0);
  for(const k of [.15,.79]) ring(x,y+k*h,z,r*(.91+k*.13),.057,r*(.92+k*.13),iron,12,1,false);
}

function pottingBay() {
  const x=-100.1,z=22.15,y=terrain(x,z);
  // The open south side looks into the yard. A walkable strip runs
  // between the bench and the eaves posts, with no door to negotiate.
  obstacle(x-.69,z,4.2,.62);
  obstacle(x-1.16,z,4.96,.34);
  surface(61);
  box(x-1.16,y-.186,z,.11,2.893,4.96,0x745337);
  for(const s of [-1,1]) {
    box(x+1.14,y-.174,z+s*2.39,.12,2.423,.12,fir);
    trees.push([x+1.14,z+s*2.39,.34,'fixture']);
    box(x-.69,y-.19,z+s*2.05,.68,1.01,.115,fir);
  }
  box(x+1.14,y+2.17,z,.128,.14,5.17,0x674d34);
  box(x-.69,y+.81,z,.91,.094,4.49,0x987851);
  box(x-.87,y+1.43,z,.47,.053,4.49,fir);
  const end=(a,b,h)=>[x+a,y+2.51-.175*a+h,z+b];
  for(const h of [0,.095]) quad(end(-1.38,-2.65,h),end(-1.38,2.65,h),
    end(1.48,2.65,h),end(1.48,-2.65,h),h?slate:fir);
  for(const s of [-1,1]) {
    quad(end(-1.38,s*2.65,0),end(-1.38,s*2.65,.095),end(1.48,s*2.65,.095),end(1.48,s*2.65,0),green);
    box(...end(s<0?-1.38:1.48,0,0),.089,.106,5.32,green);
  }
  const rand=randomStream(188235);
  for(let j=0;j<10;j++) {
    const a=x-.77+rand()*.085,b=z+(j-4.5)*.416,k=j%3===0?1:0;
    const h=y+(k?1.483:.904),r=.101+rand()*.057;
    ring(a,h,b,.67*r,1.37*r,r,tint(0xb16245,.81+.31*rand()),8);
    ring(a,h+1.37*r,b,r*.87,.008,r*.87,0x432f29,8);
    register([a,h,b],.5,()=>{
      ring(a,h+1.21*r,b,r*1.04,.16*r,r*1.04,0xc98565,12,1,false);
      if(!k)return;
      for(let n=1;n<=3;n++)ring(a,h+1.37*r+n*.039,b,.78*r,.055,r,0xac674d,10,1,false);
    });
  }
  // Straw mats rolled up beneath the work bench.
  for(let j=0;j<3;j++)box(x-.61,y+.021+j*.113,z, .58,.109,2.38-j*.146,tint(0xb69962,1-j*.09));
  tub(x+1.19,z-3.04,.535,true);
  tub(x+.67,z+3.28,.473,false);
  tub(x-.54,z+3.39,.38,false);
}

export function buildWorkGardens() {
  pottingBay();
  frames(-81.45,36.48,0);
  frames(-90.55,36.48,1);
  surface(0);
}
