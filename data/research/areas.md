# Neighbourhoods (mohallas) for the map layer

Data: `src/areas.js`. Looked up 26 Dec 2026. Position = ((lon - 84.06326) * 101750, (24.03966 - lat) * 110850), in metres.

**No official mohalla polygons or ward-to-mohalla list was found.** All borders are drawn by hand along roads, the railway and the river so that they hold the evidence points. Confidence is about the name and rough position, never the exact border.

## Sources
- [OSM] `data/raw/osm.json`: place nodes (most imported from the GNS gazetteer, so old names and rough positions) and road names. (c) OpenStreetMap contributors.
- [P] `data/raw/place.geojson`: free-text addresses. Several pins sit at default points (1384,-947 and 1746,-1718 above all) and were ignored.
- [G] Google Maps viewed as an ordinary viewer: names and pin or label positions noted by hand. No images or polygons kept. Label positions read off the screen are good to some tens of metres.
- [N1] https://www.prabhatkhabar.com/state/jharkhand/palamu/water-crisis-hits-dryzone-area/amp : Pahari Mohalla, Abadganj and Hamidganj are named; Pahari Mohalla lies on the Koel bank.
- [N2] https://www.prabhatkhabar.com/state/jharkhand/palamu/lakhs-stolen-from-a-railway-employees-house-in-broad-daylight-in-palamu : Nai Mohalla, City police station area.
- [N3] https://www.prabhatkhabar.com/palamu/dirty-nallahs-polluting-koel-river-in-palamau-jharkhand-mtj : search extract only (the page now returns 410). Drains of Kasab Mohalla, Muslim Nagar, Pahari and Sudna reach the Koel.
- [N4] https://www.prabhatkhabar.com/state/jharkhand/palamu/not-enough-water-supply-even-through-digging-of-channel : search extract only. Names Abadganj, Chhotki and Barki Bairiya, Nimiya, Pahari, Bank Colony, Kandu Mohalla.

## The two names to resolve
- **"Sandhipuri" = Shantipuri (शांतिपुरी).** [G] Shantipuri Rd / शांतिपुरी मार्ग at 494,-1184, leaving Police Line Road near 268,-1073. [P] agrees: Gautam General Store, "Shantipuri Rd, near Mother Teresa" (616,-970) and Masoom Art Group, "Police Line Road, near Shantipuri Rd" (330,-1076). It lies next to Police Line, which fits the order in which it was named. No place called Sandhipuri was found.
- **"Pahadi Mohalla" = Pahari Mohalla (पहाड़ी मोहल्ला), on the Koel bank in the north-west of the old town.** [G] Karbala Pahari Muhalla (-870,-740), "Pahari Mohalla Hussain Nagar" (-745,-898), Noori Masjid (-840,-597); a Wikipedia-derived page seen in search extracts gives Noori Masjid's address as Pahari Mohalla; [N1]. It is NOT the area of Pahari Mandir in Redma (1657,188), 2.5 km east.

## Areas
| Area | Conf. | Evidence |
|---|---|---|
| Bazaar | fair | `suburbs` in world.json; Panch Muhan, Main Bazar and SBI Bazar Branch addresses [P] |
| Amla Toli | fair | [G] address pin -338,-130; [P] -213,-208, -212,-220, -228,-297 |
| Mali Mohalla | fair | Mali Muhalla Rd [G]; [P] -566,-138, -554,-119 |
| Muslim Nagar (Kasai Mohalla) | good | [G] -682,-180; [OSM] Kasaitola -651,-213; [N3] |
| Pahari Mohalla | good | see above; [OSM] Dhangartola -649,-615 falls inside |
| Kund Mohalla | good | [OSM] road Kund Mohalla -364,-353 to -524,-672; [G] pin -117,-826; [P] -454,-650. Conflict below |
| Nawahata | fair | [P] St Mariam's / SAHA -222,348, LBS school -247,395; [G] St Mariam's Nawahata branch -335,225 |
| Hamidganj | good | [G] -162,-1125; [OSM] -202,-924; [P] -79,-1624, -227,-1189, -15,-567; [N1] |
| Police Line | good | spot 174,-836; [G] Police Line 148,-731, stadium 182,-1117 |
| Shantipuri | good | see above |
| Azad Nagar | guess | [P] Grill Inn, "Azad Nagar police line, Sudna" 205,-1872. A second address is at 913,-1827, and [G] has a different Azad Nagar at 2091,-1441 |
| Sudna | good | [OSM] 890,-1426 and road "sudna muslim mohalla"; [G] label 900,-1828; many [P] on Gayatri Mandir Rd and Police Line Rd |
| Bairiya | good | Bairiya Chowk; [G] 1783,-2174, Adarsh Nagar Bairiya 1648,-1898; [P] |
| Housing Colony | fair | [G] label about 1951,-1875; [P] field 1621,-1407 |
| Tripathi Colony | fair | [G] label about 1545,-1269 |
| Kashi Nagar | guess | [P] two addresses, 1449,-894 and 1383,-893 |
| Jailhata | good | Jailhata Chowk; [G] Jail Hata Rd 519,-367; many [P] |
| Sarvodaya Nagar | fair | [G] 707,-236. Conflict below |
| Kachahri | fair | court, Collectorate, Kachahri Chowk, Kutchery Road [P], post office name "Daltonganj Kutchary" |
| Abadganj | good | [G] 1048,-355; [OSM] Abatganj 953,-369; [P]; [N1] |
| Nawatoli | good | [G] 432,835; many [P], e.g. 483,673, 80,714, 538,986 |
| Nai Mohalla | fair | [G] 800,717; [N2] for the name |
| Belwatika | good | Belwatika Chowk; [OSM] 921,1076; [G] label about 1058,956; many [P] |
| Kandu Mohalla | good | [G] 1051,1590 and Sharma Gali 1227,1416; Jyoti ITI 1150,1679 [P]; [N4] |
| Redma | good | Redma Chowk; [OSM] Rerma 1881,276; many [P] |
| South Redma | fair | [P] South Redma and "2 No. Town" addresses; [G] Rerma label about 2241,1716; [OSM] Hurhurkatola 1511,667 |
| North Redma | fair | [G] label about 3031,712; [P] 1393,321, 2219,888 |
| Janakpuri | fair | [G] label about 1784,-125; [P] Janakpuri Mandir addresses |
| Baralota | good | [P] 2408,-13, 2672,-109, 3132,-347; [G] pin beyond the map edge to the east. Conflict below |
| Shahpur | good | [OSM] -912,934; Vivekanand Chowk; [G] label; [P] |
| Semartand | fair | [G] label about -43,1992; [P] "Semartand, PO Shahpur" |

## Conflicts
- **Kund:** the OSM/GNS node Kund (-16,-1357) lies about 520 m north of the area drawn, inside Hamidganj. The road name, a clinic address and the Google pin agree with each other, so they were followed.
- **Baralota:** the OSM/GNS node (1769,-56) falls in Janakpuri as drawn, about 300 m west of the Baralota area. Addresses and Google put Baralota further east on Panki Road.
- **Sarvodaya Nagar:** Google puts it by the railway east of Jail Hata Road; [P] puts Circuit House, Sarvodaya Nagar at 301,-907, inside Police Line. The name may cover a wider area around Jail Hata Road.
- **Kandu Mohalla:** a Kandu Mohalla Devi Mandap (1048,958) stands inside Belwatika, so the two probably mix there.
- **North and South Redma:** addresses on the highway use both names; the highway is used as the border.
- **Small misfits:** Dr Lal PathLabs, "Hamid Ganj, Sahitya Samaj Road" (10,-508), falls 43 m inside Jailhata; Madhu Sweets, Station Road, Belwatika (953,479), falls 5 m outside Belwatika.

## Left out or unplaced
- Chamartola: only one old gazetteer node (-437,112), inside Mali Mohalla as drawn. It is a caste-based name and no current use was found.
- Dhobi Mohalla: one address with an unreliable pin (113,212).
- Railway Colony: one weak pin (1122,726), no extent found.
- Rahat Nagar: one shop name (-739,-1441), inside Hamidganj as drawn. Gayatri Nagar: pins disagree; kept as another name under Sudna.
- Chhotki and Barki Bairiya: named in the news only. Bank Colony (476,-2588), Nimiya and Ganpati Nagar: north of the playable map. Kamla Nagar and Ram Nagar: east of it.
- The block between Kachahri, Nawatoli, Nai Mohalla and Station Road (university, Catholic church) has no area: no mohalla name could be tied to it.
