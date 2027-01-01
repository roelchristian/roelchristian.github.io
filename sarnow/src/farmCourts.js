import {courtPlots} from './farmCourtsPlan.js';
import {drawCourtHome} from './courtHomes.js';
import {drawCourtStock} from './courtStock.js';
import {drawCourtBuilding} from './courtBuildings.js';

export function* buildFarmCourts(){
  for(const [i,b] of courtPlots.entries()){
    if(b.home)drawCourtHome(b);
    else if(b.open)drawCourtStock(b);
    else drawCourtBuilding(b);
    if(i%8===7)yield 59;
  }
}
