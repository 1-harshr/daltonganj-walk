# Daltonganj Walk

A walkable 3D Daltonganj (Medininagar, Jharkhand) in the browser, built on the real street map.

Play it: https://1-harshr.github.io/daltonganj-walk/ (about 35 MB to load; best on a computer)

An unofficial fan project. Shop, hotel and brand names appear only because they stand on the real streets; none of them made or endorsed this game.

    npm install
    npm run dev      # http://localhost:5199
    npm run build    # static site in dist/
    npm test         # plays the game in headless Chrome (dev server must be running)

**Real:** road layout, about 31,500 building outlines, railway, river, bridges, ponds, and 300-odd shop and place names, all from open map data.
**Modelled from the real street:** Chhahmuhan (clock tower, curved-balcony market, Hanuman temple, sellers), Panch Muhan boards, Fashion City on the old Mohan Cinema plot, Old Bus Stand Road, NH 39 east of the chowk, the station shops, Redma Chowk (M Baazar, Archana Hotel, ESAF Bank, Lalita Shree, 1-India, Trends, the road to Kundan Medical Hall), Kali Mandir, Vishnu Mandir, the Sadar Hospital wall and water tank, the court, the police station and Shivaji Ground walls. These are my own models made from plain written facts in `data/street-notes.md` (who stands where, floors, colours, signs). No map photos or textures are used. Where a building on the map did not clearly match one seen on the street, the closest one was used. The pink temple at Hospital Chowk is assumed to be the Shani Mandir. The hospital building itself is invented: only its road side could be seen. Wording on the hospital wall notices is made up.

**Named places (`src/spots.js`):** Sattar Seth, Kanni Ram, Sahitya Samaj, Kachahri, Jailhata, Sadik, Bairiya and Belwatika chowks; Police Line, Machhli Bazar, Sabzi Market, Arhat Road, Marine Drive, both overbridges, Hotel Nirvana, Shani, Beni and Chitragupt temples, the hospital gate and the Golghar. The facts are in `data/street-notes.md`. Map search also knows common spellings (Satarset, Masli, Belvatica, Baria, Sunny Mandir).

**Town landmarks (`src/town.js`):** Town Hall, Nagar Bhawan, Union and CNI churches, Catholic church, Jama, Hera and Madina masjids, Namdhari Gurudwara, Karbala, Ambedkar Park, Police Line Stadium, Birsa Chowk, the Collectorate, Commissioner's office, town police station, bus stand, YSNM and GLA colleges and four schools.

**Food, hotels and big shops (`src/food.js`):** 26 fronts, among them Lazeez, Jinwaram, Sukrit, Jyotilok, RDS, Shivaay Blue, Galaxy Inn, River View, H.M. Resort, Domino's, Citi Style, V-Mart and Vishal Mega Mart. Another 15 places are pins only.

**Areas (`src/areas.js`):** 31 neighbourhoods drawn as a map layer. No official ward map was found, so the borders are approximate: they follow roads, rail and water around the known name points. Facts, sources and doubts for all of this are in `data/research/`.

**Not confirmed in the new places:** Citi Style and Style Baazar (seen in 2021 imagery), Reliance SMART, Crystal Palace and the exact Hanuman Misthan shutter; which way YSNM College faces; and any pin listed as position only.

**Not confirmed there:** the fish trays at Machhli Bazar, the exact form of the Sankat Mochan shrine and the Police Line gate, and the positions of small stalls.

**Invented or approximate:** all other building heights, colours and styles, the filler buildings, yards and lane walls, and most small stalls and advert boards. The fort and school follow the general look of the real ones; landmarks not named above are invented. Also approximate: flat terrain; the park position; the 12 shops you can enter and the generic signboards. Some open-data pins may be misplaced.

`tools/build_world.py` turns `data/raw/` into `public/world.json` (needs Python with shapely and numpy; the raw map downloads are not in this repository).
Handy URLs: `?x=&z=&yaw=` start point, `?t=19.5` time, `?w=rain|fog`, `?at=station`, `?q=low|medium|high`.

Code: `world.js` streets and buildings, `landmarks.js`, `real.js` real corners and shops (edit `LOOK` and `SHOPS` at the top to correct a building or add a shop), `yards.js` yards and weeds, `story.js` the six stories, `life.js` people, traffic, animals, train, trees, `env.js` sky and weather, `interiors.js` shops, `signs.js` signboards, `audio.js`, `ui.js`, `roads.js` road types (dividers, stalls, drains, lane walls, roadside trees), `physics.js` Rapier physics, driving and damage, `rig.js` the animated player, `police.js` wanted level and chases, `fx.js` smoke, tyre marks and night lights, `main.js` player and rules.
