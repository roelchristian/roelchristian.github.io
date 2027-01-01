// Room numbers refer to the same enclosed areas as the two palace plans.
// Approximate occupied-house temperatures in °C, not historical measurements.
// The ordinary day assumes the guest suite is shut and the saloons are
// warmed in the afternoon. A deep masonry stove cools slowly overnight.
import {palaceRoom} from './indoorMap.js';
import {palaceLevel} from './palaceAccess.js';

// Daytime warmth at modest frost. The passages receive only indirect heat.
const ground={
  1:10,2:11,3:13,4:18,5:17,6:14,7:10,8:18,9:16,10:10,11:16,
  12:18,13:16,14:18,15:16,16:16,'16a':13,17:15,18:14,19:16,20:15,
  21:16,22:13,23:16,24:14,25:11,26:15,27:17,28:9,29:9,30:14,
  31:11,32:10,33:12,34:11,
  37:11,38:12,39:17,40:16,41:17,42:18,43:12,
  44:10,45:10,46:12,47:9,48:16,49:12,50:14,51:10,
  52:10,53:16,54:10,55:11,56:15,57:10
};
const first={
  1:12,2:17,3:14,4:17,5:14,6:16,7:18,8:19,9:16,10:16,11:14,12:15,
  13:14,14:13,15:17,16:18,17:16,18:15,'18a':12,19:14,20:10,21:18,22:12,
  23:16,24:15,25:14,26:17,'26a':14,27:10,28:9,29:10,30:16,31:13,32:9,
  33:12,34:17,35:13,36:10,
  37:14,38:12,39:14,40:16,41:19,42:18,43:15,
  44:10,45:10,46:10,47:10,48:16,49:19,50:16,51:17,
  52:16,53:10,54:15,55:10
};
const unit=x=>Math.min(1,Math.max(0,x));

export function palaceTemperature(camera,outdoor,minutes=720) {
  if(!camera.inPalace) return outdoor;
  const {x,z,palaceRise=0,gallery}=camera;
  const floor=gallery?0:palaceLevel(palaceRise);
  // Earth buffers the cellar. Attic stores and the service spine stay unheated.
  if(floor<0) return 9+.17*(outdoor-9);
  const room=gallery?'8':palaceRoom(x,z,palaceRise).split(' ',1)[0];
  if(room==='T1' || room==='T2') return outdoor;
  let day=(floor?first:ground)[room]??9;
  if(floor===2) {
    const n=parseInt(room,10);
    if(!(n>=21 && n<=38)) return outdoor+.18*(16-outdoor);
    // Stoves in family rooms are kept alight. Close the guest apartments
    // between visits and admit a little warmth through the dressing doors.
    day=n<=26?(room.endsWith('a')?9:11):n===33||n===34?18:n===31||n===32?16:14;
  }
  const fired=unit((day-10)/6);
  const hour=minutes/60;
  // Ordinary firing at first light, later firing for the state rooms.
  const state=floor===1 && (room==='2'||room==='4'||room==='37'||room==='40');
  const dawn=state?9:5;
  const elapsed=(hour-dawn+24)%24;
  const cool=1-unit(elapsed/(state?7:5))+unit((elapsed-(state?12:15))/(state?12:9));
  const target=day-cool*(state?6:1.8)*fired;
  // Lower limits in prolonged hard frost, especially in shut apartments.
  // In warm weather the masonry moderates daytime extremes without firing.
  const winter=target+Math.min(0,outdoor+5)*(.26-.17*fired);
  const summer=outdoor+.19*(17-outdoor);
  return Math.max(winter,summer)+(gallery?.8:0);
}
