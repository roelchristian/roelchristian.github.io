// The Calydonian hunt. Local u runs towards the opening, d towards the
// village. Turn the two plinths' figures in a little, then turn the heads
// further and incline them to meet the approaching carriage.
import {quad,tri,surface,TAU} from './mesh.js';

const stone=0xf1e4ca, linen=0xe9d9bc, fold=0xd8c7aa, cut=0xb5a48c;
const bronze=0x645946;
const {sin,cos}=Math;
export function huntFigure(x,y,z,side) {
  const archer=side<0;
  const at=(u,h,d)=>[x+.222*u-.975*d,y+h,z-side*(.975*u+.222*d)];
  surface(16);
  // Sections of the carving, in metres [height, u, d, width and depth radii].
  // The last two optional entries give the angle of a hem and the amount
  // of undercut in each pleat. Keep both profiles solid in the low pass.
  function carve(rows,col,n=8,p=at) {
    let prev;
    for(const [h,u,d,w,b,rake=0,flute=0] of rows) {
      const row=[];
      for(let i=0;i<n;i++) {
        const a=-side*TAU*i/n, k=1+flute*(i%2?-1:1);
        row.push(p(u+sin(a)*w*k,h+rake*sin(a),d+cos(a)*b*k));
      }
      for(let i=0;i<n;i++) {
        const j=(i+1)%n;
        if(prev) quad(prev[i],prev[j],row[j],row[i],col);
        else if(i>0 && j) tri(row[0],row[j],row[i],col);
      }
      prev=row;
    }
    for(let i=1;i<n-1;i++) tri(prev[0],prev[i],prev[i+1],col);
  }

  // The straight leg carries the weight. The other knee advances and
  // turns out, with the toe beyond the low folds of the chlamys.
  for(const s of [-1,1]) {
    const step=s===1, foot=step?.245:-.142, d=step?.133:-.097;
    const knee=step?.229:-.12, f=step?.199:-.055;
    const ankle=(u,h,v)=>at(foot+s*u+s*v*.37,h,d+v);
    carve([[0,0,.102,.09,.186],[.043,0,.102,.09,.187],
      [.092,0,.071,.082,.145],[.149,0,.008,.06,.077]],linen,8,ankle);
    carve([[.09,foot,d,.063,.082],[.205,foot,d,.051,.059],
      [.464,knee,f-.06,.094,.107],[.57,knee,f-.031,.087,.092],
      [.667,knee,f+.009,.087,.104],[.78,knee-.016,f-.006,.113,.119],
      [1.154,s*.126,.006,.14,.165]],stone);
    carve([[.147,foot,d,.064,.077],[.188,foot,d,.061,.072]],fold);
  }
  // A short pleated chiton. A second, heavier cloak falls from the clasp
  // down the outside of the figure and braces it against the stone base.
  carve([[.004,-.298,-.17,.177,.157,0,.11],[.27,-.35,-.158,.16,.149,.06,.14],
    [.674,-.4,-.125,.185,.161,.054,.16],[1.14,-.324,-.102,.173,.214,-.093,.12],
    [1.56,-.16,-.112,.269,.158,.057,.1],[1.972,-.211,-.056,.133,.144,.011,.094],
    [2.045,-.166,-.025,.091,.114]],fold,14);
  const width=archer?.275:.323;
  carve([[archer?.853:.96,.011,.077,.346,.27,.093,.105],
    [1.083,.004,.047,.318,.237,.071,.092],[1.29,-.04,.004,.27,.197,.04,.082],
    [1.477,-.055,.002,.206,.164,.018,.042],[1.535,-.057,.004,.243,.184,.029,.062],
    [1.798,-.006,.023,width*.91,.195,-.026,.046],[1.919,.006,.005,width,.159,-.034,.04],
    [2.014,-.009,.004,.177,.115,-.015],[2.035,-.006,.01,.108,.106]],linen,16);
  carve([[1.432,-.055,.002,.227,.18,.016],[1.49,-.055,.002,.225,.18,.016]],fold,12);
  carve([[1.976,0,0,.125,.115],[2.086,.013,.028,.089,.091],
    [2.197,.029,.051,.103,.092]],stone);
  // The thrown-back arm has its hand on the girdle. The other forearm
  // projects far enough for the weapon to clear the advancing foot.
  carve([[1.323,-.245,.133,.068,.061],[1.425,-.29,.132,.084,.066],
    [1.502,-.363,.089,.069,.072],[1.617,-.477,.013,.092,.092],
    [1.703,-.437,-.013,.09,.109],[1.85,-width-.039,0,.112,.109],
    [1.965,-width+.026,0,.109,.087],[2.012,-width+.055,0,.047,.056]],stone);
  const hand=archer?1.51:1.74;
  carve([[1.49,.447,.114,.042,.048],[1.536,.447,.119,.081,.09],[1.589,.443,.119,.093,.106],
    [1.78,.343,.061,.108,.109],[1.9,width-.028,.015,.107,.094],
    [1.957,width-.049,.02,.067,.06]],stone);
  const forearm=(u,h,d)=>at(.427+h,1.575-u+(hand-1.575)*h/.33,d+.113+.52*h);
  carve([[0,0,0,.071,.085],[.093,0,0,.085,.092],[.267,0,0,.055,.063],
    [.325,0,0,.084,.083],[.382,0,0,.074,.07],[.408,0,0,.036,.04]],stone,8,forearm);
  // Curled thumb on the near side of the grip.
  carve([[hand-.011,.741,.359,.032,.022],[hand+.042,.753,.36,.038,.028],
    [hand+.074,.789,.33,.02,.022]],stone,6);

  const face=(u,h,d)=>{
    const v=.969*d+.247*h;
    return at(.037+.898*u+.44*v,2.276+.969*h-.247*d,.063+.898*v-.44*u);
  };
  carve([[-.158,0,.065,.045,.054],[-.106,0,.031,.095,.105],
    [-.035,0,.013,.119,.137],[.044,0,0,.132,.145],[.12,0,-.014,.107,.116],
    [.171,0,-.017,.058,.075]],stone,12,face);
  carve([[-.063,0,.143,.026,.017],[-.047,0,.158,.023,.023],
    [.032,0,.134,.013,.02]],linen,6,face);
  for(const s of [-1,1]) {
    tri(face(s*.016,.014,.147),face(s*.093,.017,.108),face(s*.048,-.012,.149),cut);
    tri(face(0,-.083,.149),face(s*.038,-.094,.134),face(0,-.096,.143),cut);
  }
  // The hairline clears the brow. The tied knot and short curls give
  // the two heads different outlines from the steps of the lodges.
  carve([[-.111,0,-.076,.096,.083],[.018,0,-.043,.155,.139,0,.05],
    [.095,0,-.011,.152,.172,0,.065],[.177,0,-.015,.105,.115],
    [.202,0,-.01,.036,.032]],fold,14,face);
  if(archer) carve([[.01,0,-.178,.069,.086],[.103,0,-.202,.102,.107],
    [.169,0,-.207,.074,.079],[.191,0,-.193,.036,.033]],linen,8,face);
  else for(const s of [-1,1]) carve([[-.082,.122*s,-.048,.025,.061],
    [.018,.128*s,-.025,.051,.107],[.112,.121*s,.008,.038,.083]],linen,7,face);

  // Dark bronze attributes are a single static mesh with the figures.
  if(archer) {
    const bow=[];
    for(let i=-6;i<=6;i++) {
      const t=i/6,r=.026-.014*t*t;
      bow.push([hand+.79*t,.767-.241*t*t+.035*t,.294,r,r]);
    }
    carve(bow,bronze,5);
    carve([[hand-.79,.491,.294,.006,.006],[hand+.79,.561,.294,.006,.006]],bronze,4);
    // Quiver behind the outside shoulder.
    carve([[1.372,.15,-.184,.07,.083],[2.099,-.37,-.197,.091,.106],
      [2.158,-.414,-.201,.115,.121]],fold,8);
    for(let i=-1;i<=1;i++) carve([[2.137,-.401+i*.049,-.201,.012,.012],
      [2.311-i*.034,-.521+i*.078,-.203,.021,.02]],bronze,4);
  } else {
    const shaft=h=>.661+.064*h;
    carve([[0,shaft(0),.294,.024,.024],[2.153,shaft(2.153),.294,.022,.022],
      [2.181,shaft(2.181),.294,.045,.045],[2.223,shaft(2.223),.294,.032,.032]],bronze,8);
    carve([[2.216,shaft(2.216),.294,.028,.018],[2.282,shaft(2.282),.294,.076,.029],
      [2.483,shaft(2.483),.294,.005,.004]],bronze,4);
  }
}
