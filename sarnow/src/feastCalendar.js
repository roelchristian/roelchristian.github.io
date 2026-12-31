// Civil ordinals in 1885. Both Paschas fall on 5 April (24 March Julian).
// The fixed feasts of the Julian calendar trail their civil namesakes by 12 days.
// Service hours and the household's entertainments are staging choices.
export function bellsSilent(day,minutes) {
  return (day===92 && minutes>=600)||day===93||(day===94 && minutes<600);
}
export function observances(day,minutes,detailed=false) {
  const h=minutes/60, between=(a,b)=>day>=a&&day<=b;
  const christmas=day<=6||day>358||day===358&&h>=16;
  const tomb=day===93&&h>=10||day===94||day===95&&h<5;
  return {day,detailed,christmas,tree:christmas,
    treeLit:christmas&&(day>=358&&day<=360||day===365||day===1||day===6)&&h>=17&&h<19,
    prep:between(356,358)&&!christmas,wigilia:day===358&&h>=16,
    crib:day<=33||day>=359||day===358&&h>=18,epiphany:between(6,33),
    candlemas:day===33,carnival:[10,24,38,45,48].includes(day)&&h>=16,
    lent:between(49,93)||day===94&&h<10,passion:between(81,93)||day===94&&h<10,
    palm:day===88,holyThursday:day===92&&h>=10||day===93&&h<10,tomb,
    easterTable:between(94,96),easter:between(95,102)&&!tomb,paschal:between(94,134)&&!(day===94&&h<10),
    may:between(121,151),pentecost:between(144,145),
    corpus:day===154&&h>=16||day===155&&h<17,petals:day===155&&h>=11,
    assumption:day===227,harvest:between(248,250),souls:between(305,306),
    advent:between(333,358)&&!christmas,roraty:between(333,358)&&day%7!==4&&h>=5&&h<7,
    eastChristmas:between(6,13)||day===5&&h>=16,eastTheophany:day===18,
    eastTomb:day===93&&h>=15||day===94,eastEaster:between(95,101),
    eastPentecost:between(144,146),eastPalm:day===88,eastAssumption:day===239};
}

const visits=[
 [6,10,'Epiphany · Greek Catholic Christmas','Trzech Króli · Boże Narodzenie w cerkwi','Dreikönig · Griechisch-katholisches Weihnachten'],
 [18,10,'Theophany · cerkiew','Jordan · cerkiew','Theophanie · Ostkirche'],
 [33,9,'Candlemas','Matki Boskiej Gromnicznej','Mariä Lichtmess'],
 [45,20,'Carnival','Karnawał','Fasching'],
 [81,10,'Passion Sunday','Niedziela Męki Pańskiej','Passionssonntag'],
 [88,10,'Palm Sunday','Niedziela Palmowa','Palmsonntag'],
 [92,16,'Maundy Thursday','Wielki Czwartek','Gründonnerstag'],
 [93,17,'Good Friday','Wielki Piątek','Karfreitag'],
 [94,12,'Holy Saturday · Święcone','Wielka Sobota · Święcone','Karsamstag · Speisensegnung'],
 [95,9,'Easter · both rites','Wielkanoc · oba obrządki','Ostern · beide Riten'],
 [128,18,'May devotions','Nabożeństwo majowe','Maiandacht'],
 [144,10,'Pentecost','Zielone Świątki','Pfingsten'],
 [155,10,'Corpus Christi','Boże Ciało','Fronleichnam'],
 [227,10,'Assumption','Matki Boskiej Zielnej','Mariä Himmelfahrt'],
 [239,10,'Dormition · cerkiew','Zaśnięcie · cerkiew','Entschlafung · Ostkirche'],
 [249,15,'Harvest thanksgiving','Dożynki','Erntedank'],
 [305,17,'All Saints','Wszystkich Świętych','Allerheiligen'],
 [306,10,'All Souls','Zaduszki','Allerseelen'],
 [338,6,'Advent · Roraty','Adwent · Roraty','Advent · Rorate'],
 [358,18,'Christmas Eve','Wigilia','Heiligabend'],
 [359,10,'Christmas Day','Boże Narodzenie','Weihnachten']
];
export function feastPicker(clock,update) {
  const select=document.getElementById('feast-picker');
  function labels() {
    select.replaceChildren();
    const lang=Math.max(0,['en','pl','de'].indexOf(document.documentElement.lang));
    const label=['Feasts and observances','Święta i obchody','Feste und Gedenktage'][lang];
    select.setAttribute('aria-label',label);
    select.add(new Option(label,''));
    for(const [day,,...names] of visits) {
      const d=new Date(Date.UTC(1885,0,day));
      select.add(new Option(d.getUTCDate()+'.'+(d.getUTCMonth()+1)+'. · '+names[lang],day));
    }
  }
  labels();
  document.addEventListener('sarnowlanguage',labels);
  select.onchange=()=>{
    if(!select.value) return;
    const [day,h]=visits[select.selectedIndex-1];
    clock.setDay(day);
    clock.setMinutes(h*60);
    select.selectedIndex=0;
    update();
  };
}
