// Inferred shingle shed on the level shoulder inside the bend at Upper Wood.
// Leave three bays open to the cart apron, with light over the half walls.
export const shop=[-1319,-822];
export const posts=[-6,-2,2,6];
export const billets=[[-5,1.8],[-4,2],[-4.9,.7],[4.7,-1.45],[3.55,-1.55]];
export const poles=[[-1249,-982],[-1253,-981],[-1324,-951],[-1327,-833]];
export const stools=[[-1222,-981],[-1231,-982],[-1242,-985],[-1250,-987],
  [-1262,-980],[-1288,-964],[-1332,-947],[-1358,-925],[-1346,-850]];
export const lots=[
  [0,3,12.2,.2],...[-6,6].map(x=>[x,0,.2,6]),
  ...posts.map(x=>[x,-3,.22,.22]),
  [-2.6,-.45,2,.6],[4,1.8,2.8,1.44],
  ...billets.map(([x,z])=>[x,z,.86,.86])
].map(([x,z,w,d])=>[shop[0]+x,shop[1]+z,w,d]);
lots.push(...poles.map(([x,z])=>[x,z,3.3,1.2]),...stools.map(([x,z])=>[x,z,.68,.68]));
export const tracks=[
  [[[-1239,-971],[-1241,-976],[-1248,-978],[-1257,-977]],2.5],
  [[[-1313,-837],[-1319,-833],[-1319,-827]],3.4],
  [[[-1319,-833],[-1326,-830]],2.3]
];
export const edges=[
  [[-1210,-970],[-1218,-968],[-1241,-963],[-1256,-957]],
  [[-1263,-955],[-1290,-946],[-1302,-941],[-1326,-928]],
  [[-1331,-845],[-1338,-839],[-1351,-838]]
];
