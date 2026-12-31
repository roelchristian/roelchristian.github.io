import {floorPlan} from './palacePlan.js';

// Plate XXXII, the Hauptgeschoss. The doors at 5 serve the two pantries.
export const firstPlan=floorPlan(true);
const {eastWest,northSouth}=firstPlan;

// Upper hall, great saloon and anteroom
eastWest(-10, -8.29, -1.25);
eastWest(-10, 1.33, 10, [[5.55,2.64]]);
eastWest(-5.93, 1.33, 13, [[5.55,2.64]]);
eastWest(5.93, 1.33, 13, [[5.97,1.91]]);
northSouth(-1.25, -10, 10, [[0,2.64]]);
northSouth(1.33, -20.8, 10, [[-11.35,1.62], [-7.98,1.28], [0,3.25], [7.84,1.04]]);
eastWest(10, -8.29, -1.25, [[-6.22,1.9]]);
eastWest(10, 1.33, 10, [[5.38,1.72]]);
eastWest(-5.4, -1.25, 1.33, [[0,1.75]], 0.24);
eastWest(5.4, -1.25, 1.33, [[0,1.75]], 0.24);
northSouth(9.65, 5.93, 10, [[6.99,0.93]], 0.23);
eastWest(7.93, 9.65, 11.605, [], 0.17);

// North passage and Józef's private saloon (the former Lake Saloon).
eastWest(-20.8, 1.33, 10);
eastWest(-28, -9, 10, [[0,1.99], [5.97,1.15]], 0.55);
northSouth(1.33, -34.04, -20.8, [[-24.15,1.34]]);
northSouth(-1.25, -34.04, -10, [[-30.93,1.84], [-26.5,1.03], [-22.52,1.13], [-15.53,1.04]]);
eastWest(-34.04, -12, 34, [[-2.28,1.1], [0,1.74], [2.87,1.06], [6.44,1.13], [11.65,1.06], [15.25,1.34], [24.48,1.19], [28.19,1.04], [31.71,1.17]]);
northSouth(10, -34.04, -28);
northSouth(21.55, -34.04, -28);
northSouth(29.78, -34.04, -28);
// The redundant end of the public passage becomes the lower half of
// private lobby 35. Its service door is distinct from the saloon's
// principal entrance. The old doors directly into the study and the
// former linen lobby no longer interrupt the public passage.
eastWest(-36.18, -1.25, 34, [[11.65,1.38], [16.31,1.2], [24.68,1.14]]);
northSouth(-1.25,-36.18,-34.04,[[-35.1,.94]],.24);
// The old bedroom and study now form one L-shaped bedroom. The north
// and west window bays and all perimeter masonry remain untouched.
northSouth(-6.72,-38,-34.04,[[-36.59,1.0]],.24);
northSouth(-3.32,-38,-34.04,[],.24);
// A narrow cabinet in the blind corner of 18. Its door folds against
// the eastern return, leaving the service lobby and lake bays intact.
northSouth(-4.73,-36.06,-34.04,[],.14);
eastWest(-36.06,-4.73,-3.32,[[-4.05,.84]],.14);
eastWest(-38,-6.72,.1,[[-2.5,1.1]],.22);
northSouth(.1,-42,-36.18,[[-37.1,1.05]],.24);
northSouth(4.79, -42, -36.18);
northSouth(13.05, -42, -36.18);

// Józef’s rooms, guest suite and Władysław’s rooms
eastWest(-20.8,-9,-1.25,[],.37);
eastWest(-24.31,-9,-1.25,[],.22);
northSouth(4.41, -34.04, -28, [[-29.08,0.91]], 0.29);
northSouth(13.66, -34.04, -28, [], 0.24);
eastWest(-32.72, 10, 13.66, [[11.65,1]], 0.21);
northSouth(21.32, -42, -36.18, [[-39.05,1.08]], 0.24);
northSouth(26.47, -42, -36.18, [[-38.16,1.09]], 0.24);
northSouth(26.77, -34.04, -28, [], 0.24);
eastWest(-39.42, 21.488, 24.74, [[23.66,0.91]], 0.2);
northSouth(24.64, -42, -39.42, [], 0.2);
eastWest(-29.99, 1.33, 4.41, [], 0.25);

// Dining room, serving pantries and the Countess’s rooms
northSouth(-1.25, 10, 34, [[13.6,1.25], [29.59,2.03], [32.45,1.26]]);
northSouth(1.33, 10, 34, [[15.57,1.22], [24.07,1.28]]);
eastWest(17.2, -9, -1.25, [[-6.11,1.85]]);
eastWest(20.79, -9, -1.25, [[-6.05,1.53]], 0.24);
eastWest(21.35, 1.33, 10, [[4.13,1.29], [7.67,1.23]]);
eastWest(28, -9, 10, [[-7.67,1.18], [0,1.93], [3.43,1.39], [7.76,1.08]], 0.56);
northSouth(5.57, 28, 34.04, [[32.69,1.18]]);
northSouth(5.57, 21.35, 28, [[24.6,1.19]], 0.32);
northSouth(-6.44, 28, 38.6, [[30.72,1.18], [35.25,1.05], [37.38,0.96]]);
eastWest(34, -12, 1.33, [[-8.32,1.02], [-4.82,1.05]]);
northSouth(0.64, 34, 42, [[37.37,1.06]]);
eastWest(38.43, -8.52, 0.64, [[-3.09,1.06], [-0.07,0.95]], 0.26);
northSouth(-8.52, 38.285, 42, [], 0.29);
northSouth(-2.32, 38.43, 42, [], 0.26);

// South passage, household and schoolroom
eastWest(36.18, 0.64, 34, [[2.6,1.15], [11.71,1.32], [16.39,1.22], [25.5,1.55], [31.81,1.04]]);
eastWest(34.04, 1.16, 34, [[3.51,1.41], [12.4,1.27], [19.31,1.01], [25.14,1.12], [31.9,1.06]]);
northSouth(4.79, 36.18, 42);
northSouth(13.05, 36.18, 42);
northSouth(10, 28, 34.04);
northSouth(17.71, 28, 34.04);
northSouth(21.77, 28, 34.04);
northSouth(29.78, 28, 34.04);
northSouth(21.28, 36.18, 42);
eastWest(36.37, -12, -6.44, [[-10.05,1.09]], 0.31);
northSouth(4.79, 34.04, 36.18, [[35.1,1.14]], 0.27);
eastWest(30.87, 5.57, 10, [[7.85,1.16]], 0.24);
northSouth(-2.76, 28, 31.195, [], 0.27);
eastWest(31.06, -2.76, -1.25, [], 0.24);
northSouth(-4.68, 36.115, 38.43, [], 0.15);

// Keys are local to the plate. Repeated numbers label separate rooms.
export const firstRooms=[
  [7.1,0,'1','Upper hall'],
  [-6.23,0,'2','Great saloon'],
  [8.74,7.98,'3','Anteroom'],
  [7.58,15.68,'4','Great dining room'],
  [7.61,24.53,'5','Serving pantry'],
  [3.23,25.16,'5','Serving pantry'],
  [17.82,-30.89,'6','Count’s audience room'],
  [-5.32,13.68,'7','Countess’s drawing room'],
  [-9.05,31.12,'8','Countess’s boudoir'],
  [-5.59,24.56,'9','Countess’s bedroom'],
  [-3.44,36.25,'10','Countess’s dressing room'],
  [-9.12,35.16,'11','Countess’s toilette and clothes'],
  [-8.04,37.43,'12','Countess’s bath and closet'],
  [2.15,39.05,'13','Lady’s maid'],
  [-1.62,29.48,'14','Bell and folding bed'],
  [2.47,-38.01,'15','Józef’s study and books'],
  [-8.46,-37.18,'17','Józef’s bedroom'],
  [-4.92,-36.42,'18','Józef’s dressing room'],
  [-4.05,-35.55,'18a','Józef’s closet'],
  [11.51,-30.24,'19','Józef’s valet'],
  [25.83,31.09,'20','Józef’s former room'],
  [17.23,-39.13,'21','Władysław’s sitting room'],
  [24.64,-31.31,'22','Estate papers'],
  [31.69,-37.99,'23','Władysław’s bedroom'],
  [23.39,-37.8,'24','Władysław’s dressing and wash'],
  [28.64,-29.78,'25','His man'],
  [-6.55,-31.05,'26','Józef’s private saloon'],
  [5.87,-24.45,'27','Guest’s bedroom'],
  [-4.58,-25.85,'28','Guest’s man'],
  [-4.81,-22.45,'29','Other guest rooms'],
  [13.43,31.13,'29','Other guest rooms'],
  [27.59,38.48,'30','Schoolroom'],
  [18.69,31.13,'31','Linen and mending'],
  [16.95,39.19,'31','Linen and mending'],
  [32.13,-31.01,'32','Closets'],
  [32.12,31.04,'32','Closets'],
  [11.48,8.55,'33','Retiring room'],
  [-6.49,18.75,'34','Morning room'],
  [-2.16,-37.11,'35','Józef’s private lobby'],
  [7.24,-31.14,'36','Guest’s dressing room'],
  [5.59,-11.45,'A','State staircase'],
  [11.81,-38.71,'B','North back stair'],
  [11.81,38.71,'C','South back stair'],
  [-3.01,40.21,'D','Private stair'],
];
