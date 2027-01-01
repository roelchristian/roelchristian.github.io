import {deckLabels} from './estateWingsMap.js';
import {e2Plan} from './e2Plan.js';
// Survey markers double as tested landing points. No floor mesh or
// per-frame path search is required to open the directory.
import {palaceFloors,rooms} from './indoorMap.js';
import {levels} from './schemePlan.js';
import {atticPlan} from './atticPlan.js';
import {cellarPlan,cellarHeight} from './cellarPlan.js';
import {storey} from './palaceStairs.js';
import {atticRise} from './backStairPlan.js';
import {placeText} from './placeText.js';

const terms={
  'Concert salon':'concert hall lake recital room chamber music piano fortepian koncert',
  'Small music salon':'garden music room harp harfa Harfe',
  'Music library':'scores sheet music nuty Noten',
  'Musical instrument room':'violin cello skrzypce Instrumente',
  'Cabinet of antiquities':'antiquarian connoisseur’s cabinet antiquities collection',
  'Cabinet of natural history':'fossils minerals minerały skamieniałości Mineralien Fossilien',
  'Medal cabinet':'coins numismatics numizmaty monety Münzen',
  'Lake tea salon':'lake tea room garden tea',
  'Porcelain anteroom':'china anteroom',
  'Porcelain cabinet':'china Meissen Vienna',
  'Chaplain’s sitting room':'chaplain’s rooms',
  'Oratory':'private chapel above the sacristy',
  'Chapel tribune':'family gallery chapel loft empora loża Hauskapelle',
  'North lake bedroom':'guest apartment suite Gästezimmer apartament gościnny',
  'South lake bedroom':'guest apartment suite Gästezimmer apartament gościnny',
  'Lake drawing room':'guest apartment suite salon apartament gościnny Gästeappartement',
  'Bathing room':'guest bathroom bath łazienka Gästebad',
  'Portfolio room':'print collection engravings ryciny Kupferstiche',
  'Pavilion stair hall':'stairs staircase schody Treppe',
  'Flower pantry':'serving pantry flower room cut flowers flowers roses róże Blumen Rosen',
  'Water closet':'WC toilet lavatory toaleta Abort',
  'Apartment closet':'WC toilet lavatory toaleta Abort',
  'Garden closet':'WC toilet lavatory toaleta Abort',
  'Great dining room':'state dining banquet hall jadalnia wielka Festtafel',
  'Servery':'great kredens wielki carving buffet Anrichte',
  'Food lift':'dumbwaiter serving pantry winda kuchenna Speisenaufzug',
  'Upper lake drawing room':'over the great saloon lake salon sitting room widok na jezioro Seesalon',
  'Józef’s closet':'Józef WC toilet lavatory water closet toaleta Abort',
  'Count’s washroom and closet':'Count WC toilet lavatory water closet toaleta Abort',
  'Closets':'WC toilet lavatory water closet toaleta Abort',
  'Countess’s bath and closet':'Countess WC toilet lavatory water closet toaleta Abort',
  'Map room':'map-room globe maps globus kartensaal mapy',
  'Library':'books shelves biblioteka',
  'Little room':'catalogue card index Bible dictionary rolls katalog Biblia słownik Katalog Bibel Wörterbuch',
  'Family archive':'archives records archiwum archiv',
  'Józef’s private saloon':'Józef suite apartment salon sitting room apartament Józefa Wohngemächer Józefs',
  'Józef’s bedroom':'Józef lake view',
  'Józef’s private gallery':'balcony corridor passage balkon korytarz Balkon Gang',
  'Józef’s valet':'Maciek',
  'Count’s bedroom':'Kazimierz',
  'Countess’s bedroom':'Maria Theresia',
  'Librarian’s room':'Jan Stanisław',
  'Władysław’s sitting room':'Władysław suite apartment salon apartament Władysława',
  'Count’s audience room':'count study audience',
  'Private study':'Count’s study count gabinet hrabiego Arbeitszimmer des Grafen',
  'Business room':'Count’s business room',
  'Great saloon':'grand salon ballroom',
  'State staircase':'stairs grand staircase schody treppe',
  'North back stair':'stairs north staircase',
  'South back stair':'stairs south staircase',
  'Private stair':'stairs private staircase'
};
const words=s=>[s,...(placeText[s]??[])].join(' ');
const headings={
  'Concert salon':Math.PI/2,'Oratory':0,'Chapel tribune':0,'Music library':Math.PI/2,
  'Small music salon':1.48,'Lake tea salon':-1.42,
  'Little room':.51,
  'Upper lake drawing room':Math.PI,
  'Picture gallery':-1.46,'Muniment gallery':-1.43,'Music room':-2.25,'Billiard room':Math.PI,
  'Porcelain cabinet':1.48,'Breakfast room':0,'Family dining room':0,'Reading room':0,'Tapestry room':0,
  'Józef’s reading room':2.16,'Józef’s anteroom':0,
  'Józef’s bedroom':-.32,'Józef’s private saloon':Math.PI,'Józef’s study and books':-1.4,
  'Map room':-2.96,'Family archive':Math.PI,'Library':-1.5,'Library gallery':-Math.PI/2,
  'Józef’s private gallery':Math.PI,'Józef’s closet':Math.PI,'North balcony':Math.PI,'South balcony':Math.PI,
  'House chapel':0,'Sacristy':0,'State staircase':Math.PI,'North back stair':Math.PI,'South back stair':Math.PI,'Private stair':Math.PI
};
export const palaceDestinations=[];
const ground=[...rooms,...e2Plan(false).labels];
for(const [index,entries] of [cellarPlan.rooms,ground,[...levels[1].labels,...e2Plan(true).labels,...deckLabels],levels[2].labels].entries()) {
  const floor=palaceFloors[index],occurrences=new Map();
  for(const [e,x,number,label] of entries) {
    const n=(occurrences.get(label)??0)+1;
    occurrences.set(label,n);
    const section=entries.some(r=>r[3]===label && (r[0]!==e || r[1]!==x))?['I','II','III','IV','V'][n-1]:'';
    const palaceRise=[cellarHeight(x),0,storey,atticRise][index];
    const wing=Math.abs(x)<=66?'':x<0?'north wing pavilion skrzydło północne pawilon północny Nordflügel Nordpavillon':
      'south wing pavilion skrzydło południowe pawilon południowy Südflügel Südpavillon';
    const aliases=[words(label),words(floor),wing,index===3?'mansard attic poddasze mansarda Dachgeschoss Mansarde':'',terms[label],number,'room '+number,'pokój '+number,'Zimmer '+number].join(' ');
    palaceDestinations.push({x,z:-11-e,label,aliases,number,section,floor,level:index-1,inPalace:true,palaceRise,
      yaw:headings[label]??(index===3?(e<0?Math.PI:0):(e>0?Math.PI:0)),pitch:label==='Chapel tribune'?-.35:label==='Library gallery'?-.08:-.15});
  }
}

// Use the surveyed floor labels for both map destinations and bookmarked
// views. Legacy attic addresses continue to land on this floor.
export const secondFloorViews={};
for(const {x,z,level,number,label,yaw,pitch,palaceRise} of palaceDestinations) {
  if(level!==2) continue;
  const view=[-11-z,x,yaw,pitch,palaceRise];
  if(parseInt(number,10)>=21) {
    const slug=label.toLowerCase().replaceAll('’','').replaceAll(' ','-');
    secondFloorViews[slug]=view;
  }
  if(label==='Upper lake drawing room') secondFloorViews['second-floor']=secondFloorViews.attic=view;
  if(label==='Visiting valets') secondFloorViews['attic-valets']??=view;
  if(label==='Airing linen') secondFloorViews['attic-linen']??=view;
  if(label==='Boxroom') secondFloorViews['attic-boxroom']??=view;
  if(label==='Blue dressing room') secondFloorViews['attic-wardrobes']=view;
}

// Preserve bookmarks by subject when an apartment changes its address.
export const residenceViews={};
for(const {x,z,level,number,label,yaw,pitch,palaceRise} of palaceDestinations) {
  if(level<0)continue;
  const slug=label.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('ł','l').replaceAll('’','').replaceAll(' ','-');
  const view=[-11-z,x,yaw,pitch,palaceRise];
  residenceViews[slug]??=view;
  // Guest rooms share names across the two wings, and the landings
  // share numbers across storeys. Give each an unambiguous address.
  if(Math.abs(x)>66 && level<2) {
    const wing=x<0?'north':'south',floor=level?'first':'ground';
    residenceViews['pavilion-'+wing+'-'+slug+'-'+floor]=view;
    residenceViews['pavilion-'+floor+'-'+String(number).toLowerCase()]=view;
  }
}
for(const [name,keys] of Object.entries({
  'jozefs-private-saloon':'jozef jozef-coffee lake-saloon jozef-lake-south',
  'jozefs-bedroom':'jozef-west jozef-bedroom jozef-bedside jozef-lake jozef-reading',
  'jozefs-dressing-room':'jozef-dressing jozef-washstand',
  'jozefs-study-and-books':'jozef-study jozef-papers jozef-dispatch',
  'jozefs-anteroom':'jozef-lobby jozef-entrance jozef-anteroom',
  'counts-bedroom':'count-bedroom count-toilette','countesss-bedroom':'countess-bedroom countess-clock',
  'private-drawing-room':'countess','boudoir':'countess-boudoir','private-study':'count-study count-cabinet',
  'family-parlour':'morning-room blue-room blue-tea blue-windows billiard-room south-wing',
  'lake-tea-room':'tea','breakfast-room':'breakfast',
  'family-dining-room':'small-dining-room','retiring':'retiring-room',
  'music-room':'fortepiano music-cabinet','picture-gallery':'tapestry',
  'family-archive':'archive archive-stacks muniment-gallery north-wing',
  'waiting':'waiting-room','estate-office':'estate-papers audience-room',
  'serving-pantry':'south-service','linen':'table-linen attic-linen',
  'wladyslaws-bedroom':'wladyslaw-bedroom wladyslaw dormer',
  'wladyslaws-study':'wladyslaw-glasses former-room','schoolroom':'attic second-floor',
  'guest-i':'guest-bedroom','catalogue':'library-catalogue letter-books',
  'boxes':'attic-boxroom','wardrobe':'attic-wardrobes','coats':'cloakroom',
  'great-saloon':'saloon-lake','oratory':'old-store old-store-above-the-chapel',
  'concert-salon':'lake-recital-room','small-music-salon':'garden-music-room',
  'cabinet-of-antiquities':'connoisseurs-cabinet','porcelain-anteroom':'china-anteroom',
  'chaplains-sitting-room':'chaplains-rooms'
}))for(const key of keys.split(' '))if(residenceViews[name])residenceViews[key]=residenceViews[name];
for(const r of palaceDestinations.filter(r=>r.label==='Dressing room' && r.level===1))
  residenceViews[r.x>38?'count-dressing':'countess-dressing']=[-11-r.z,r.x,Math.PI,-.12,storey];
Object.assign(residenceViews,{
  'state-stair':[18.1,0,Math.PI,.24,0],'state-landing':[17.54,2.44,Math.PI,-.19,storey],
  'state-arms':[11.71,-.245,Math.PI,.5,storey*.5*4.14/5.69],
  'main-passage':[2.93,0,1.57,0,storey],'library':[-7.62,-25.74,-1.33,.245,storey],
  'library-portraits':[-6.25,-46.16,-Math.PI/2,.06,atticRise],
  'library-stair':[-1.96,-42.09,-2.7,.4,storey],
  'library-table':[-6.62,-31.12,-1.09,-.15,storey],
  'library-bindings':[-4.5,-39.86,Math.PI/2,-.09,storey],
  'library-catalogue':[-4.05,-25.4,2.42,-.47,storey],
  'library-chair':[-7.45,-35.54,-2.57,-.36,storey],
  'jozef':[-6.02,55.63,-2.78,-.13,storey],'jozef-bedroom':[-10.68,63.48,-.34,-.15,storey],
  'jozef-lake':[-10.88,64.25,Math.PI,-.055,storey],'jozef-lake-south':[-10.89,57.25,Math.PI,-.055,storey],
  'library-gallery':[-1,-34.4,-Math.PI/2,-.08,atticRise]
});
