import {solveJourney} from './planner.js';
import {routeLayout,installRouteState} from './routeSnapshot.js';

self.onmessage=({data:{id,layout,state,payload}})=>{
  let result=null;
  if(layout===routeLayout()){
    try {
      installRouteState(state);
      result=solveJourney(payload);
    } catch { /* Use the page solver, including after a version mismatch. */ }
  }
  self.postMessage({id,layout:routeLayout(),result});
};
