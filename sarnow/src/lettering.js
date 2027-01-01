import {quad} from './mesh.js';

// Roman inscriptional hand, in hundredths of the cap height. Use the same
// outlines for gilt, paint and stone, even in the software renderer. Build
// the pen strokes just once per character, never while the camera moves.
const cache=new Map();
function cut(ch,small) {
  const key=small?'small'+ch:ch;
  if(cache.has(key)) return cache.get(key);
  const faces=[];
  const rect=(x,y,u,v)=>faces.push([[x,y],[u,y],[u,v],[x,v]]);
  const rule=(x,y,u,v,w=7)=>{
    const r=w*.5/Math.hypot(u-x,v-y),a=(v-y)*r,b=(x-u)*r;
    faces.push([[x+a,y+b],[x-a,y-b],[u-a,v-b],[u+a,v+b]]);
  };
  const foot=(x,y=0,r=17)=>{
    const dy=y?-1:1;
    rect(x-r,y,x+r,y+5*dy);
    if(!small) faces.push([[x-r+3,y+5*dy],[x+r-3,y+5*dy],[x+5,y+10*dy],[x-5,y+10*dy]]);
  };
  function stem(x,w=14) {
    rect(x-w/2,0,x+w/2,100);
    foot(x,0,w/2+10);foot(x,100,w/2+10);
  }
  // The inner curve has a different eccentricity. This leaves a strong
  // vertical stroke and a hairline across the crown and foot of a bowl.
  function bowl(x,y,w,h,from=0,to=360) {
    const count=Math.ceil((small?8:32)*(to-from)/360);
    const arc=(i,d)=> {
      const t=(from+(to-from)*i/count)*Math.PI/180;
      return [x+(w-d*14)*Math.cos(t),y+(h-d*7)*Math.sin(t)];
    };
    for(let i=0;i<count;i++) faces.push([arc(i,0),arc(i+1,0),arc(i+1,1),arc(i,1)]);
  }
  // Cubic strokes have independent starting and finishing pen widths.
  function curve(x,y,a,b,c,d,u,v,w,W) {
    const n=small?4:14;
    let l,r;
    for(let i=0;i<=n;i++) {
      const t=i/n,s=1-t;
      const X=x*s**3+3*a*t*s*s+3*c*s*t*t+u*t**3;
      const Y=y*s**3+3*b*t*s*s+3*d*s*t*t+v*t**3;
      const dx=(a-x)*s*s+2*(c-a)*s*t+(u-c)*t*t;
      const dy=(b-y)*s*s+2*(d-b)*s*t+(v-d)*t*t;
      const k=(w*s+W*t)*.5/Math.hypot(dx,dy);
      const L=[X-dy*k,Y+dx*k],R=[X+dy*k,Y-dx*k];
      if(i) faces.push([l,r,R,L]);
      l=L;r=R;
    }
  }
  function bar(y,end) {
    const sign=y>50?-1:1;
    rect(16,y,end,y+sign*7);
    faces.push([[end-12,y+sign*6],[end,y+sign*6],[end+1,y+sign*21],[end-4,y+sign*21]]);
  }
  function form() {
    switch(ch) {
      case '·':rect(6,43,20,57);return 26;
      case '&':
        curve(88,1,47,32,4,98,39,98,14,8);
        curve(39,98,79,98,52,66,26,53,8,8);
        curve(26,53,-17,30,23,-42,80,47,14,7);rect(65,45,94,51);return 96;
      case 'Ä':rect(26,108,39,121);rect(61,108,74,121); // fall through
      case 'Ą':case 'A':
        if(ch==='Ą')curve(88,3,53,-23,85,-35,98,-19,9,5);
        faces.push([[9,4],[17,4],[53,100],[46,100]],[[46,100],[54,100],[94,4],[78,4]]);
        rule(27,35,71,35);
        foot(14,0,14);foot(85,0,17);return 102;
      case 'B':
        stem(17);barJoint(0,100,41);rect(16,48,44,55);
        bowl(41,74,34,26,-90,90);bowl(41,26,40,26,-90,90);return 84;
      case 'H':
        stem(17);stem(83);rect(16,47,84,54);return 100;
      case 'C':case 'G':
        bowl(48,50,46,51,40,320);rect(78,73,84,98);rect(78,4,84,26);
        if(ch==='G') {rect(76,12,89,47);rect(64,43,98,50);return 98;}
        return 85;
      case 'D':
        stem(17);barJoint(0,100,44);bowl(44,50,48,50,-90,90);return 92;
      case 'E':case 'Ę':case 'F':case 'L':case 'Ł':
        stem(17);
        if(ch!=='F') bar(0,74);
        if(ch==='Ł') rule(0,33,43,62);
        if(ch==='L'||ch==='Ł') return 75;
        bar(100,72);rect(16,48,58,55);rect(53,38,59,65);
        if(ch==='Ę') curve(68,2,46,-11,55,-28,74,-17,9,6);
        return 75;
      case 'I':stem(17);return 34;
      case 'K':
        stem(17);rule(20,39,79,98,8);rule(37,58,79,3,15);
        foot(77,100,15);foot(79);return 96;
      case 'M':
        stem(14,8);stem(98);
        faces.push([[13,97],[28,97],[61,7],[54,7]],[[54,7],[61,7],[99,97],[91,97]]);return 115;
      case 'Ń':rule(31,110,50,130,9); // fall through
      case 'N':
        stem(14,8);stem(87,8);rule(16,97,85,4,13);return 101;
      case 'Ó':case 'O':case 'Q':
        if(ch==='Ó') rule(40,110,59,130,9);
        bowl(49,50,47,51);
        if(ch==='Q') curve(42,16,64,18,76,-19,101,-11,11,5);
        return 98;
      case 'P':case 'R':
        stem(17);barJoint(44,100,43);bowl(43,72,36,28,-90,90);
        if(ch==='R') {curve(37,47,62,47,60,1,92,3,12,7);return 92;}
        return 79;
      case 'S':case 'Ś':
        curve(64,77,60,100,17,108,11,78,7,13);
        curve(11,78,7,54,62,56,63,27,13,15);
        curve(63,27,64,-4,12,-4,6,24,15,7);
        rect(60,75,67,98);rect(3,2,9,26);
        if(ch==='Ś') rule(29,110,48,130,9);
        return 72;
      case 'T':
        stem(44);rect(1,93,87,100);rect(1,79,8,97);rect(80,79,87,97);return 88;
      case 'U':
        rect(10,34,24,100);rect(81,34,89,100);foot(17,100);foot(85,100,14);
        curve(17,35,17,-8,85,-7,85,35,14,8);return 99;
      case 'V':case 'W':
        for(const x of ch==='V'?[0]:[0,56]) {
          const w=ch==='V'?34:29;
          faces.push([[x+9,96],[x+24,96],[x+w+21,0],[x+w+14,0]],
            [[x+w+14,0],[x+w+21,0],[x+2*w+20,96],[x+2*w+12,96]]);
          foot(x+17,100);foot(x+2*w+16,100,14);
        }
        return ch==='W'?144:98;
      case 'X':case 'Y':
        rule(16,97,46,48,14);rule(77,97,45,47,8);foot(17,100);foot(77,100,14);
        if(ch==='Y') {rect(39,0,53,51);foot(46);}
        else {rule(45,50,77,3,14);rule(46,50,14,3,8);foot(77);foot(14,0,14);}
        return 94;
      case 'J':rect(25,93,67,100);rect(39,28,53,95);curve(46,28,46,-5,10,-4,8,21,14,9);return 66;
      case 'Ż':case 'Ź':if(ch==='Ż')rect(34,111,47,124);else rule(29,110,48,130,9); // fall through
      case 'Z':
        rect(5,93,77,100);rect(5,79,11,100);
        faces.push([[5,5],[21,5],[77,95],[61,95]]);
        bar(0,78);rect(5,0,25,7);return 79;
      case '–':rect(0,43,62,51);return 62;
      case '0':bowl(34,50,33,51);return 68;
      case '1':faces.push([[8,85],[11,79],[41,92],[33,100]]);rect(29,0,43,100);foot(36,0,24);return 68;
      case '2':
        curve(7,76,23,111,61,100,57,72,9,14);
        curve(57,72,54,51,23,26,6,5,14,7);rect(3,0,65,12);return 68;
      case '3':
        curve(7,83,48,124,90,69,29,52,8,14);
        curve(29,52,88,50,55,-25,5,15,14,8);return 68;
      case '4':rect(39,0,52,100);rule(3,31,44,98,8);rect(0,26,66,35);foot(45);return 68;
      case '5':
        rect(11,88,64,100);rule(15,97,11,57,8);
        curve(9,54,32,69,60,60,59,31,8,14);
        curve(59,31,58,4,24,-7,4,13,14,8);return 68;
      case '6':
        curve(57,98,24,92,6,65,8,33,7,13);bowl(34,31,33,32);return 68;
      case '7':rect(2,88,66,100);rule(61,92,21,1,13);return 68;
      case '8':bowl(34,74,30,27);bowl(34,28,33,29);return 68;
      case '9':
        curve(12,3,45,7,62,35,60,67,7,13);bowl(34,69,33,32);return 68;
      case '.':rect(2,0,15,13);return 17;
      case ' ':return 36;
      default:throw new Error('Missing inscriptional capital '+ch);
    }
  }
  function barJoint(base,top,x) {
    rect(16,base,x,base+7);rect(16,top-7,x,top);
  }
  const shape={width:form(),faces};
  cache.set(key,shape);
  return shape;
}

// Centre by actual letter width, allowing the I and the space to narrow
// while the longer inscriptions stay within their allotted stone panel.
export function inscription(text,point,col,width=9*text.length-3,small=false) {
  const run=[...text].map(c=>cut(c,small));
  // Diagonals and overhanging arms leave excess white between them.
  const gap=run.map((g,i)=>i===run.length-1?0:small?22:
    /^(AV|VA|AT|TA|PA|WA|AW)$/.test(text.slice(i,i+2))?-5:12);
  const span=run.reduce((a,b,i)=>a+b.width+gap[i],0);
  const scale=Math.min(.092,width/span);
  let x=-span*scale/2;
  for(const [i,g] of run.entries()) {
    const pt=([u,v])=>point(x+u*scale,v*.09);
    for(const face of g.faces) quad(pt(face[0]),pt(face[1]),pt(face[2]),pt(face[3]),col);
    x+=(g.width+gap[i])*scale;
  }
}
