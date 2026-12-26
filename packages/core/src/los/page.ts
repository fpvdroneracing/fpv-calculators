// Generated from fpvdrone.racing site data by the maintainer. Do not edit by hand.
export const PAGE = {
  "slug": "fpv-line-of-sight-map",
  "url": {
    "en": "https://fpvdrone.racing/tools/fpv-line-of-sight-map",
    "ro": "https://fpvdrone.racing/ro/tools/fpv-line-of-sight-map"
  },
  "sources": [
    {
      "label": "Terrain Tiles on AWS (Mapzen / Tilezen), Terrarium format",
      "url": "https://registry.opendata.aws/terrain-tiles/"
    },
    {
      "label": "Terrain data attribution (Tilezen Joerd)",
      "url": "https://github.com/tilezen/joerd/blob/master/docs/attribution.md"
    },
    {
      "label": "OpenFreeMap: map tiles from OpenStreetMap data",
      "url": "https://openfreemap.org/"
    },
    {
      "label": "Fresnel zone (Wikipedia)",
      "url": "https://en.wikipedia.org/wiki/Fresnel_zone"
    },
    {
      "label": "Line-of-sight propagation and the 4/3 Earth radius (Wikipedia)",
      "url": "https://en.wikipedia.org/wiki/Line-of-sight_propagation"
    },
    {
      "label": "Regulation (EU) 2019/947, UAS.OPEN.010: 120 m height limit",
      "url": "https://eur-lex.europa.eu/eli/reg_impl/2019/947/oj"
    }
  ],
  "terrainAttribution": "Elevation data: Mapzen Terrain Tiles hosted on AWS. Europe terrain data produced using Copernicus data and information funded by the European Union (EU-DEM layers). United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. Global ETOPO1 terrain data: U.S. National Oceanic and Atmospheric Administration. Other regional sources are listed in the Tilezen attribution. Map: OpenFreeMap © OpenMapTiles, data from OpenStreetMap.",
  "en": {
    "title": "FPV Line of Sight Map",
    "intro": "Drop a pin where you will stand and set the altitude you plan to fly. The map shades the area where the drone stays in radio line of sight of your antenna, using open terrain data.",
    "howItWorks": [
      "Terrain. The map loads open elevation tiles for the area around the pin and builds a grid with cells of about 27 m. For every cell inside the radius it checks the straight line from your antenna to a drone above that cell, one sample per cell along the way.",
      "Drone altitude. Above takeoff point keeps the drone at a fixed height over the spot where you stand, which is what the OSD shows. Above ground keeps it at the same height over the terrain below it, which is closer to how terrain-following flights and the 120 m rule work.",
      "Fresnel zone. Radio waves need more room than a thin line. The radius of 60% of the first Fresnel zone is r = 0.6 × √(λ × d1 × d2 ÷ D), where λ is the wavelength and d1 and d2 are the distances from each end. In the middle of a 5 km path that is about 4.8 m at 5.8 GHz, 7.5 m at 2.4 GHz and 12.2 m at 900 MHz.",
      "Earth curvature. Over distance the ground bulges into the path by d1 × d2 ÷ (2 × k × R), with R = 6,371 km and k = 4/3 for standard atmospheric refraction. In the middle of a 10 km path that is 1.5 m.",
      "Obstacle margin. The value you enter is added to the terrain everywhere between you and the drone. It is a simple way to account for forest or buildings that the elevation data does not contain."
    ],
    "limitationsTitle": "Limitations",
    "limitations": [
      "The elevation data has a resolution of roughly 30 m and height errors of a few metres. Small ridges, embankments and cuttings can be missing.",
      "It is a terrain model: trees, buildings, power lines and other structures are not in it. In forest or in a town the real coverage is smaller than the shaded area. Use the obstacle margin: 15–25 m for forest, 10–20 m for buildings.",
      "Radio interference, antenna pattern, transmitter power and receiver sensitivity are not part of the map. A clear cell means the path is open, not that the link will hold at that distance.",
      "Refraction changes with weather, so the Earth curvature correction is an average.",
      "The scale is taken at the pin and kept constant, which adds an error of about 0.15% at the edge of a 10 km radius."
    ],
    "disclaimer": "This map is an estimate based on roughly 30 m terrain data. It does not include trees, buildings, power lines or radio interference, and it does not replace a site check. Radio line of sight is not the same as the legal visual line of sight (VLOS) requirement: follow the drone rules that apply where you fly. fpvdrone.racing accepts no liability for decisions or results based on this map."
  },
  "ro": {
    "title": "Hartă de vizibilitate radio FPV",
    "intro": "Pune un punct acolo unde vei sta și alege altitudinea la care vrei să zbori. Harta colorează zona în care drona rămâne în vizibilitate radio față de antena ta, pe baza datelor deschise de relief.",
    "howItWorks": [
      "Relieful. Harta încarcă plăci deschise de altitudine pentru zona din jurul punctului și construiește o grilă cu celule de circa 27 m. Pentru fiecare celulă din rază verifică linia dreaptă de la antena ta la o dronă aflată deasupra celulei, cu un eșantion la fiecare celulă de pe traseu.",
      "Altitudinea dronei. Față de decolare ține drona la o înălțime fixă peste locul în care stai, așa cum o arată OSD-ul. Față de sol o ține la aceeași înălțime peste relieful de dedesubt, mai aproape de zborul care urmărește terenul și de regula celor 120 m.",
      "Zona Fresnel. Undele radio au nevoie de mai mult loc decât o linie subțire. Raza a 60% din prima zonă Fresnel este r = 0,6 × √(λ × d1 × d2 ÷ D), unde λ este lungimea de undă, iar d1 și d2 sunt distanțele până la cele două capete. La mijlocul unui traseu de 5 km înseamnă circa 4,8 m la 5,8 GHz, 7,5 m la 2,4 GHz și 12,2 m la 900 MHz.",
      "Curbura Pământului. Pe distanță, solul urcă în traseu cu d1 × d2 ÷ (2 × k × R), unde R = 6.371 km și k = 4/3 pentru refracția atmosferică standard. La mijlocul unui traseu de 10 km înseamnă 1,5 m.",
      "Marja pentru obstacole. Valoarea introdusă se adaugă reliefului peste tot între tine și dronă. Este un mod simplu de a ține cont de pădure sau clădiri, care lipsesc din datele de altitudine."
    ],
    "limitationsTitle": "Limitări",
    "limitations": [
      "Datele de altitudine au o rezoluție de aproximativ 30 m și erori de câțiva metri. Crestele mici, digurile și debleurile pot lipsi.",
      "Este un model al reliefului: copacii, clădirile, liniile electrice și alte construcții nu apar în el. În pădure sau în oraș, acoperirea reală este mai mică decât zona colorată. Folosește marja pentru obstacole: 15–25 m pentru pădure, 10–20 m pentru clădiri.",
      "Interferențele radio, diagrama antenei, puterea emițătorului și sensibilitatea receptorului nu intră în hartă. O celulă liberă înseamnă că traseul este deschis, nu că legătura va rezista la acea distanță.",
      "Refracția se schimbă cu vremea, așa că corecția pentru curbura Pământului este o medie.",
      "Scara este luată în punctul ales și păstrată constantă, ceea ce adaugă o eroare de circa 0,15% la marginea unei raze de 10 km."
    ],
    "disclaimer": "Această hartă este o estimare pe baza unor date de relief cu rezoluție de aproximativ 30 m. Nu include copaci, clădiri, linii electrice sau interferențe radio și nu înlocuiește verificarea la fața locului. Vizibilitatea radio nu este același lucru cu cerința legală de vizibilitate directă (VLOS): respectă regulile pentru drone valabile în locul în care zbori. fpvdrone.racing nu își asumă nicio răspundere pentru deciziile sau rezultatele bazate pe această hartă."
  }
} as const;
