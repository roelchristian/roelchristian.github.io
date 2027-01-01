import {extendPlan,extensionLabels} from './stateApartments.js';
import {loggiaDoors} from './loggiaPlan.js';
import {floorPlan} from './palacePlan.js';

// Plate XXXII, the Hauptgeschoss. The doors at 5 serve the two pantries.
export const firstPlan=floorPlan(true);
firstPlan.loggiaDoors=loggiaDoors;
const {eastWest,northSouth}=firstPlan;

// Upper hall, great saloon and anteroom
eastWest(-10, -12, -1.25);
eastWest(-10, 1.33, 13, [[5.55, 2.64]]);
eastWest(-5.93, 1.33, 13, [[5.55, 2.64]]);
eastWest(5.93, 1.33, 13, [[5.97, 1.91]]);
northSouth(-1.25, -10, 10, [[0, 2.64]]);
northSouth(1.33, -20.8, 10, [[-11.35, 1.62], [-7.98, 1.28], [0, 3.25], [7.84, 1.04]]);
eastWest(10, -12, -1.25, [[-6.22, 1.9]]);
eastWest(10, 1.33, 13, [[5.38, 1.72]]);
eastWest(-5.4, -1.25, 1.33, [[0, 1.75]], 0.24);
eastWest(5.4, -1.25, 1.33, [[0, 1.75]], 0.24);
northSouth(9.65, 5.93, 10, [[6.99, 0.93]], 0.23);
eastWest(7.93, 9.65, 11.605, [], 0.17);

// North passage and Józef's private saloon (the former Lake Saloon).
eastWest(-20.8, 1.33, 10);
eastWest(-48, -9, 10, [[0, 1.99], [5.97, 1.15]], 0.55);
// Open the former linen store to the head of the passage, retaining the guest WC.
// A screen continues the passage past the anteroom. The opening
// between the existing cupboards leaves the old saloon approach clear.
northSouth(1.33, -54.04, -49.99, [[-51.95,1.42]], .16);
northSouth(1.33, -49.99, -48, []);
northSouth(1.33, -28, -20.8, [[-24.15, 1.34]]);
northSouth(-1.25, -54.04, -48, [[-50.93, 1.84]]);
northSouth(-1.25, -28, -10, [[-26.5, 1.03], [-22.52, 1.13], [-15.53, 1.04]]);
eastWest(-54.04, -12, 34, [[-2.28, 1.1], [0, 1.74], [6.44, 1.13], [11.65, 1.06], [15.25, 1.34], [24.48, 1.19], [28.19, 1.04], [31.71, 1.17]]);
northSouth(10, -54.04, -48);
northSouth(21.55, -54.04, -48);
northSouth(29.78, -54.04, -48);
// The redundant end of the public passage becomes the lower half of
// private lobby 35. Its service door is distinct from the saloon's
// principal entrance. The old doors directly into the study and the
// former linen lobby no longer interrupt the public passage.
eastWest(-56.18, -1.25, 34, [[11.65, 1.38], [16.31, 1.2], [24.68, 1.14]]);
northSouth(-1.25, -56.18, -54.04, [[-55.1, 0.94]], 0.24);
// A pair of doors on the solid pier between the lake windows closes
// the reading cabinet off from the long north bedchamber.
northSouth(-7.32, -58, -54.04, [[-56.59, 1.0]], 0.24);
northSouth(-3.32, -58, -54.04, [], 0.24);
// A narrow cabinet in the blind corner of 18. Its door folds against
// the eastern return, leaving the service lobby and lake bays intact.
northSouth(-4.73, -56.06, -54.04, [], 0.14);
eastWest(-56.06, -4.73, -3.32, [[-4.05, 0.84]], 0.14);
eastWest(-58, -12, 0.1, [[-9.36, 1.68], [-2.5, 1.1]], 0.22);
northSouth(0.1, -62, -56.18, [[-57.1, 1.05]], 0.24);
northSouth(4.79, -62, -56.18);
northSouth(13.05, -62, -56.18);

// Józef’s rooms, guest suite and Władysław’s rooms
eastWest(-20.8, -9, -1.25, [], 0.37);
eastWest(-24.31, -9, -1.25, [], 0.22);
northSouth(4.41, -54.04, -48, [[-49.08, 0.91]], 0.29);
northSouth(13.66, -54.04, -48, [], 0.24);
eastWest(-52.72, 10, 13.66, [[11.65, 1]], 0.21);
northSouth(21.32, -62, -56.18, [[-59.05, 1.08]], 0.24);
northSouth(26.47, -62, -56.18, [[-58.16, 1.09]], 0.24);
northSouth(26.77, -54.04, -48, [], 0.24);
eastWest(-59.42, 21.488, 24.74, [[23.66, 0.91]], 0.2);
northSouth(24.64, -62, -59.42, [], 0.2);
eastWest(-49.99, 1.33, 4.41, [], 0.25);

// Dining room, serving pantries and the Countess’s rooms
northSouth(-1.25, 10, 28, [[13.6, 1.25]]);
northSouth(-1.25, 48, 54, [[49.59, 2.03], [52.45, 1.26]]);
northSouth(1.33, 10, 28, [[15.57, 1.22], [24.07, 1.28]]);
northSouth(1.33, 48, 54, []);
eastWest(17.2, -9, -1.25, [[-6.11, 1.85]]);
eastWest(20.79, -9, -1.25, [[-6.05, 1.53]], 0.24);
eastWest(21.35, 1.33, 10, [[4.13, 1.29], [7.67, 1.23]]);
eastWest(48, -9, 10, [[-7.67, 1.18], [0, 1.93], [3.43, 1.39], [7.76, 1.08]], 0.56);
northSouth(5.57, 48, 54.04, [[52.69, 1.18]]);
northSouth(5.57, 21.35, 28, [[24.6, 1.19]], 0.32);
northSouth(-6.44, 48, 58.6, [[50.72, 1.18], [55.25, 1.05], [57.38, 0.96]]);
eastWest(54, -12, 1.33, [[-8.32, 1.02], [-4.82, 1.05]]);
northSouth(0.64, 54, 62, [[57.37, 1.06]]);
eastWest(58.43, -8.52, 0.64, [[-3.09, 1.06], [-0.07, 0.95]], 0.26);
northSouth(-8.52, 58.285, 62, [], 0.29);
northSouth(-2.32, 58.43, 62, [], 0.26);

// South passage, household and schoolroom
eastWest(56.18, 0.64, 34, [[2.6, 1.15], [11.71, 1.32], [16.39, 1.22], [25.5, 1.55], [31.81, 1.04]]);
eastWest(54.04, 1.16, 34, [[3.51, 1.41], [12.4, 1.27], [19.31, 1.01], [25.14, 1.12], [31.9, 1.06]]);
northSouth(4.79, 56.18, 62);
northSouth(13.05, 56.18, 62);
northSouth(10, 48, 54.04);
northSouth(17.71, 48, 54.04);
northSouth(21.77, 48, 54.04);
northSouth(29.78, 48, 54.04);
northSouth(21.28, 56.18, 62);
eastWest(56.37, -12, -6.44, [[-10.05, 1.09]], 0.31);
northSouth(4.79, 54.04, 56.18, [[55.1, 1.14]], 0.27);
eastWest(50.87, 5.57, 10, [[7.85, 1.16]], 0.24);
northSouth(-2.76, 48, 51.195, [], 0.27);
eastWest(51.06, -2.76, -1.25, [], 0.24);
northSouth(-4.68, 56.115, 58.43, [], 0.15);

extendPlan(firstPlan);

// Keys are local to the plate. Repeated numbers label separate rooms.
export const firstRooms=[
  ...extensionLabels(true),
  [7.1,0.0,'1','Upper hall'],
  [-6.23,0.0,'2','Great saloon'],
  [8.74,7.98,'3','Anteroom'],
  [7.58,15.68,'4','Great dining room'],
  [7.61,24.53,'5','Serving pantry'],
  [3.23,25.16,'5','Serving pantry'],
  [17.82,-50.89,'6','Count’s audience room'],
  [-5.32,13.68,'7','Countess’s drawing room'],
  [-9.05,51.12,'8','Countess’s boudoir'],
  [-5.59,24.56,'9','Countess’s bedroom'],
  [-3.44,56.25,'10','Countess’s dressing room'],
  [-9.12,55.16,'11','Countess’s toilette and clothes'],
  [-8.04,57.43,'12','Countess’s bath and closet'],
  [2.15,59.05,'13','Lady’s maid'],
  [-1.62,49.48,'14','Bell and folding bed'],
  [2.47,-58.01,'15','Józef’s study and books'],
  [-9.35,-56.93,'16','Józef’s reading room'],
  [2.06,-51.65,'26a','Józef’s anteroom'],
  [-5.14,-59.58,'17','Józef’s bedroom'],
  [-4.92,-56.42,'18','Józef’s dressing room'],
  [-4.05,-55.55,'18a','Józef’s closet'],
  [11.51,-50.24,'19','Józef’s valet'],
  [25.83,51.09,'20','Józef’s former room'],
  [17.23,-59.13,'21','Władysław’s sitting room'],
  [24.64,-51.31,'22','Estate papers'],
  [31.69,-57.99,'23','Władysław’s bedroom'],
  [23.39,-57.8,'24','Władysław’s dressing and wash'],
  [28.64,-49.78,'25','His man'],
  [-6.55,-51.05,'26','Józef’s private saloon'],
  [5.87,-24.45,'27','Guest’s bedroom'],
  [-4.58,-25.85,'28','Guest’s man'],
  [-4.81,-22.45,'29','Other guest rooms'],
  [13.43,51.13,'29','Other guest rooms'],
  [27.59,58.48,'30','Schoolroom'],
  [18.69,51.13,'31','Linen and mending'],
  [16.95,59.19,'31','Linen and mending'],
  [32.13,-51.01,'32','Closets'],
  [32.12,51.04,'32','Closets'],
  [11.48,8.55,'33','Retiring room'],
  [-6.49,18.75,'34','Morning room'],
  [-2.16,-57.11,'35','Józef’s private lobby'],
  [7.24,-51.14,'36','Guest’s dressing room'],
  [5.59,-11.45,'A','State staircase'],
  [11.81,-58.71,'B','North back stair'],
  [11.81,58.71,'C','South back stair'],
  [-3.01,60.21,'D','Private stair'],
];
