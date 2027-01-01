import {courtGrade,courtLawn,courtOval} from './palaceThresholds.js';
import {TAU,quad,tri,surface,tint} from './mesh.js';

// A shallow crown drains out to the flush inner arris of the limestone.
export function buildCourtLawn(){
  const {rx,rz,kerb}=courtLawn,n=192;
  const point=(i,r,h)=>[Math.sin(i*TAU/n)*(rx+r),courtGrade+h,courtOval.z+Math.cos(i*TAU/n)*(rz+r)];
  const middle=[0,courtGrade+.102,courtOval.z];
  surface(38);
  for(let i=0;i<n;i++)
    tri(middle,point(i,-kerb,.067),point(i+1,-kerb,.067),0x829957);
  surface(16);
  for(let i=0;i<n;i++){
    const stone=tint(0xd9ceb5,.975+.025*Math.cos(i*19));
    const strip=(a,b,r,y,s,h,col)=>quad(point(a,r,y),point(a,s,h),point(b,s,h),point(b,r,y),col);
    strip(i,i+.987,-kerb,.067,-.018,.067,stone);
    strip(i+.987,i+1,-kerb,.067,-.018,.067,0x988e77);
    strip(i,i+1,-.018,.067,0,.051,stone);
    strip(i,i+1,0,.051,0,.012,0xb9ab93);
  }
  surface(0);
}
