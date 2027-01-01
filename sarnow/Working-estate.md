# Sarnów · Working estate, 1885

Use the existing map stops and approach the entrances on foot. At Farm labourers’ houses, each range has four separate homes. The seasonal bunkhouses stand behind the northern pair. The archive and coach house face the administration yard. The distillery precinct includes the boiler house, fodder store, cooperage storage and staff dwellings. Visit the Seasonal brickworks, Wólka butter room, Forester’s house and Lake fishery for the other working interiors.

These arrangements are reconstructions. Furnishings and machinery are static. The windows have painted panes. No new floor plans or atlas plates are included.

From sarnow with Node 24 run the following checks.

    node _tests/workingRooms.mjs
    node _tests/economyWorks.mjs
    node _tests/workingOrchard.mjs

The checks cover entrances, furniture footprints, grade changes, estate approaches and geometry generation. The orchard test checks the apple row against the family dwellings. For visual checks, visit the houses and workshops in heavy rain in both Detailed and Software 3D. The doorway should open on approach and rain should cease under cover.

## Demesne and outfarms

The 500 ha home farm and seven subordinate holdings retain 2,280 ha between them. From Home farm take the cart road beyond the granary to Stock court and Harvest court. On foot, the cross passages open into the stables, barns and workshops. The principal granary has a stair at the end of the weighing aisle. The two additional four-family houses and seasonal dormitory bring the main settlement to forty family units and sixty communal beds.

| Holding | New map stop | Workhorses | Oxen | Additional family units |
|---|---|---:|---:|---:|
| Sarnów | Stock court, Harvest court, Farm bunkhouse | 36 | 20 | 8 |
| North-west | Upper threshing lane | 18 | 8 | 8 |
| Zalesie | Sheepfold | 16 | 12 | 16 |
| Bereźnica | Brook granary | 16 | 10 | 16 |
| Oak Wood | Woodland piggery | 8 | 10 | 12 |
| Wólka Sarnowska | Dairy court | 10 | 6 | 16 |
| Upper Wood | Timber teams | 8 | 16 | 12 |
| Long Fields | Great threshing yard | 28 | 14 | 24 |

Figures describe the capacity of the new ranges. The palace stud, existing cottage lanes and farm managers’ households are separate. The walk draws nearby animals in pens and standings within the shared livestock budget. Night and severe weather empty the turnouts.

Run `node --test _tests/farm-courts.mjs _tests/court-homes.mjs _tests/husbandry.mjs` to check capacities, thresholds, mapped routes, grades and livestock.
