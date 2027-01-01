import {snowResistance} from './lakeIce.js';
import {glassRoom} from './glassPlan.js';
import {roadAt} from './roadFollow.js';

// Use the traveller's current footing for journey estimates too.
export function snowPace(camera,riding,pace) {
  if(camera.inCastle || camera.service || camera.inSee || camera.inChurch ||
     camera.inPalace || camera.gallery || camera.loft || camera.belfry) return 1;
  const snow=snowResistance(camera.travelWeather?.());
  if(!snow || glassRoom(camera.x,camera.z)) return 1;
  // The packed centre of a surveyed road gives way to loose snow at the verge.
  const road=roadAt(camera.x,camera.z);
  const loose=road ? (road.distance/road.segment.radius)**2 : 1;
  const effort=riding ? horseEffort[pace] : .38+.065*pace;
  return 1-snow*effort*(.56+.44*loose);
}
const horseEffort=[.44,.55,.64,.34]; // trot, canter, gallop, walk
