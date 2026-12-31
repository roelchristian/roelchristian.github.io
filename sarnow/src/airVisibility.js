// Survey heights refer to local ground. The station lies 62 m below
// lake level, so an absolute eye height is a poor measure of clearance.
export function surveyHeight(camera) {
  return Number.isFinite(camera.agl) && camera.agl>0 ? Math.min(1000,camera.agl) : 0;
}

// Reach the station from the market and vice versa in a high oblique
// view. Limit CPU rasterisation to four kilometres even over the hills.
export function softwareHorizon(y,agl,high) {
  return agl ? Math.min(4000,2600+1.4*agl) : Math.max(800+high*1420,y*4);
}

// Use the telescope's 2.4 m near plane in flight. At 1 km this improves
// depth resolution from roughly 50 cm to 2.5 cm on a 24-bit depth buffer.
// Terrain, glass, birds and moving objects must agree on this projection.
export const surveyDepthGLSL=`
uniform float surveyHeight;
float cameraDepth(float z,bool telescope) {
  return (telescope || surveyHeight>0.) ? z*1.0008-4.8 : z*1.00004-.24;
}
`;
