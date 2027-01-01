import {roadWeather,obstruction} from './roadHazards.js';
import {snowResistance,slipperyGround} from './lakeIce.js';
import {glassRoom} from './glassPlan.js';
import {roadAt} from './roadFollow.js';

// Use the traveller's current footing for journey estimates too.
export function snowPace(camera,riding,pace) {
  if(camera.inCastle || camera.service || camera.inSee || camera.inChurch ||
     camera.inPalace || camera.gallery || camera.loft || camera.belfry) return 1;
  const w=camera.travelWeather?.(),snow=snowResistance(w);
  const hazard=roadWeather(w);
  const ice=slipperyGround(w);
  if((!ice && !snow && !hazard) || glassRoom(camera.x,camera.z)) return 1;
  // The packed centre of a surveyed road gives way to loose snow at the verge.
  const drag=1-(riding?.83:.72)*obstruction(camera.x,camera.z,hazard);
  const effort=riding ? horseEffort[pace] : .38+.065*pace;
  const grip=1-ice*effort*(riding?.78:.58);
  if(!snow) return drag*grip;
  const road=roadAt(camera.x,camera.z);
  const loose=road ? (road.distance/road.segment.radius)**2 : 1;
  return drag*grip*(1-snow*effort*(.56+.44*loose));
}
const horseEffort=[.44,.55,.64,.34]; // trot, canter, gallop, walk
