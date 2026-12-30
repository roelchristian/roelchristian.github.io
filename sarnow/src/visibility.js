function plane([x,y,z],eye,offset) {
  const k=x*eye[0]+y*eye[1]+z*eye[2]-offset-.015;
  return a=>x*(x>0?a.r:a.l)+y*(y>0?a.t:a.b)+z*(z>0?a.f:a.n)>=k;
}
export function viewTest(eye,forward,right,up,fx,fy) {
  const side=(v,s)=>plane(forward.map((p,i)=>p+s*v[i]),eye,0);
  const front=plane(forward,eye,-.119),l=side(right,fx),r=side(right,-fx),b=side(up,fy),t=side(up,-fy);
  return a=>front(a)&&l(a)&&r(a)&&b(a)&&t(a);
}
export function sunTest(eye,[x,y,z]) {
  const length=Math.hypot(x,z),u=z/length,w=-x/length;
  const pair=(a,b,c,size)=>{
    const p=plane([a,b,c],eye,size),q=plane([-a,-b,-c],eye,size);
    return v=>p(v)&&q(v);
  };
  const a=pair(u,0,w,126),b=pair(y*w,z*u-x*w,-y*u,109),c=pair(x,y,z,220);
  return v=>a(v)&&b(v)&&c(v);
}
