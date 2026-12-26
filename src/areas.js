/**
 * Neighbourhoods (mohallas) of Daltonganj, for the map layer. Game metres, ring = [x,z, x,z, ...].
 * No official mohalla polygons were found. These borders are APPROXIMATE and drawn by hand along roads, the
 * railway and the river so that they hold the evidence points: OSM place nodes and road names, addresses in the
 * open places data, and names and positions noted as facts from public maps and news. No map polygon is copied.
 * conf is about name and position, not the exact border. Evidence: data/research/areas.md
 */
export const AREAS = [
  // Old town, west of the main road
  { k: 'bazaar', en: 'Bazaar', hi: 'बाज़ार', aka: 'Main Bazar Bazaar Panch Muhan Zila School', x: -180, z: 60, conf: 'fair',
    ring: [19,-10, -107,-162, -235,-87, -338,-80, -410,-150, -400,0, -400,194, -300,165, -116,200, 109,173] },
  { k: 'amlatoli', en: 'Amla Toli', hi: 'अमला टोली', aka: 'Amlatoli Amltoli', x: -270, z: -215, conf: 'fair',
    ring: [-107,-162, -152,-224, -238,-351, -368,-348, -474,-281, -410,-150, -338,-80, -235,-87] },
  { k: 'malimohalla', en: 'Mali Mohalla', hi: 'माली मोहल्ला', aka: 'Mali Muhalla Lal Kotha', x: -505, z: 0, conf: 'fair',
    ring: [-474,-281, -410,-150, -400,0, -400,194, -526,230, -619,83, -600,-60, -590,-210] },
  { k: 'muslimnagar', en: 'Muslim Nagar', hi: 'मुस्लिम नगर', aka: '', x: -690, z: -260, conf: 'good',
    ring: [-474,-281, -590,-210, -600,-60, -619,83, -703,-34, -768,-143, -842,-248, -900,-404, -560,-450] },
  { k: 'pahari', en: 'Pahari Mohalla', hi: 'पहाड़ी मोहल्ला', aka: 'Pahadi Mohalla Pahari Muhalla Hussain Nagar', x: -780, z: -750, conf: 'good',
    ring: [-560,-450, -575,-640, -480,-860, -520,-1000, -843,-1143, -1005,-868, -1003,-714, -954,-561, -900,-404] },
  { k: 'kund', en: 'Kund Mohalla', hi: 'कुंड मोहल्ला', aka: 'Kund Muhalla Sadar Hospital', x: -350, z: -600, conf: 'good',
    ring: [-238,-351, -368,-348, -474,-281, -560,-450, -575,-640, -480,-860, -300,-830, -60,-840, -90,-640, -141,-511, -226,-440, -242,-407] },
  { k: 'nawahata', en: 'Nawahata', hi: 'नवाहाता', aka: 'Nava Hata Nawa Hata Shivaji Ground', x: -150, z: 390, conf: 'fair',
    ring: [109,173, -116,200, -300,165, -400,194, -526,230, -328,434, -153,566, -86,641, 133,481, 258,423, 170,305] },

  // North
  { k: 'hamidganj', en: 'Hamidganj', hi: 'हमीदगंज', aka: 'Hameedganj Hamid Ganj Shikshak Colony Chairman Road', x: -200, z: -1100, conf: 'good',
    ring: [-14,-544, -141,-511, -90,-640, -60,-840, -300,-830, -480,-860, -520,-1000, -843,-1143, -795,-1238, -748,-1626, -50,-1680, 336,-1544, 306,-1400, 271,-1243, 250,-1152, 150,-1165, 80,-1100, 40,-910, 60,-800, 81,-678] },
  { k: 'policeline', en: 'Police Line', hi: 'पुलिस लाइन', aka: 'Police Lines Police Kendra Circuit House', x: 330, z: -860, conf: 'good',
    ring: [81,-678, 300,-690, 670,-800, 657,-905, 560,-930, 450,-1010, 234,-1073, 250,-1152, 150,-1165, 80,-1100, 40,-910, 60,-800] },
  { k: 'shantipuri', en: 'Shantipuri', hi: 'शांतिपुरी', aka: 'Sandhipuri Shanti Puri Santipuri', x: 460, z: -1200, conf: 'good',
    ring: [234,-1073, 450,-1010, 560,-930, 657,-905, 643,-1097, 637,-1285, 639,-1400, 306,-1400, 271,-1243, 250,-1152] },
  { k: 'azadnagar', en: 'Azad Nagar', hi: 'आज़ाद नगर', aka: 'Azadnagar Police Line Road', x: 170, z: -1850, conf: 'guess',
    ring: [336,-1544, 368,-1699, 444,-2053, 100,-2100, -150,-1900, -50,-1680] },
  { k: 'sudna', en: 'Sudna', hi: 'सुदना', aka: 'Sudana Gayatri Nagar Gayatri Mandir Road', x: 900, z: -1550, conf: 'good',
    ring: [670,-800, 1000,-830, 1381,-880, 1382,-1030, 1388,-1406, 1391,-1803, 1378,-1923, 1120,-1980, 950,-2130, 950,-2250, 481,-2238, 444,-2053, 368,-1699, 336,-1544, 306,-1400, 639,-1400, 637,-1285, 643,-1097, 657,-905] },
  { k: 'bairiya', en: 'Bairiya', hi: 'बैरिया', aka: 'Baria Bairya Beria Adarsh Nagar', x: 1500, z: -2180, conf: 'good',
    ring: [1378,-1923, 1120,-1980, 950,-2130, 950,-2250, 960,-2490, 1700,-2490, 1960,-2250, 1960,-2050, 1750,-1850, 1560,-1850] },
  { k: 'housing', en: 'Housing Colony', hi: 'हाउसिंग कॉलोनी', aka: 'Housing Board Colony', x: 1800, z: -1650, conf: 'fair',
    ring: [1378,-1923, 1560,-1850, 1750,-1850, 1960,-2050, 2250,-2050, 2250,-1550, 1980,-1340, 1600,-1390, 1388,-1406, 1391,-1803] },
  { k: 'tripathi', en: 'Tripathi Colony', hi: 'त्रिपाठी कॉलोनी', aka: 'Tripathy Colony', x: 1660, z: -1200, conf: 'fair',
    ring: [1388,-1406, 1600,-1390, 1980,-1340, 1960,-1050, 1650,-1000, 1382,-1030] },
  { k: 'kashinagar', en: 'Kashi Nagar', hi: 'काशी नगर', aka: 'Kasi Nagari Kashinagar', x: 1510, z: -890, conf: 'guess',
    ring: [1382,-1030, 1650,-1000, 1680,-880, 1650,-760, 1380,-756, 1381,-880] },

  // Middle
  { k: 'jailhata', en: 'Jailhata', hi: 'जेलहाता', aka: 'Jail Hata Jelhata Bus Stand', x: 290, z: -430, conf: 'good',
    ring: [19,-10, -107,-162, -152,-224, -238,-351, -242,-407, -226,-440, -141,-511, -14,-544, 81,-678, 300,-690, 670,-800, 677,-748, 661,-681, 550,-414, 455,-269, 229,-160, 164,-114] },
  { k: 'sarvodaya', en: 'Sarvodaya Nagar', hi: 'सर्वोदय नगर', aka: 'Sarvoday Nagar', x: 670, z: -260, conf: 'fair',
    ring: [455,-269, 550,-414, 661,-681, 677,-748, 711,-560, 758,-376, 808,-207, 877,-10, 640,-90] },
  { k: 'kachahri', en: 'Kachahri', hi: 'कचहरी', aka: 'Kutchery Kutchary Court Collectorate', x: 420, z: 180, conf: 'fair',
    ring: [19,-10, 164,-114, 229,-160, 455,-269, 640,-90, 877,-10, 930,120, 965,222, 854,220, 679,211, 572,268, 389,356, 258,423, 170,305, 109,173] },
  { k: 'abadganj', en: 'Abadganj', hi: 'आबादगंज', aka: 'Aabadganj Abatganj Ward 16', x: 1060, z: -400, conf: 'good',
    ring: [670,-800, 1000,-830, 1381,-880, 1380,-756, 1377,-468, 1374,-60, 1200,80, 930,120, 877,-10, 808,-207, 758,-376, 711,-560, 677,-748] },

  // South
  { k: 'nawatoli', en: 'Nawatoli', hi: 'नावाटोली', aka: 'Nava Toli Navatoli Naya Toli', x: 330, z: 740, conf: 'good',
    ring: [258,423, 133,481, -86,641, -11,707, 136,827, 260,974, 364,1001, 513,1120, 681,834, 482,652, 311,485] },
  { k: 'naimohalla', en: 'Nai Mohalla', hi: 'नई मोहल्ला', aka: 'New Muhalla Naya Mohalla New Mohalla', x: 790, z: 690, conf: 'fair',
    ring: [482,652, 681,834, 823,948, 850,913, 896,803, 1027,707, 947,483, 700,480] },
  { k: 'belwatika', en: 'Belwatika', hi: 'बेलवाटिका', aka: 'Belwatikar Belvatika Station Road', x: 960, z: 1060, conf: 'good',
    ring: [681,834, 823,948, 850,913, 896,803, 1027,707, 947,483, 1063,516, 1220,903, 1348,1254, 1150,1290, 900,1290, 655,1300, 621,1223, 513,1120] },
  { k: 'kandu', en: 'Kandu Mohalla', hi: 'कांदू मोहल्ला', aka: 'Kandu Muhalla Jyoti ITI', x: 1190, z: 1570, conf: 'good',
    ring: [655,1300, 900,1290, 1150,1290, 1348,1254, 1408,1396, 1473,1506, 1733,1837, 1400,1850, 1121,1791, 950,1529, 810,1395] },

  // East of the railway
  { k: 'redma', en: 'Redma', hi: 'रेड़मा', aka: 'Rerma Redma Chowk', x: 1610, z: 270, conf: 'good',
    ring: [930,120, 1200,80, 1374,-60, 1600,-20, 1850,25, 2046,58, 1835,585, 1567,472, 1424,410, 1371,382, 1034,430, 965,222] },
  { k: 'southredma', en: 'South Redma', hi: 'दक्षिणी रेड़मा', aka: '2 No Town Do Number Town Rerma Hurhurka Tola', x: 1800, z: 1150, conf: 'fair',
    ring: [1034,430, 1371,382, 1424,410, 1567,472, 1835,585, 2146,836, 2709,1279, 2857,1395, 2700,1900, 1961,2145, 1733,1837, 1473,1506, 1408,1396, 1348,1254, 1220,903, 1063,516] },
  { k: 'northredma', en: 'North Redma', hi: 'उत्तरी रेड़मा', aka: 'North Rerma', x: 2720, z: 700, conf: 'fair',
    ring: [2046,58, 2400,230, 2800,150, 3138,200, 3138,1600, 2857,1395, 2709,1279, 2146,836, 1835,585] },
  { k: 'janakpuri', en: 'Janakpuri', hi: 'जनकपुरी', aka: 'Janak Puri Ayodhya Nagar', x: 1760, z: -250, conf: 'fair',
    ring: [1377,-468, 1700,-560, 2200,-420, 2046,58, 1850,25, 1600,-20, 1374,-60] },
  { k: 'baralota', en: 'Baralota', hi: 'बारालोटा', aka: 'Barlota Bara Lota GLA College Professor Colony', x: 2660, z: -280, conf: 'good',
    ring: [2046,58, 2200,-420, 2700,-750, 3138,-900, 3138,200, 2800,150, 2400,230] },

  // Across the Koel
  { k: 'shahpur', en: 'Shahpur', hi: 'शाहपुर', aka: 'Sahpur Birsa Nagar', x: -950, z: 1450, conf: 'good',
    ring: [-1256,164, -1125,333, -995,442, -883,597, -786,661, -615,794, -461,935, -335,1061, -159,1202, -20,1337, -250,1600, -600,1850, -1000,1950, -1353,1994, -1700,1500, -1736,1041, -1500,600] },
  { k: 'semartand', en: 'Semartand', hi: 'सेमरटांड़', aka: 'Semar Tand Semartar', x: -70, z: 1900, conf: 'fair',
    ring: [-20,1337, 95,1422, 196,1524, 404,1849, 350,2250, -100,2350, -450,2200, -600,1850, -250,1600] },
];

const inside = (r, x, z) => {
  let c = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    if ((r[i + 1] > z) !== (r[j + 1] > z) && x < (r[j] - r[i]) * (z - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) c = !c;
  }
  return c;
};

/** Name of the area holding a point, or null. */
export function areaAt(x, z) {
  for (const a of AREAS) if (inside(a.ring, x, z)) return a.en;
  return null;
}
