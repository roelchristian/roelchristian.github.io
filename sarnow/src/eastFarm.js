// The carters ascend three benches of the south bank. Ease over the
// shoulders in five metres. A long middle tangent avoids a steep crest.
function rise(x,a,b) {
  if(x<=a)return 0;
  if(x>=b)return 1;
  const u=x-a,v=b-x;
  return (u<5?u*u/10:v<5?b-a-5-v*v/10:u-2.5)/(b-a-5);
}
function ease(d) {return d<=0?0:d>=1?1:d*d*(3-2*d)}
export function eastFarmGrade(x,z,h) {
  if(x<=-385 || x>=-8 || z>=-407 || z<=-770)return h;
  // Four vegetable plots on the west lane, with the lower end of
  // the lane meeting the common of the four-family houses.
  if(x<-258 && z>-646) {
    const w=ease(Math.min((x+385)/40,(-258-x)/46,(-407-z)/68,(646+z)/36));
    const shoulder=6*ease((-z-603)/7);
    const level=8.4-1.5*rise(-z,576,620)*ease((x+316+shoulder)/(14+shoulder));
    h+=(level-h)*w;
  }
  if(x<=-304 || z>=-446)return h;
  // The east bank falls away into open fields. Keep all granges
  // level through the jambs, then merge into the original hillside.
  const west=501+86*ease((x+134)/41)+42*ease((-186-x)/35);
  const east=673+26*ease((x+206)/30)-12*ease((x+116)/20);
  const w=ease(Math.min((x+299)/45,(-8-x)/37,(-z-west+55)/55,(z+770)/(770-east)));
  const level=13+3.3*rise(x,-212,-178)+3.2*rise(x,-127,-87);
  h+=(level-h)*w;
  // Take the full length of the linking lane for the ascent from
  // the cottages. The nearest barn and cooperage stand either side.
  if(x<-236 && z<-600 && z>-632) {
    const start=608-8*ease((-x-250)/25);
    const f=ease(Math.min((x+304)/2,(-z-start)/10,(z+632)/9,(-236-x)/5));
    h+=(7.1+5.9*rise(x,-302,-241)-h)*f;
  }
  return h;
}
