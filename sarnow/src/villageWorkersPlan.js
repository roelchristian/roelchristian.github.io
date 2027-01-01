// The miller's household and hands across the water belong to the works.
// This older group on the village bank shares its access with the wheelwright.
import {villageRoads} from './villagePlan.js';
export const workerHomes=[],workerLots=[],workerRoads=[],workerRanges=[],workerFittings=[];
function lane(width,...points){ workerRoads.push([points,width]);return points; }
function fit(kind,x,z,w,d,a=0){
  const lot=[x,z,w,d,a];
  workerFittings.push({kind,lot});workerLots.push(lot);
}
function home(gate,x,z,w,d,angle,use){
  const a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a),lot=[x,z,w,d,a];
  workerHomes.push({lot,use});workerLots.push(lot);
  if(use)workerLots.push([x+3*c-(d/2+.63)*s,z+3*s+(d/2+.63)*c,2.3,1.15,a]);
  lane(use?2.2:1.36,gate,[x-s*(d/2+.72),z+c*(d/2+.72)]);
}
export const millersHalt=[-571,139];
export const millersLane=lane(4.2,villageRoads[14][0][3],[-609,160],[-598,146],[-586,141],
  millersHalt,[-555,140],[-542,145]);
home(millersLane[2],-601,130,10.3,6.1,-7);
home(millersLane[3],-586,126,11.2,6.8,1);
home(millersHalt,-570,122,14.3,7.4,4,'grain');
home(millersLane[5],-554,128,9.4,6.8,-3);
home(millersLane[6],-541,130,9.6,6.1,8);
home(millersLane[2],-588,163,10.1,6.2,173);
home(millersHalt,-572,158,10.6,6.2,178);
home(millersLane[5],-557,160,11.1,5.9,186);
home(millersLane[6],-543,159,11.8,6.5,182);
lane(2.55,millersLane[2],[-609,138],[-612,115],[-603,104],[-584,104]);
home([-612,115],-622,113,9.7,5.8,-86);
home([-603,104],-604,93,11.2,6.2,3);
home([-584,104],-582,91,10.1,6.4,4);
fit('scale',-577,133,3.8,2.4);
fit('well',-562,145,1.7,1.7);
fit('rack',-547,106,12.6,3.9,-.16);
fit('sty',-595,112,6.4,3.7,.03);
fit('sty',-547,175,6.4,3.7,-.09);

// Four further czworaki flank the cart lane to the common. Keep the
// existing poultry pen, midden and two rows of orchard trees at the backs.
for(const z of [-480,-522,-555,-590]){
  const lot=[-330,z,25,8,Math.PI/2];
  workerRanges.push({lot,kind:"quarters",orchard:true});workerLots.push(lot);
  const gate=[z>=-558?-344:-344+(-558-z)*3/46,z];
  lane(2.12,gate,[-337,z]);
  lane(1.36,[-337,z-11],[-337,z],[-337,z+11]);
  for(const offset of [-10.5,-2,2,10.5])lane(1.12,[-337,z+offset],[-334.45,z+offset]);
}
fit('well',-338,-538,1.7,1.7);
fit('rack',-324,-502,9.5,3.5,Math.PI/2);
fit('sty',-322,-574,7,3.6);

// Married grooms use the existing foot gate beside the home farm. The
// head groom's larger garden stands beyond the common washing ground.
export const groomsHalt=[227,-485];
export const groomsLane=lane(4.2,[227,-453.32],[227,-470],groomsHalt,[226,-502],[223,-521]);
home(groomsLane[1],209,-478,13.4,7.6,-89);
home(groomsLane[2],243,-480,11.7,6.9,92);
home(groomsLane[3],210,-499,11.7,6.8,-93);
home(groomsLane[3],243,-501,11.4,7,88);
home(groomsLane[4],221,-536,15.7,8.2,-3);
fit('well',232,-491,1.7,1.7);
fit('rack',246,-521,10,3.4);
fit('sty',199,-520,6.6,3.6,-.06);

export const workerViews=[],workerNames={};
function stop(label,pl,de,[x,z],u,v,aliases){
  workerNames[label]=[pl,de];
  workerViews.push({label,x,z,yaw:Math.atan2(u-x,z-v),pitch:.045,aliases:[pl,de,aliases].join(' ')});
}
stop('Mill hamlet','Młyniska','Mühlweiler',millersHalt,-571,122,'grain scales flour młyn mąka waga Getreidewaage');
stop('Grooms’ cottages','Domy stajennych','Stallknechtshäuser',groomsHalt,243,-480,'groom coachman stangret Stallknecht');
stop('Farm cottages','Czworaki przy sadzie','Landarbeiterhäuser am Obstgarten',[-344,-558],-330,-555,'Podwórze orchard farm hands');
