# Landmarks research, 26 Dec 2026

Facts for modelling by hand. No Google images were saved, traced or copied. The list itself is in `landmarks.json`.
`seen: true` means a Street View scene or a visitor photo of the place was looked at. Colours are judged by eye.
Game position: x = (lon - 84.06326) * 101750, z = (24.03966 - lat) * 110850.

## Palamu Palace

No building listed under the exact name "Palamu Palace" was found. A Google Maps search for it near the town returns **Shahpur Fort first, Palamu Fort second**, then hotels with "Palace" in the name.

**Best fit inside the game: Shahpur Fort (शाहपुर किला)**, confidence fair.
- 24.02982, 84.05609, game (-730, 1091). Already in the game in the right spot, with the wrong look.
- Road from Chhahmuhan: 1.8 km, about 5 minutes. South on NH 39 past Sadik Manzil Chowk, over the Koel bridge; the fort is on the right (north-west) side.
- History: a Chero building on the west bank of the Koel facing the town, dated to the 17th or 18th century. Sources disagree on the builder: Raja Gopal Rai (18th century), Medini Rai, or his descendants. One search summary calls it a palace built by Gopal Rai. The pages behind these claims could not be opened (one had expired security, one showed only a headline list), so they rest on search summaries.
- Look: see the JSON entry.

**Second reading: the Palamu Forts near Betla**, outside the map.
- New Fort 23.89492, 84.22969; Old Fort about 23.8955, 84.2361.
- Road from Chhahmuhan: 28.4 km, about 47 minutes by NH 39 towards Betla (Google directions). The Latehar district site says about 28 km; Wikipedia says about 20 km, which is closer to the straight line.
- History: the Old Fort on the plain is older than the Cheros by most accounts and was strengthened by Raja Medini Rai (ruled 1658 to 1674). The New Fort on the hill was begun about 1673 by Medini Rai, or by his son Pratap Rai according to some historians, and never finished. The British took both in 1771.
- Look: Nagpuri Gate of the New Fort (JSON). Old Fort: rectangle about 250 by 150 yards, walls about 25 ft, a ruined palace and a brick mosque with three domes (Live History India). The Old Fort was not looked at here.

What the user meant by the phrase is still a guess. A ride to Shahpur Fort works on the present map; the Betla forts would need a travel cut or a separate scene.

## Position fixes
- **YSNM College**: game (99, 96), real about (533, 228). Google and Overture agree; OpenStreetMap has the old point. The Overture note "DC Palamu Residence" (183, 154) lies near the point the game now uses.
- **Bus Stand**: game (23, -92), real about (187, -71), across from Fashion City. A second stand entry beside it is marked permanently closed.
- **Pahari Mandir**: game (1657, 188) comes from one Overture point. Street View there shows a lane with house gates and no temple. No better point was found. Pahari Mohalla itself is in the north-west, near (-870, -740).
- The other existing landmarks checked are within about 50 m.

## Ambiguities
- The first photo on the Shahpur Fort listing (an arched gate with blue tiles) looks the same as the Nagpuri Gate at Palamu New Fort. It was not used for Shahpur.
- The Sadar Hospital listing shows a pale-blue five-storey medical college campus. It does not match the old in-town compound, so the look of the hospital's main building is still open.
- Catholic church: pink in a 2022 photo, bright blue from the road in June 2026. Use blue.
- Madina Masjid minarets: the photo was posted by a minaret maker. Street front not seen.
- Jama Masjid: the arcade is from a visitor photo; that the battlemented street wall belongs to it is inferred.
- Birsa Munda statue: a November 2025 news report puts a full-length statue at the railway station chowk. It was not found in Street View. The statue that was seen is at Birsa Chowk, Shahpur.
- Hospital Chowk also carries the map label Shahid Bhagat Singh Chowk. No statue was checked there.
- Navatoli Chowk is labelled near (486, 642), read by eye.
- Ambedkar: the statue is in the park. No junction named Ambedkar Chowk was found in town.
- Subhash Chowk, Hamidganj: weak listing, no statue seen.
- Cinemas: only the old Mohan Cinema was found, already replaced by Fashion City in the game.
- Not looked at: Digambar Jain Mandir, Head Post Office, Civil Court interior, water works, ghats.

## Sources
- Project files: `data/raw/osm.json`, `data/raw/place.geojson`, `data/street-notes.md`, `public/world.json`
- Google Maps listings, visitor photos, directions and Street View, viewed only
- https://en.wikipedia.org/wiki/Palamu_fort
- https://en.wikipedia.org/wiki/Shahpur,_Jharkhand
- https://latehar.nic.in/tourist-place/palamu-fort/
- https://palamu.nic.in/history/
- https://www.livehistoryindia.com/story/photo-essays/the-twin-forts-of-palamau/
- https://www.dailypioneer.com/2019/sunday-edition/palamu-forts--a-fading-heritage.html
- https://thejharkhandstory.co.in/jharkhand-news-150th-birth-anniversary-of-bhagwan-birsa-munda-celebrated-in-daltonganj
- https://lagatar24.com/palamu-congress-demands-renovation-of-gandhi-smiriti-bhavan-in-daltonganj
- Search summaries only, page not readable: jharkhandculture.com/node/115 and the 2014 Daily Pioneer piece on Shahpur Fort
