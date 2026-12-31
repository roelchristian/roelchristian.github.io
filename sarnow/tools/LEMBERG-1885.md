# Drohobycz – Stryj – Lwów, summer 1885

Use Rail in the map to see the two lines. Drohobycz keeps its existing yard. The other 18 named sites have replaceable, unmeasured period models. This is a railway corridor, with a narrow walkable landscape, no train service and no reconstruction of the towns. The distance from the Drohobycz yard centre is about 26.60 km to Stryj and 100.41 km to Lwów, counting the common approach twice. The actual train on the second leg would be a separate service.

Coordinates are geographic reference points and interpolated guide points, not engineering survey observations. The model uses a local metric projection anchored at Drohobycz. The opening curve accommodates the existing yard, taking up the geographic line near 49.338° N. The heights are a schematic profile following the drainage divides. The deck, width and piers at the Dniester are indicative. The terminal track beyond the Lwów platform is scenery and excluded from the mileage. Run node _tests/lemberg.mjs from sarnow to check distances and connection geometry.

### Drohobycz to Mikołajów

The service pattern follows the [Austrian State Railway tables effective 1 June 1885](https://jbc.bj.uj.edu.pl/Content/369160/PDF/NDIGCZAS016838_1886_001.pdf#page=50), checked against [Dziennik Polski, 1884](https://jbc.bj.uj.edu.pl/Content/102165/PDF/NDIGCZAS000043_1884_264.pdf#page=7) for Zawadów, Wolica and the distinction between stations and halts. The model takes the left bank of the Stryj and follows the corridor over the watershed by Gaje Wyżne and north from Wolica described in [Konta, p. 138](https://libsysdigi.library.uiuc.edu/oca/Books2008-06/geschichtedereis/geschichtedereis12aust/geschichtedereis12aust.pdf#page=148).

The first section uses approximate visual control points read from a [reproduction of the Austrian Spezialkarte, Zone 8, Col. XXIX, Drohobycz](https://www.etsy.com/listing/984503844/1903-map-of-the-drohobycz-region-galicia), advertised as 1903. This later sheet indicates the southward departure, the turn east towards Bolechowce and the series of bends towards Gaje Wyżne. Its small reproduction does not resolve individual turnouts. Curves farther east and north are interpolations, not surveyed track. The shared approach at Stryj represents the change of direction between the two journeys. The turnout location, Zawadów's identification with the Rajłów area, Wolica's placement about 2 km before Bilcze and the bridge position in the Rozwadów floodplain are estimates.

Station and line reference points from [Visicom, Gaje Wyżne](https://maps.visicom.ua/c/23.66302%2C49.30127%2C17/f/POI27UQU006?lang=en) and [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via Mapcarta — [Drohobycz](https://mapcarta.com/13764898), [Bolechowce](https://mapcarta.com/13769374), [Rajłów](https://mapcarta.com/13737184), [Nieżuchów](https://mapcarta.com/34975370), [Stryj II](https://mapcarta.com/34975342), [Stryj](https://mapcarta.com/34975320), [Uhersko](https://mapcarta.com/13727328), [Bilcze](https://mapcarta.com/13770002), [Piaseczna](https://mapcarta.com/13737648) and [Mikołajów](https://mapcarta.com/13746044). Modern route tables for [Stryj–Sambor](https://tr4.info/ukraine/section/35/39) and [Lwów–Stryj](https://tr4.info/ukraine/section/35/25) provide distance checks only. Additional modern stops have no passenger buildings in the 1885 reconstruction.

### Mikołajów to Lemberg

The route runs north-west out of Mikołajów, turns towards Szczerzec and bends east immediately beyond the town. It passes Pustomyty, swings west near Basiówka, then approaches Lemberg from the south-west. The approach curves north into the passenger station. The separate town halt and main Szczerzec station lie about 1.24 km apart.

The [Galician map of 1876](https://jgaliciabukovina.net/134947/map/galicia-1876) establishes the overall corridor. The [detail of the 1894 Galician map](https://i.etsystatic.com/11952460/r/il/d38421/3060440241/il_fullxfull.3060440241_canx.jpg) shows the pronounced deflection at Szczerzec and the two changes of direction by Pustomyty and west of Lemberg. A [later topographic detail of the western approach, 1904](https://lviv.vgorode.ua/img/forall/u/1218/14/1904-1.jpg) helps constrain the final bend. The later maps are used only for the general line of the railway. Neither the later station layout nor newer branches are implied.

The [June 1885 timetable](https://jbc.bj.uj.edu.pl/Content/369160/PDF/NDIGCZAS016838_1886_001.pdf#page=50) gives the stop sequence. The [1884 timetable, page 7](https://jbc.bj.uj.edu.pl/Content/102165/PDF/NDIGCZAS000043_1884_264.pdf#page=7) distinguishes minor halts and gives the following rounded distances from Lwów in reverse travel order, corroborated for the principal stations by the [illustrated railway guide](https://lib.smnh.org/books/obogi_oswald/przewodnik_ilustrowany/532025.pdf#page=52).

| Stop | Timetable km from Lwów | Location evidence |
|---|---:|---|
| Mikołajów | 45 | [Mykolaiv-Dnistrovskyi](https://mapcarta.com/13746044) |
| Drohowyże | 43 | Approximate, near [Drohovyzh](https://mapcarta.com/13764888) |
| Czerkasy | 36 | [Cherkasy-Lvivski](https://mapcarta.com/35174934) |
| Dmytrze | 32 | [Dmytre](https://mapcarta.com/35176180) |
| Miasto Szczerzec | 28 | Approximate, by the town, south of the main station |
| Szczerzec | 27 | [Shchyrets II](https://mapcarta.com/N392259630) |
| Pustomyty | 19 | Approximate, south of Glinna |
| Glinna–Nawarya | 16 | [Hlynna-Navariia](https://mapcarta.com/uk/N1468058044) |
| Basiówka | 12 | Approximate, south of [Obroshyn](https://mapcarta.com/uk/N1465702419) |
| Lwów | 0 | [Lviv main station precinct](https://mapcarta.com/N9543603568) |

Geographic checks use modern railway landmarks via Mapcarta, © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and GeoNames. No additional 1885 stops have been inferred from modern stations. The intermediate curves are reconstructed between anchors. Their exact radii and the sites of the historic platforms remain uncertain. The geographic control polygon measures about 43.5 km, compared with the published 45 km. Timetable figures are retained separately from geometric distances.
