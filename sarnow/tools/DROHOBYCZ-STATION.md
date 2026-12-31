# Drohobycz passenger station, 1885

The reconstruction represents the original Dniester Railway station. No measured ground plan, paint schedule or furniture inventory for the station in 1885 was identified.

## Building and site

Yo. Rotchniak, [The architecture of Drohobych railway station buildings](https://arch-studies.com.ua/web/uploads/pdf/AS_12_2_2026_28-42.pdf), Architectural Studies 12 (2), 2026, pp. 28–42, especially figs. 1–3, reproduces the earlier station and the 1911 project. The photograph dated 1915 is later than the scene. The Chyrów comparison helps interpret the gables and the proportions of the low central range between two-storey end pavilions.

The model retains the earlier 48 m frontage estimate and reduces the nominal depth from 15 to 12 m. These are working dimensions chosen for the bay spacing and internal circulation. The published 116.7 × 13.5 m dimensions describe the proposed combined passenger, office and residential building of 1911. Its 6.2 m platform dimension also belongs to the project. The simulation keeps the two-storey service building and three-storey staff house separate, following their relationship on the later plan. Their presence by 1885 is inferred.

## Rooms and finishes

[Dworce Kolejowe, Twierdza Przemyśl](https://www.twierdzaprzemysl.org/index.php?akction=Dworce_Kolejowe&menu=art) describes regional arrangements, including a shared first and second class room reached through third class, baggage handling, refreshments, ticket sales and telegraphy. The comparison informs circulation. In the model the third-class room opens off the booking hall and serves the inner salon. The parcels passage leads to the telegraph office. Visitors may enter this staff area for inspection.

The ticket grilles, patterned floor, timber benches, glazed screens, upholstered banquettes, marble-topped tables, crockery, telegraph equipment and colours are interpretive. The 1911 project cannot establish the earlier room divisions or the exact provision of refreshments.

## Railway ground

The side and island platforms and a crossing at rail level follow the site evidence discussed by Rotchniak. The low island, timber walk, five track alignments, turnouts, semaphore positions and allocation of the goods and oil traffic reconstruct a possible operating arrangement. No 1885 point diagram or daily consist is claimed. The walk passes beyond the locomotive to avoid crossing through parked stock.

The ground plan, map, route guidance and collision shapes use the booking hall origin in `src/stationPlan.js`. See also [Rolling stock](DROHOBYCZ-TRAIN.md). The route tests are in `_tests/station-rooms.mjs`, `_tests/drohobycz.mjs` and `_tests/train.mjs`.

## Staff rooms and service flats

The surviving evidence has three different dates. The walk is set in 1885. The later Drohobycz site drawing identifies the two ancillary buildings. The following comparisons supply a programme for rooms, but cannot establish which families occupied them or the position of the original stairs.

* **Station pavilions.** [The account of the Podgórze stations](https://podgorze.pl/poczatki-podgorskiej-kolei-krzemionki-plaszow-bonarka/) provides a Galician precedent for upper-floor railway accommodation. Grażyna Stojak reproduces and describes a later [Tarnobrzeg railway housing plan](https://www.journals.ur.edu.pl/galisim/article/download/5015/4206/22350#page=13), fig. 8, pp. 605–607. Its first floor assigns four rooms apiece to the stationmaster and deputy, with kitchens, entrance halls and privies. The proposed flats were 148.97 and 122.58 square metres. Our two pavilions are smaller and use adapted plans. Exterior timber stairs preserve separate household access without cutting through the ticket office or the waiting rooms.
* **Service building.** The Drohobycz project published by Rotchniak includes administrative and instructional functions. Here the duty and waybill offices, benches and instruction room occupy the lower floor, accounts and registers the upper floor. The desks, lamps, document cases and ledgers illustrate their use.
* **Staff house.** The Tarnobrzeg schedule includes a 38.75 square metre room and kitchen for a service employee, larger flats for senior staff and four households on the second floor. The model adapts this range of dwellings to the detached house, with four modest homes below, two larger family flats in the middle and four smaller homes above. The tenancies, colours, stoves, washstands, sewing things, bedding and tableware are illustrative. The regional comparison does not document ten separate households here.

Visitors may walk into private quarters for inspection. The two detached buildings have doors facing one another across the forecourt. The station stairs start at the short ends on the forecourt side. The vertical datum, map footprints and stair connections are in `src/railFloors.js`. The automated walks and saved positions are checked in `_tests/rail-floors.mjs`.

## Telegraph lines

The [Słownik geograficzny entry for Drohobycz](https://wikisource.org/wiki/Słownik_geograficzny_Królestwa_Polskiego/Drohobycz) records a government post and telegraph office. The Lisznia alignment and the number of circuits are conjectural. The white porcelain fittings follow [an Austrian double-bell insulator of 1862](https://onlinesammlung.museumsstiftung.de/detail/collection/a935e741-4cd6-4c99-8eb4-861bc0c97d3c). [Meyers](https://de.wikisource.org/wiki/MKL1888:Telegraph) gives 12–15 cm crown diameters and 2.5–5 mm iron wire. The model uses 13.6 cm crowns and renders the wire at 8 mm for visibility.

## Passenger canopy and working yards

Rotchniak, p. 31, fig. 1b, shows the earlier building with the end pavilions exposed on the platform side. The reconstruction confines the canopy to the lower range between them. Its span, post spacing, bell and the colours of the joinery remain estimates. The booking-office notice takes its route and classes from the [May 1881 Dniester timetable](https://jbc.bj.uj.edu.pl/Content/70711/PDF/DIGCZAS002027_1881_111.pdf#page=6). It gives no departure time, since the timetable predates the walk by four years.

Figure 2 records several small structures north of the old station before the proposed rebuilding. It cannot establish the purpose or construction date of each. The lamp room, permanent-way tool room and fuel store represent plausible railway work in three detached buildings. From the entrance, turn left along the forecourt, passing the lamp room before the service building and the other two beyond it. The hand pump, watering trough, hitching rail and planted margins are conjectural. The goods-stage heights, sliding doors, loads and details of the water tower likewise illustrate railway practice without claiming an 1885 survey.
