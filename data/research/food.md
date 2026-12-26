# Food, hotels, halls and shops: notes (looked up 26 Dec 2026)

Data: `food.json`, 45 entries, 28 marked `model: 1`. Facts only; no images saved. Colours and floor counts are by eye.

## Names the user gave
- **"Lajj" = Lazeez Restaurant (लज़ीज़), Panch Muhan.** About 95% sure: spoken "la-jeez", 1,900+ Google ratings, by far the best-known restaurant found. Searches found no Lajiz, Lajawab or Taj in town. It is at x -207.6, z -57.6, about 18 m north of the present pin. In June 2026 most of its old maroon fascia says NAWAB PARKER; LAZEEZ is on the brown right end and down a pillar.
- **"Palamu Palace": no hotel, hall or restaurant of that name found** (web, Google Maps in English and Hindi, open data). Similar names that exist: Pink Palace market, Hotel Pooja Palace, Shanti Palace, Hotel Crystal Palace (Shahpur). The open-data pin "Palamu_meri_jaan", kind "palace" (-147, 244), looks like a social-media page, not a building.

## Existing pins in world.json that are wrong
| Place | Pin now | Should be |
|---|---|---|
| Citi Style | 1369, 97 | -156, -26 |
| Hotel Grand Jayshree | 2591, -92 | 1068, 205 |
| Pizza King | 1150, -150 | -471, -157 (Arhat Road) |
| The Urban Restaurant | 126, -1453 | 299, -1398 |
| SPOT ON 44015 Hotel Manas | 1446, 206 | duplicate of Hotel Manas (-293, -49); its address is Panch Muhan |
| Vishal Mega Mart | 1482, 736 | 1539, 726 |
| Satkar Bhawan | 1384, -316 | 1401, -366 |
| Style Baazar | -183, -21 | about -142, -35 |

Overture also puts Celebration Banquet Hall at (61, -1066); its gate is really at (69, -690).

## Already pinned, repeated here because they deserve a model or a better position
Lazeez, Citi Style, Style Baazar, RDS, Jyotilok, Sukrit, Shivaay Blue, Vishal, Domino's, Reliance Smart, V-Mart, Satkar Bhawan, Galaxy Inn, Grand Jayshree, Urban, Manas, Pizza King, Bandhan.

## Ambiguous
- **Citi Style / Style Baazar**: Google's pins put Style Baazar west of Citi Style, but a 2021 street panorama shows it directly north-east, sharing a wall. The panorama was followed (Hotel Diamond shows in the right direction in it). Both looks date from 2021.
- **Reliance SMART**: the pin is behind a cream shop row; front known from a listing photo only.
- **Hotel Crystal Palace**: June 2026 Street View shows a hospital board at the pin. Probably refitted later.
- **Shree Hanuman Misthan Bhandar**: right building group, exact shutter uncertain.
- **Citykart**: not visible from either lane by the pin; position is a guess from the address.
- **Shivaay Blue**: exterior from a Jan 2022 panorama. **Shree Radhe Radhe**: from 2022.
- Entries with `seen: false` have a position only, no look.

## Left out
Madhuban Sweets (Google says permanently closed), Kinara Restaurant (listed on Yappe, no position found), Samriddhi Marriage Hall (pin in the market, address in Chainpur), Hotel Chandra Residency (nothing at its pin, 24.0614,84.0752), Hotel Blue Bird (north of the map edge), Marwadi Sweets, Mithai Vatika and Koyal Restaurant at Redma (few reviews or rough position).

## Sources
Overture `data/raw/place.geojson`; Google Maps and Street View, viewed as an ordinary visitor; yappe.in pages for Lazeez and Hotel RDS; web searches.
