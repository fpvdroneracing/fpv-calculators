// Generated from fpvdrone.racing site data by the maintainer. Do not edit by hand.
export const TOOL_TEXTS = {
  "nd": {
    "slug": "nd-filter-calculator",
    "url": {
      "en": "https://fpvdrone.racing/tools/nd-filter-calculator",
      "ro": "https://fpvdrone.racing/ro/tools/nd-filter-calculator"
    },
    "sources": [
      {
        "label": "Exposure value (Wikipedia, after ANSI PH2.7)",
        "url": "https://en.wikipedia.org/wiki/Exposure_value"
      },
      {
        "label": "Neutral-density filter (Wikipedia)",
        "url": "https://en.wikipedia.org/wiki/Neutral-density_filter"
      },
      {
        "label": "B&H: A guide to neutral density filters",
        "url": "https://www.bhphotovideo.com/explora/photography/hands-on-review/a-guide-to-neutral-density-filters"
      },
      {
        "label": "Shutter angle and the 180-degree rule",
        "url": "https://www.dfirentals.com/news/what-is-shutter-angle-180-degree-rule"
      }
    ],
    "en": {
      "title": "ND Filter Calculator for Drone Video",
      "intro": "Pick your frame rate, then either the shutter speed your drone shows without a filter or the light conditions with aperture and ISO. The calculator returns the shutter speed for the 180° rule, how many stops of light to remove and the closest standard ND filter.",
      "howItWorks": [
        "The 180° rule sets the shutter time to half the frame interval: 1/(2 × frame rate), so 30 fps means 1/60 s. This gives the natural motion blur people expect from video.",
        "Each ND stop halves the light. An NDx filter lets through 1/x of the light, so it removes log2(x) stops: ND8 removes 3 stops, ND64 removes 6.",
        "The stops needed are log2(target shutter time ÷ shutter time without a filter). When you choose light conditions instead of a measured shutter, the calculator estimates the shutter from the exposure value: t = N² ÷ 2^(EV100 + log2(ISO/100))."
      ],
      "factorsTitle": "Real results can differ. They depend on:",
      "factors": [
        "Light changing during the shoot: clouds, sun height, and reflections from snow, water or sand.",
        "Your camera's metering, exposure mode, ISO and aperture; auto ISO can change the result.",
        "The real density of the filter, which can differ from its nominal value, especially with variable ND filters.",
        "Filter quality: colour cast, vignetting and loss of sharpness are not modelled here.",
        "Your camera's limits: lowest ISO, fixed or limited aperture and the shutter range of your drone.",
        "Creative choice: fast FPV or sports shots sometimes look better with a faster shutter than the 180° rule.",
        "Rounding: filters come in whole steps, so the closest filter is rarely an exact match."
      ],
      "disclaimer": "This calculator gives an estimate for planning only. Always check exposure on the drone's screen (histogram, zebras) before you record. fpvdrone.racing accepts no liability for decisions or results based on these numbers."
    },
    "ro": {
      "title": "Calculator filtru ND pentru filmare cu drona",
      "intro": "Alege cadența, apoi fie viteza obturatorului pe care o arată drona fără filtru, fie condițiile de lumină cu diafragma și ISO. Calculatorul îți dă viteza obturatorului pentru regula de 180°, câte trepte de lumină trebuie reduse și cel mai apropiat filtru ND standard.",
      "howItWorks": [
        "Regula de 180° stabilește timpul de expunere la jumătate din intervalul dintre cadre: 1/(2 × cadența), deci 30 fps înseamnă 1/60 s. Așa obții neclaritatea naturală de mișcare la care se așteaptă privitorul.",
        "Fiecare treaptă ND înjumătățește lumina. Un filtru NDx lasă să treacă 1/x din lumină, deci reduce log2(x) trepte: ND8 reduce 3 trepte, ND64 reduce 6.",
        "Treptele necesare sunt log2(timpul țintă ÷ timpul fără filtru). Dacă alegi condițiile de lumină în loc de un timp măsurat, calculatorul estimează timpul din valoarea de expunere: t = N² ÷ 2^(EV100 + log2(ISO/100))."
      ],
      "factorsTitle": "Rezultatele reale pot diferi. Ele depind de:",
      "factors": [
        "Lumina care se schimbă în timpul filmării: nori, înălțimea soarelui, reflexii din zăpadă, apă sau nisip.",
        "Măsurarea expunerii pe camera ta, modul de expunere, ISO și diafragma; ISO automat poate schimba rezultatul.",
        "Densitatea reală a filtrului, care poate diferi de cea nominală, mai ales la filtrele ND variabile.",
        "Calitatea filtrului: dominanta de culoare, vignetarea și pierderea clarității nu sunt modelate aici.",
        "Limitele camerei: ISO minim, diafragma fixă sau limitată și plaja de timpi de expunere a dronei tale.",
        "Alegerea creativă: cadrele FPV rapide sau sportive arată uneori mai bine cu un timp mai scurt decât regula de 180°.",
        "Rotunjirea: filtrele vin în trepte întregi, așa că cel mai apropiat filtru rar se potrivește exact."
      ],
      "disclaimer": "Calculatorul oferă o estimare doar pentru planificare. Verifică întotdeauna expunerea pe ecranul dronei (histogramă, zebra) înainte să înregistrezi. fpvdrone.racing nu își asumă răspunderea pentru decizii sau rezultate bazate pe aceste cifre."
    }
  },
  "gsd": {
    "slug": "gsd-calculator",
    "url": {
      "en": "https://fpvdrone.racing/tools/gsd-calculator",
      "ro": "https://fpvdrone.racing/ro/tools/gsd-calculator"
    },
    "sources": [
      {
        "label": "Pix4D: ground sampling distance",
        "url": "https://support.pix4d.com/hc/en-us/articles/202557469"
      },
      {
        "label": "Pix4D: selecting the image acquisition plan",
        "url": "https://support.pix4d.com/hc/en-us/articles/202559809"
      },
      {
        "label": "DJI Enterprise: ground sample distance",
        "url": "https://enterprise-insights.dji.com/blog/ground-sample-distance"
      }
    ],
    "en": {
      "title": "GSD Calculator for Drone Mapping",
      "intro": "Choose a camera or enter its sensor width, real focal length and image size, then a flight height or the GSD you need. The calculator returns the ground sample distance in centimetres per pixel, the area one photo covers and the spacing between photos and flight lines for your overlap.",
      "howItWorks": [
        "GSD = sensor width (mm) × flight height (m) × 100 ÷ (real focal length (mm) × image width (px)). This is the formula published by photogrammetry software makers such as Pix4D.",
        "Use the real focal length of the lens, not the 35 mm equivalent printed in most drone brochures; the equivalent value gives a wrong GSD.",
        "With front and side overlap, the distance between photos is the photo's ground height × (1 − front overlap), and between flight lines the ground width × (1 − side overlap). The calculator assumes the long side of the image runs across the flight line.",
        "For an area, the length of the flight lines is about the area ÷ the distance between lines. Time on the lines = that length ÷ flight speed, the time between photos = the distance between photos ÷ speed, and the batteries needed = that time ÷ the usable minutes of one battery, rounded up."
      ],
      "factorsTitle": "Real results can differ. They depend on:",
      "factors": [
        "Height above the ground, not above the take-off point: slopes, buildings and trees change the real GSD across the site.",
        "The real focal length and sensor size of your camera; crop modes, digital zoom and video modes change them.",
        "The image size and aspect ratio set in the camera (for example 4:3 versus 16:9, or reduced resolution).",
        "Camera tilt: oblique photos have a larger GSD that changes across the frame.",
        "Motion blur, focus, light, lens distortion and image compression, which lower the detail you can actually use.",
        "Wind, GPS accuracy and how well the drone holds its height and line.",
        "Your mapping app and processing settings. GSD is not positional accuracy: that needs ground control points or RTK and a survey workflow.",
        "The photo count is a rough minimum; edges, turns and extra lines add more.",
        "The mission time counts the flight lines only: turns, the flight to and from the area, wind and battery swaps add more, and your camera must be able to shoot at the interval shown."
      ],
      "disclaimer": "This calculator gives an estimate for planning only. Check the plan in your flight app and the camera maker's specifications. It is not a survey: cadastral and legal measurements require a licensed surveyor. fpvdrone.racing accepts no liability for decisions or results based on these numbers."
    },
    "ro": {
      "title": "Calculator GSD pentru cartografiere cu drona",
      "intro": "Alege o cameră sau introdu lățimea senzorului, distanța focală reală și dimensiunea imaginii, apoi înălțimea de zbor sau GSD-ul dorit. Calculatorul îți arată distanța de eșantionare la sol în centimetri pe pixel, suprafața acoperită de o fotografie și distanța dintre fotografii și dintre liniile de zbor pentru suprapunerea aleasă.",
      "howItWorks": [
        "GSD = lățimea senzorului (mm) × înălțimea de zbor (m) × 100 ÷ (distanța focală reală (mm) × lățimea imaginii (px)). Este formula publicată de producătorii de software de fotogrametrie, precum Pix4D.",
        "Folosește distanța focală reală a obiectivului, nu echivalentul de 35 mm din majoritatea broșurilor de drone; valoarea echivalentă dă un GSD greșit.",
        "Cu suprapunere frontală și laterală, distanța dintre fotografii este înălțimea fotografiei pe teren × (1 − suprapunerea frontală), iar dintre linii, lățimea pe teren × (1 − suprapunerea laterală). Calculatorul presupune că latura lungă a imaginii este perpendiculară pe linia de zbor.",
        "Pentru o suprafață, lungimea liniilor de zbor este aproximativ suprafața ÷ distanța dintre linii. Timpul pe linii = această lungime ÷ viteza de zbor, timpul între fotografii = distanța dintre fotografii ÷ viteză, iar bateriile necesare = acest timp ÷ minutele utilizabile ale unei baterii, rotunjit în sus."
      ],
      "factorsTitle": "Rezultatele reale pot diferi. Ele depind de:",
      "factors": [
        "Înălțimea deasupra terenului, nu deasupra punctului de decolare: pantele, clădirile și copacii schimbă GSD-ul real pe amplasament.",
        "Distanța focală reală și dimensiunea senzorului camerei tale; modurile de decupare, zoomul digital și modurile video le schimbă.",
        "Dimensiunea și formatul imaginii setate în cameră (de exemplu 4:3 față de 16:9 sau rezoluție redusă).",
        "Înclinarea camerei: fotografiile oblice au un GSD mai mare, care variază în cadru.",
        "Neclaritatea de mișcare, focalizarea, lumina, distorsiunea obiectivului și compresia imaginii, care reduc detaliul utilizabil.",
        "Vântul, precizia GPS și cât de bine își păstrează drona înălțimea și linia.",
        "Aplicația de cartografiere și setările de procesare. GSD nu înseamnă precizie de poziționare: pentru asta e nevoie de puncte de control la sol sau RTK și de un flux de lucru topografic.",
        "Numărul de fotografii este un minim aproximativ; marginile, virajele și liniile suplimentare adaugă altele.",
        "Timpul misiunii numără doar liniile de zbor: întoarcerile, drumul până la zonă și înapoi, vântul și schimbarea bateriilor adaugă timp, iar camera ta trebuie să poată fotografia la intervalul afișat."
      ],
      "disclaimer": "Calculatorul oferă o estimare doar pentru planificare. Verifică planul în aplicația de zbor și specificațiile producătorului camerei. Nu este o măsurătoare topografică: lucrările cadastrale și măsurătorile cu valoare juridică cer un topograf autorizat. fpvdrone.racing nu își asumă răspunderea pentru decizii sau rezultate bazate pe aceste cifre."
    }
  },
  "range": {
    "slug": "fpv-range-calculator",
    "url": {
      "en": "https://fpvdrone.racing/tools/fpv-range-calculator",
      "ro": "https://fpvdrone.racing/ro/tools/fpv-range-calculator"
    },
    "sources": [
      {
        "label": "ITU-R P.525: free-space attenuation",
        "url": "https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.525-5-202411-I!!PDF-E.pdf"
      },
      {
        "label": "ITU-R P.530: Fresnel zone clearance",
        "url": "https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.530-16-201507-S!!PDF-E.pdf"
      },
      {
        "label": "CEPT ERC/REC 70-03 (short range devices)",
        "url": "https://docdb.cept.org/download/4635"
      },
      {
        "label": "ANCOM RO-IR 01 (Romania)",
        "url": "https://www.ancom.ro/wp-content/uploads/ancom/links_files/RO-IR01-SRD-nespecifice_RED_ro_V2.pdf"
      },
      {
        "label": "Campbell Scientific: link budget",
        "url": "https://s.campbellsci.com/documents/us/technical-papers/link-budget.pdf"
      }
    ],
    "en": {
      "title": "FPV Range Calculator",
      "intro": "Enter the frequency, transmitter power, antenna gains, the receiver sensitivity from its datasheet and a safety margin. The calculator returns the theoretical line-of-sight range in free space, the clearance you need around the path (Fresnel zone) and the radiated power to compare with legal limits.",
      "howItWorks": [
        "Free-space path loss in dB is 20·log10(distance in km) + 20·log10(frequency in MHz) + 32.45 (ITU-R P.525). It grows by 6 dB every time the distance doubles.",
        "The link works while transmitter power + both antenna gains − path loss stays above the receiver sensitivity plus a fade margin. The calculator solves this for the distance.",
        "The first Fresnel zone is the oval space around the straight line between the antennas; at mid-path its radius is about 8.65 × √(distance in km ÷ frequency in GHz) metres, and at least 60 % of it should stay clear (ITU-R P.530). Ground, trees or buildings inside it weaken the signal."
      ],
      "factorsTitle": "Real range can be much shorter. It depends on:",
      "factors": [
        "Obstacles and terrain: trees, buildings, hills and the ground itself block or reflect the signal.",
        "Antenna orientation, polarisation and condition, and your body or the frame blocking the antenna.",
        "Interference from other transmitters, Wi-Fi and other pilots on nearby channels.",
        "The real output power and receiver sensitivity, which can differ from the datasheet and change with temperature.",
        "Weather, humidity and the height of both antennas above the ground.",
        "The fade margin you choose: a smaller margin gives a bigger number but a less reliable link.",
        "The law: the calculator does not check the power limits of your country, and in the EU you must keep the drone within visual line of sight (with FPV goggles, through an observer)."
      ],
      "disclaimer": "This calculator gives a theoretical estimate only, not a safe flying distance. Keep within the legal power limits and the visual line of sight rules where you fly. fpvdrone.racing accepts no liability for decisions or results based on these numbers."
    },
    "ro": {
      "title": "Calculator rază FPV",
      "intro": "Introdu frecvența, puterea emițătorului, câștigul antenelor, sensibilitatea receptorului din fișa tehnică și o marjă de siguranță. Calculatorul îți arată raza teoretică în spațiu liber, cât spațiu liber îți trebuie în jurul traseului (zona Fresnel) și puterea radiată, ca să o compari cu limitele legale.",
      "howItWorks": [
        "Atenuarea în spațiu liber, în dB, este 20·log10(distanța în km) + 20·log10(frecvența în MHz) + 32,45 (ITU-R P.525). Ea crește cu 6 dB de fiecare dată când distanța se dublează.",
        "Legătura funcționează cât timp puterea emițătorului + câștigul ambelor antene − atenuarea rămâne peste sensibilitatea receptorului plus o marjă de siguranță. Calculatorul rezolvă această relație pentru distanță.",
        "Prima zonă Fresnel este spațiul oval din jurul liniei drepte dintre antene; la mijlocul traseului raza ei este de aproximativ 8,65 × √(distanța în km ÷ frecvența în GHz) metri, iar cel puțin 60 % din ea ar trebui să rămână liberă (ITU-R P.530). Solul, copacii sau clădirile din această zonă slăbesc semnalul."
      ],
      "factorsTitle": "Raza reală poate fi mult mai mică. Ea depinde de:",
      "factors": [
        "Obstacole și relief: copacii, clădirile, dealurile și chiar solul blochează sau reflectă semnalul.",
        "Orientarea, polarizarea și starea antenelor, plus corpul tău sau cadrul dronei care acoperă antena.",
        "Interferențele de la alte emițătoare, Wi-Fi și alți piloți pe canale apropiate.",
        "Puterea reală de ieșire și sensibilitatea reală a receptorului, care pot diferi de fișa tehnică și se schimbă cu temperatura.",
        "Vremea, umiditatea și înălțimea ambelor antene deasupra solului.",
        "Marja de siguranță aleasă: o marjă mică dă un număr mai mare, dar o legătură mai puțin sigură.",
        "Legea: calculatorul nu verifică limitele de putere din țara ta, iar în UE drona trebuie ținută în raza vizuală (cu ochelari FPV, prin intermediul unui observator)."
      ],
      "disclaimer": "Calculatorul oferă doar o estimare teoretică, nu o distanță sigură de zbor. Respectă limitele legale de putere și regulile de zbor în raza vizuală acolo unde zbori. fpvdrone.racing nu își asumă răspunderea pentru decizii sau rezultate bazate pe aceste cifre."
    }
  },
  "flight": {
    "slug": "flight-time-calculator",
    "url": {
      "en": "https://fpvdrone.racing/tools/flight-time-calculator",
      "ro": "https://fpvdrone.racing/ro/tools/flight-time-calculator"
    },
    "sources": [
      {
        "label": "Tattu: LiPo runtime and depth of discharge",
        "url": "https://www.tattuworld.com/resources/what-is-a-28s-lipo-battery-for-drones.html"
      },
      {
        "label": "Rotorama LiPo manual (cell voltages)",
        "url": "https://www.rotorama.com/assets/docs/d606636e562cad741a5c4abb5aff7849/51869-1/manual-lipo-8s-en_6b0adbfb8c113.pdf"
      }
    ],
    "en": {
      "title": "Drone Flight Time Calculator",
      "intro": "Enter the battery capacity and how much of it you plan to use, then either the average current you see in your OSD or logs, or the all-up weight with a hover efficiency. The calculator returns the estimated flight time and the energy in the pack.",
      "howItWorks": [
        "Flight time in minutes = usable capacity in amp-hours ÷ average current in amps × 60. A 1500 mAh pack used to 80 % at 20 A average gives 1.2 ÷ 20 × 60 = 3.6 minutes.",
        "If you do not know the current, it can be estimated from power: hover power in watts ≈ all-up weight in grams ÷ hover efficiency in grams per watt, and current = power ÷ pack voltage.",
        "Pilots rarely use the whole pack: landing with a reserve protects the battery and leaves time for the unexpected."
      ],
      "factorsTitle": "Real flight time can differ. It depends on:",
      "factors": [
        "Flying style: punch-outs, fast forward flight and freestyle draw far more current than hovering.",
        "Wind, gusts and climbing, which add load.",
        "Temperature: cold batteries deliver less capacity and sag more.",
        "Battery age, health and real capacity, which is often below the label.",
        "All-up weight, including a camera, filters or a bigger battery.",
        "Propellers, motors and the efficiency you assume; the g/W value is only an estimate.",
        "Your landing reserve and low-voltage warnings, which end the flight before the pack is empty."
      ],
      "disclaimer": "This calculator gives an estimate for planning only. Always watch battery voltage and warnings in flight and land with a reserve. fpvdrone.racing accepts no liability for decisions or results based on these numbers."
    },
    "ro": {
      "title": "Calculator autonomie dronă",
      "intro": "Introdu capacitatea bateriei și cât din ea vrei să folosești, apoi fie curentul mediu pe care îl vezi în OSD sau în jurnale, fie greutatea totală și eficiența la staționare. Calculatorul îți arată timpul de zbor estimat și energia din acumulator.",
      "howItWorks": [
        "Timpul de zbor în minute = capacitatea utilizabilă în amperi-oră ÷ curentul mediu în amperi × 60. Un acumulator de 1500 mAh folosit 80 % la 20 A în medie dă 1,2 ÷ 20 × 60 = 3,6 minute.",
        "Dacă nu știi curentul, îl poți estima din putere: puterea la staționare în wați ≈ greutatea totală în grame ÷ eficiența în grame pe watt, iar curentul = puterea ÷ tensiunea acumulatorului.",
        "Piloții folosesc rar tot acumulatorul: aterizarea cu rezervă protejează bateria și lasă timp pentru neprevăzut."
      ],
      "factorsTitle": "Autonomia reală poate diferi. Ea depinde de:",
      "factors": [
        "Stilul de zbor: accelerările, zborul rapid înainte și freestyle-ul consumă mult mai mult decât staționarea.",
        "Vântul, rafalele și urcările, care adaugă sarcină.",
        "Temperatura: bateriile reci dau mai puțină capacitate și scad mai mult în tensiune.",
        "Vârsta, starea și capacitatea reală a bateriei, adesea sub cea de pe etichetă.",
        "Greutatea totală, inclusiv cameră, filtre sau un acumulator mai mare.",
        "Elicele, motoarele și eficiența presupusă; valoarea g/W este doar o estimare.",
        "Rezerva la aterizare și avertizările de tensiune scăzută, care încheie zborul înainte ca acumulatorul să fie gol."
      ],
      "disclaimer": "Calculatorul oferă o estimare doar pentru planificare. Urmărește întotdeauna tensiunea bateriei și avertizările în zbor și aterizează cu rezervă. fpvdrone.racing nu își asumă răspunderea pentru decizii sau rezultate bazate pe aceste cifre."
    }
  },
  "kv": {
    "slug": "motor-kv-calculator",
    "url": {
      "en": "https://fpvdrone.racing/tools/motor-kv-calculator",
      "ro": "https://fpvdrone.racing/ro/tools/motor-kv-calculator"
    },
    "sources": [
      {
        "label": "Tattu: motor KV",
        "url": "https://www.tattuworld.com/resources/fpv-motor-vs-uav-motor-what-is-the-difference.html"
      },
      {
        "label": "ERAU: propellers and tip Mach number",
        "url": "https://eaglepubs.erau.edu/introductiontoaerospaceflightvehicles/chapter/propellers/"
      },
      {
        "label": "Speed of sound (Wikipedia)",
        "url": "https://en.wikipedia.org/wiki/Speed_of_sound"
      }
    ],
    "en": {
      "title": "Motor KV Calculator: KV to RPM and Tip Speed",
      "intro": "Enter the motor KV, the number of cells and the cell voltage, and the propeller diameter. The calculator returns the pack voltage, the no-load RPM, the propeller tip speed and how close the tip gets to the speed of sound.",
      "howItWorks": [
        "KV is the number of revolutions per minute a motor turns per volt with no load. No-load RPM = KV × voltage, so a 1950 KV motor on a full 6S pack (6 × 4.2 V = 25.2 V) spins up to about 49 140 RPM without a propeller.",
        "Tip speed in metres per second = RPM × π × propeller diameter in metres ÷ 60. A 5-inch propeller at 49 140 RPM would move its tips at about 327 m/s.",
        "The speed of sound in air is about 343 m/s at 20 °C. Tips that approach it get less efficient and much louder."
      ],
      "factorsTitle": "Real RPM is lower. It depends on:",
      "factors": [
        "Load: a propeller slows the motor, so loaded RPM is clearly below the no-load figure.",
        "Battery voltage, which drops under load and as the pack empties.",
        "The motor's real KV, which can differ from the label, and its temperature.",
        "ESC settings such as timing and protocol, and the throttle you actually use.",
        "Propeller pitch, blade count and size, which change the load.",
        "Air temperature and altitude, which change the speed of sound and the air density."
      ],
      "disclaimer": "This calculator gives an estimate for comparison and planning only, not a measured value. Check your motor and propeller makers' limits. fpvdrone.racing accepts no liability for decisions or results based on these numbers."
    },
    "ro": {
      "title": "Calculator KV motor: turații și viteza vârfului elicei",
      "intro": "Introdu KV-ul motorului, numărul de celule și tensiunea pe celulă, plus diametrul elicei. Calculatorul îți arată tensiunea acumulatorului, turațiile fără sarcină, viteza vârfului elicei și cât de aproape ajunge vârful de viteza sunetului.",
      "howItWorks": [
        "KV este numărul de rotații pe minut pe care le face un motor pentru fiecare volt, fără sarcină. Turațiile fără sarcină = KV × tensiunea, deci un motor de 1950 KV pe un acumulator 6S încărcat (6 × 4,2 V = 25,2 V) ajunge la aproximativ 49 140 rot/min fără elice.",
        "Viteza vârfului în metri pe secundă = rot/min × π × diametrul elicei în metri ÷ 60. O elice de 5 inci la 49 140 rot/min și-ar mișca vârfurile cu aproximativ 327 m/s.",
        "Viteza sunetului în aer este de aproximativ 343 m/s la 20 °C. Vârfurile care se apropie de ea devin mai puțin eficiente și mult mai zgomotoase."
      ],
      "factorsTitle": "Turațiile reale sunt mai mici. Ele depind de:",
      "factors": [
        "Sarcină: elicea încetinește motorul, așa că turațiile sub sarcină sunt clar sub valoarea fără sarcină.",
        "Tensiunea bateriei, care scade sub sarcină și pe măsură ce acumulatorul se descarcă.",
        "KV-ul real al motorului, care poate diferi de cel de pe etichetă, și temperatura lui.",
        "Setările ESC, precum timing-ul și protocolul, și accelerația pe care o folosești efectiv.",
        "Pasul, numărul de pale și dimensiunea elicei, care schimbă sarcina.",
        "Temperatura aerului și altitudinea, care schimbă viteza sunetului și densitatea aerului."
      ],
      "disclaimer": "Calculatorul oferă o estimare doar pentru comparație și planificare, nu o valoare măsurată. Verifică limitele date de producătorii motorului și elicei. fpvdrone.racing nu își asumă răspunderea pentru decizii sau rezultate bazate pe aceste cifre."
    }
  },
  "lipo": {
    "slug": "lipo-battery-calculator",
    "url": {
      "en": "https://fpvdrone.racing/tools/lipo-battery-calculator",
      "ro": "https://fpvdrone.racing/ro/tools/lipo-battery-calculator"
    },
    "sources": [
      {
        "label": "Oscar Liang: how to use LiPo batteries for FPV drones",
        "url": "https://oscarliang.com/lipo-battery-guide/"
      },
      {
        "label": "Oscar Liang: LiPo parallel charging safety guide",
        "url": "https://oscarliang.com/parallel-charging-multiple-lipo/"
      },
      {
        "label": "IATA: safe travel with lithium batteries",
        "url": "https://www.iata.org/en/youandiata/travelers/batteries/"
      },
      {
        "label": "Rotorama LiPo manual (cell voltages)",
        "url": "https://www.rotorama.com/assets/docs/d606636e562cad741a5c4abb5aff7849/51869-1/manual-lipo-8s-en_6b0adbfb8c113.pdf"
      }
    ],
    "en": {
      "title": "LiPo Battery Calculator",
      "intro": "Enter the capacity, cell count and C rating of your pack. The calculator returns the charge current to set on the charger, also for several packs in parallel, the maximum continuous current, the full, nominal and storage voltages and the energy in watt-hours.",
      "howItWorks": [
        "Charge current in amps = capacity in amp-hours × charge rate in C. At 1C a 1500 mAh pack charges at 1.5 A. For identical packs charged in parallel the capacities add up: three 1500 mAh packs at 1C need 4.5 A.",
        "Maximum continuous current = capacity in amp-hours × the C rating on the label. A 1500 mAh 100C pack is rated for 150 A. Makers measure C ratings in different ways, so treat the figure as an upper bound.",
        "Pack voltage = cells × cell voltage: 4.20 V per cell when full (4.35 V for LiHV), 3.70 V nominal (3.80 V for LiHV), 3.80–3.85 V for storage, and about 3.5 V per cell as the point to land.",
        "Energy in watt-hours = capacity in amp-hours × nominal pack voltage. Airlines use this number: up to 100 Wh per battery in carry-on, 100–160 Wh only with airline approval."
      ],
      "factorsTitle": "Real values can differ. They depend on:",
      "factors": [
        "The battery maker's own limits for charge rate and voltage, which always come first.",
        "The real capacity and health of the pack; old, puffed or damaged packs must not be charged.",
        "C ratings on labels, which are often optimistic and are not measured to one common standard.",
        "Temperature: cold or hot packs accept less current and deliver less.",
        "Your charger: its power limit, balance current and accuracy. A charger that cannot give the power will charge more slowly.",
        "Parallel charging adds risk: the packs must have the same cell count, similar capacity and nearly the same voltage before they are joined.",
        "Airline and country rules for lithium batteries, which can be stricter than the IATA guidance and change over time."
      ],
      "disclaimer": "This calculator gives an estimate for planning only. Follow the battery and charger maker's instructions, charge in a fire-safe place and never leave a charge unattended. fpvdrone.racing accepts no liability for decisions or results based on these numbers."
    },
    "ro": {
      "title": "Calculator baterii LiPo",
      "intro": "Introdu capacitatea, numărul de celule și rata C a acumulatorului. Calculatorul îți arată curentul de încărcare de setat pe încărcător, inclusiv pentru mai mulți acumulatori în paralel, curentul continuu maxim, tensiunile la încărcare completă, nominală și de depozitare și energia în wați-oră.",
      "howItWorks": [
        "Curentul de încărcare în amperi = capacitatea în amperi-oră × rata de încărcare în C. La 1C, un acumulator de 1500 mAh se încarcă la 1,5 A. La acumulatori identici încărcați în paralel capacitățile se adună: trei acumulatori de 1500 mAh la 1C cer 4,5 A.",
        "Curentul continuu maxim = capacitatea în amperi-oră × rata C de pe etichetă. Un acumulator de 1500 mAh 100C este dat pentru 150 A. Producătorii măsoară rata C în moduri diferite, așa că privește cifra ca pe o limită superioară.",
        "Tensiunea acumulatorului = numărul de celule × tensiunea pe celulă: 4,20 V pe celulă la încărcare completă (4,35 V la LiHV), 3,70 V nominal (3,80 V la LiHV), 3,80–3,85 V pentru depozitare și aproximativ 3,5 V pe celulă ca moment de aterizare.",
        "Energia în wați-oră = capacitatea în amperi-oră × tensiunea nominală. Companiile aeriene folosesc această cifră: până la 100 Wh pe baterie în bagajul de mână, 100–160 Wh doar cu aprobarea companiei."
      ],
      "factorsTitle": "Valorile reale pot diferi. Ele depind de:",
      "factors": [
        "Limitele producătorului bateriei pentru rata de încărcare și tensiune, care au întotdeauna prioritate.",
        "Capacitatea reală și starea acumulatorului; acumulatorii vechi, umflați sau deteriorați nu se încarcă.",
        "Ratele C de pe etichete, adesea optimiste și nemăsurate după un standard comun.",
        "Temperatura: acumulatorii reci sau fierbinți acceptă mai puțin curent și dau mai puțin.",
        "Încărcătorul tău: limita de putere, curentul de echilibrare și precizia. Un încărcător care nu poate da puterea necesară va încărca mai încet.",
        "Încărcarea în paralel adaugă risc: acumulatorii trebuie să aibă același număr de celule, capacitate apropiată și aproape aceeași tensiune înainte de a fi conectați.",
        "Regulile companiilor aeriene și ale țărilor pentru bateriile cu litiu, care pot fi mai stricte decât recomandările IATA și se schimbă în timp."
      ],
      "disclaimer": "Calculatorul oferă o estimare doar pentru planificare. Urmează instrucțiunile producătorului bateriei și al încărcătorului, încarcă într-un loc ferit de foc și nu lăsa niciodată încărcarea nesupravegheată. fpvdrone.racing nu își asumă răspunderea pentru decizii sau rezultate bazate pe aceste cifre."
    }
  },
  "thrust": {
    "slug": "thrust-to-weight-calculator",
    "url": {
      "en": "https://fpvdrone.racing/tools/thrust-to-weight-calculator",
      "ro": "https://fpvdrone.racing/ro/tools/thrust-to-weight-calculator"
    },
    "sources": [
      {
        "label": "Oscar Liang: how to choose FPV drone motors (thrust requirements)",
        "url": "https://oscarliang.com/motors/"
      },
      {
        "label": "Thrust-to-weight ratio (Wikipedia)",
        "url": "https://en.wikipedia.org/wiki/Thrust-to-weight_ratio"
      }
    ],
    "en": {
      "title": "Thrust-to-Weight Ratio Calculator for Drones",
      "intro": "Enter the maximum thrust of one motor with your propeller, the number of motors and the all-up weight. The calculator returns the thrust-to-weight ratio, the share of thrust needed to hover, the flying style the ratio suits and the thrust per motor you would need for other styles.",
      "howItWorks": [
        "Thrust-to-weight ratio = total maximum thrust ÷ all-up weight. Total thrust is the maximum thrust of one motor, taken from its thrust table for your propeller and battery, multiplied by the number of motors. Four motors at 1500 g on a 650 g quad give 6000 ÷ 650 = 9.2:1.",
        "The share of maximum thrust needed to hover is 1 ÷ ratio. At 2:1 the motors work at half of their maximum thrust just to hold the craft in the air; at 5:1 they need a fifth.",
        "The verdict follows published rules of thumb: at least 2:1 to fly at all, 3:1 to 5:1 for cinematic flying and cruising, 5:1 and more for freestyle, 10:1 and more for racing."
      ],
      "factorsTitle": "Real results can differ. They depend on:",
      "factors": [
        "Thrust tables are measured on a bench in still air. In flight, thrust falls as speed rises, and frame arms block part of the airflow.",
        "Battery voltage: thrust figures are given for a set voltage and drop as the pack sags and empties.",
        "The exact propeller. A different pitch, blade count or brand changes thrust and current a lot.",
        "Whether the battery and ESCs can deliver the current that maximum thrust needs.",
        "Air density: altitude and heat reduce thrust.",
        "The real all-up weight, including the battery, camera, mounts and filters.",
        "Pilot skill and tuning. A high ratio is harder to control precisely, and the style limits are rules of thumb, not standards."
      ],
      "disclaimer": "This calculator gives an estimate for planning only. Test a new build carefully in a safe, open place before you fly near people or property. fpvdrone.racing accepts no liability for decisions or results based on these numbers."
    },
    "ro": {
      "title": "Calculator raport tracțiune-greutate pentru drone",
      "intro": "Introdu tracțiunea maximă a unui motor cu elicea ta, numărul de motoare și greutatea totală. Calculatorul îți arată raportul tracțiune-greutate, partea din tracțiune necesară la staționare, stilul de zbor pentru care se potrivește raportul și tracțiunea pe motor de care ai avea nevoie pentru alte stiluri.",
      "howItWorks": [
        "Raportul tracțiune-greutate = tracțiunea maximă totală ÷ greutatea totală. Tracțiunea totală este tracțiunea maximă a unui motor, luată din tabelul lui de tracțiune pentru elicea și bateria ta, înmulțită cu numărul de motoare. Patru motoare a câte 1500 g pe o dronă de 650 g dau 6000 ÷ 650 = 9,2:1.",
        "Partea din tracțiunea maximă necesară la staționare este 1 ÷ raport. La 2:1 motoarele lucrează la jumătate din tracțiunea maximă doar ca să țină aparatul în aer; la 5:1 au nevoie de o cincime.",
        "Verdictul urmează reguli practice publicate: cel puțin 2:1 ca să zboare, 3:1 până la 5:1 pentru zbor cinematic și croazieră, 5:1 și peste pentru freestyle, 10:1 și peste pentru curse."
      ],
      "factorsTitle": "Rezultatele reale pot diferi. Ele depind de:",
      "factors": [
        "Tabelele de tracțiune se măsoară pe stand, în aer liniștit. În zbor, tracțiunea scade odată cu viteza, iar brațele cadrului blochează o parte din fluxul de aer.",
        "Tensiunea bateriei: cifrele de tracțiune sunt date pentru o anumită tensiune și scad pe măsură ce acumulatorul se descarcă.",
        "Elicea exactă. Alt pas, alt număr de pale sau altă marcă schimbă mult tracțiunea și curentul.",
        "Dacă bateria și ESC-urile pot da curentul cerut de tracțiunea maximă.",
        "Densitatea aerului: altitudinea și căldura reduc tracțiunea.",
        "Greutatea totală reală, cu baterie, cameră, suporturi și filtre.",
        "Experiența pilotului și reglajele. Un raport mare este mai greu de controlat precis, iar limitele pe stiluri sunt reguli practice, nu standarde."
      ],
      "disclaimer": "Calculatorul oferă o estimare doar pentru planificare. Testează cu grijă o construcție nouă într-un loc sigur și deschis, înainte să zbori aproape de oameni sau bunuri. fpvdrone.racing nu își asumă răspunderea pentru decizii sau rezultate bazate pe aceste cifre."
    }
  },
  "fresnel": {
    "slug": "fresnel-zone-calculator",
    "url": {
      "en": "https://fpvdrone.racing/tools/fresnel-zone-calculator",
      "ro": "https://fpvdrone.racing/ro/tools/fresnel-zone-calculator"
    },
    "sources": [
      {
        "label": "ITU-R P.526: propagation by diffraction (Fresnel zones)",
        "url": "https://www.itu.int/rec/R-REC-P.526"
      },
      {
        "label": "ITU-R P.530: path clearance",
        "url": "https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.530-16-201507-S!!PDF-E.pdf"
      },
      {
        "label": "Fresnel zone (Wikipedia)",
        "url": "https://en.wikipedia.org/wiki/Fresnel_zone"
      }
    ],
    "en": {
      "title": "Fresnel Zone Calculator for FPV",
      "intro": "Enter the frequency, the distance to the drone and the obstacle in between. The calculator shows the size of the Fresnel zone, whether the obstacle gets into it and how high the drone or your antenna has to be to keep the link clear.",
      "howItWorks": [
        "A radio link needs more than a thin straight line: it uses an oval space around it, the Fresnel zone. The radius of the first zone at any point is √(λ × d1 × d2 ÷ (d1 + d2)), where λ is the wavelength and d1 and d2 are the distances to each end (ITU-R P.526).",
        "A link is normally treated as clear when at least 60 % of the first zone is free (ITU-R P.530). The calculator compares that with the height of the straight line above your obstacle.",
        "Over longer distances the ground itself rises into the path. That Earth bulge is d1 × d2 ÷ (2 × k × R), with R = 6,371 km and k = 4/3 for normal atmospheric refraction. The calculator subtracts it from the clearance."
      ],
      "factorsTitle": "Real results can differ. They depend on:",
      "factors": [
        "Terrain: the calculator assumes flat ground with one obstacle. Hills between you and the drone change everything; check them on the line-of-sight map.",
        "More than one obstacle: trees and buildings along the path add their own losses.",
        "The real height of trees and roofs, which is easy to underestimate.",
        "Reflections from water, snow, wet ground or metal, which can weaken the signal even with a clear zone.",
        "Weather: refraction changes through the day, so the Earth bulge is an average.",
        "Antennas, transmitter power, receiver sensitivity and interference, which this calculator does not include."
      ],
      "disclaimer": "This calculator gives a geometric estimate only. It does not promise a working link or a safe distance. Keep visual line of sight and follow the drone rules where you fly. fpvdrone.racing accepts no liability for decisions or results based on these numbers."
    },
    "ro": {
      "title": "Calculator zona Fresnel pentru FPV",
      "intro": "Introdu frecvența, distanța până la dronă și obstacolul dintre voi. Calculatorul arată cât de mare este zona Fresnel, dacă obstacolul intră în ea și la ce înălțime trebuie să fie drona sau antena ca legătura să rămână liberă.",
      "howItWorks": [
        "O legătură radio are nevoie de mai mult decât o linie dreaptă subțire: folosește un spațiu oval în jurul ei, zona Fresnel. Raza primei zone într-un punct este √(λ × d1 × d2 ÷ (d1 + d2)), unde λ este lungimea de undă, iar d1 și d2 sunt distanțele până la cele două capete (ITU-R P.526).",
        "O legătură este considerată de obicei liberă când cel puțin 60 % din prima zonă este neobstrucționată (ITU-R P.530). Calculatorul compară această valoare cu înălțimea liniei drepte deasupra obstacolului.",
        "Pe distanțe mai mari, chiar solul urcă în traseu. Această curbură este d1 × d2 ÷ (2 × k × R), cu R = 6.371 km și k = 4/3 pentru refracția atmosferică obișnuită. Calculatorul o scade din spațiul liber."
      ],
      "factorsTitle": "Rezultatele reale pot fi diferite. Ele depind de:",
      "factors": [
        "Relief: calculatorul presupune teren plat cu un singur obstacol. Dealurile dintre tine și dronă schimbă totul; verifică-le pe harta de vizibilitate radio.",
        "Mai multe obstacole: copacii și clădirile de pe traseu adaugă pierderi proprii.",
        "Înălțimea reală a copacilor și acoperișurilor, ușor de subestimat.",
        "Reflexii de la apă, zăpadă, sol ud sau metal, care pot slăbi semnalul chiar cu zona liberă.",
        "Vremea: refracția se schimbă în timpul zilei, deci curbura este o medie.",
        "Antenele, puterea emițătorului, sensibilitatea receptorului și interferențele, care nu sunt incluse."
      ],
      "disclaimer": "Calculatorul oferă doar o estimare geometrică. Nu garantează o legătură funcțională sau o distanță sigură. Păstrează drona în raza vizuală și respectă regulile de zbor. fpvdrone.racing nu își asumă răspunderea pentru decizii sau rezultate bazate pe aceste cifre."
    }
  },
  "antenna": {
    "slug": "antenna-length-calculator",
    "url": {
      "en": "https://fpvdrone.racing/tools/antenna-length-calculator",
      "ro": "https://fpvdrone.racing/ro/tools/antenna-length-calculator"
    },
    "sources": [
      {
        "label": "Dipole antenna (Wikipedia)",
        "url": "https://en.wikipedia.org/wiki/Dipole_antenna"
      },
      {
        "label": "Monopole antenna (Wikipedia)",
        "url": "https://en.wikipedia.org/wiki/Monopole_antenna"
      },
      {
        "label": "ARRL: antennas",
        "url": "https://www.arrl.org/antennas"
      }
    ],
    "en": {
      "title": "FPV Antenna Length Calculator: Dipole and Quarter Wave",
      "intro": "Choose your band and get the length of a dipole leg or a quarter-wave antenna in millimetres. It also works the other way: measure an existing wire and see which frequency it was cut for.",
      "howItWorks": [
        "The wavelength is the speed of light divided by the frequency. A half-wave dipole is half of it from tip to tip; each leg, and a quarter-wave monopole, is a quarter.",
        "A real wire resonates a little shorter than in free space. The shortening factor covers this: 0.95 is the usual starting value for thin bare wire, and insulation usually asks for a slightly shorter piece.",
        "The reverse mode solves the same formula for frequency, so you can check a replacement antenna or an unmarked receiver wire."
      ],
      "factorsTitle": "The best length on your drone can differ. It depends on:",
      "factors": [
        "Wire thickness and insulation, which change the shortening factor.",
        "The frame: carbon fibre, motors, battery and nearby wires detune an antenna.",
        "The mounting: angle, distance from the carbon and the shape of the feed point.",
        "The exact frequency range your radio hops over.",
        "Cutting accuracy: at 2.4 GHz one millimetre shifts the resonance by about 80 MHz.",
        "Circularly polarised video antennas, which cannot be built from these numbers."
      ],
      "disclaimer": "This calculator gives a starting length, not a tuned antenna. Cut slightly long, then check with an antenna analyzer or VNA before you transmit, and never power a transmitter without an antenna. fpvdrone.racing accepts no liability for decisions or results based on these numbers."
    },
    "ro": {
      "title": "Calculator lungime antenă FPV: dipol și sfert de undă",
      "intro": "Alege banda și afli lungimea unui braț de dipol sau a unei antene în sfert de undă, în milimetri. Merge și invers: măsori o sârmă existentă și vezi pentru ce frecvență a fost tăiată.",
      "howItWorks": [
        "Lungimea de undă este viteza luminii împărțită la frecvență. Un dipol în semiundă are jumătate din ea de la vârf la vârf; fiecare braț, la fel ca monopolul în sfert de undă, are un sfert.",
        "O sârmă reală intră în rezonanță puțin mai scurtă decât în spațiu liber. Factorul de scurtare acoperă acest lucru: 0,95 este valoarea de pornire obișnuită pentru sârmă subțire neizolată, iar izolația cere de obicei o bucată puțin mai scurtă.",
        "Modul invers rezolvă aceeași formulă pentru frecvență, ca să poți verifica o antenă de schimb sau o sârmă de receptor fără marcaj."
      ],
      "factorsTitle": "Lungimea optimă pe drona ta poate fi diferită. Ea depinde de:",
      "factors": [
        "Grosimea sârmei și izolația, care schimbă factorul de scurtare.",
        "Cadrul: fibra de carbon, motoarele, bateria și firele din apropiere dezacordează antena.",
        "Montajul: unghiul, distanța față de carbon și forma punctului de alimentare.",
        "Intervalul exact de frecvențe pe care sare radioul.",
        "Precizia tăierii: la 2,4 GHz, un milimetru mută rezonanța cu circa 80 MHz.",
        "Antenele video cu polarizare circulară, care nu se pot construi după aceste cifre."
      ],
      "disclaimer": "Calculatorul oferă o lungime de pornire, nu o antenă acordată. Taie puțin mai lung, apoi verifică cu un analizor de antenă sau VNA înainte să emiți și nu alimenta niciodată un emițător fără antenă. fpvdrone.racing nu își asumă răspunderea pentru decizii sau rezultate bazate pe aceste cifre."
    }
  },
  "vswr": {
    "slug": "vswr-calculator",
    "url": {
      "en": "https://fpvdrone.racing/tools/vswr-calculator",
      "ro": "https://fpvdrone.racing/ro/tools/vswr-calculator"
    },
    "sources": [
      {
        "label": "Standing wave ratio (Wikipedia)",
        "url": "https://en.wikipedia.org/wiki/Standing_wave_ratio"
      },
      {
        "label": "Return loss (Wikipedia)",
        "url": "https://en.wikipedia.org/wiki/Return_loss"
      },
      {
        "label": "Mismatch loss (Wikipedia)",
        "url": "https://en.wikipedia.org/wiki/Mismatch_loss"
      }
    ],
    "en": {
      "title": "VSWR Calculator for FPV Antennas",
      "intro": "Enter what your analyzer shows: VSWR, return loss or forward and reflected power. You get the other values, the share of power that reaches the antenna and the video channels closest to the frequency where the antenna measures best.",
      "howItWorks": [
        "The reflection coefficient is (VSWR − 1) ÷ (VSWR + 1). Return loss is −20 × log10 of it, and the share of power reflected back is its square.",
        "Mismatch loss is −10 × log10 of (1 − reflected share). Free-space range changes with the square root of the power, so the calculator also shows the approximate range lost.",
        "Antennas are rarely best exactly on a channel. Enter the frequency of the lowest VSWR and the list shows the nearest analog and digital channels, using the same channel tables as our channel calculator."
      ],
      "factorsTitle": "Real results can differ. They depend on:",
      "factors": [
        "The analyzer or VNA: calibration, cables and adapters change the reading.",
        "The surroundings during the test: hands, metal and carbon near the antenna move the result.",
        "Cable loss, which hides a mismatch and makes VSWR look better than it is.",
        "Efficiency and radiation pattern: a low VSWR does not prove a good antenna.",
        "Temperature and damage to the antenna or connector.",
        "Local rules on which channels and how much power you may use."
      ],
      "disclaimer": "This calculator converts your measurements; it cannot check the antenna itself. Do not transmit with a damaged or missing antenna, and use only legal channels and power. fpvdrone.racing accepts no liability for decisions or results based on these numbers."
    },
    "ro": {
      "title": "Calculator VSWR pentru antene FPV",
      "intro": "Introdu ce arată analizorul: VSWR, pierderea de întoarcere sau puterea directă și reflectată. Primești celelalte valori, cât din putere ajunge în antenă și canalele video cele mai apropiate de frecvența la care antena măsoară cel mai bine.",
      "howItWorks": [
        "Coeficientul de reflexie este (VSWR − 1) ÷ (VSWR + 1). Pierderea de întoarcere este −20 × log10 din el, iar partea de putere reflectată este pătratul lui.",
        "Pierderea prin dezadaptare este −10 × log10 din (1 − partea reflectată). Raza în spațiu liber se schimbă cu rădăcina pătrată a puterii, așa că vezi și raza pierdută, aproximativ.",
        "O antenă este rar optimă exact pe un canal. Introdu frecvența cu cel mai mic VSWR și lista arată cele mai apropiate canale analog și digitale, din aceleași tabele ca în calculatorul nostru de canale."
      ],
      "factorsTitle": "Rezultatele reale pot fi diferite. Ele depind de:",
      "factors": [
        "Analizorul sau VNA: calibrarea, cablurile și adaptoarele schimbă citirea.",
        "Mediul în timpul testului: mâinile, metalul și carbonul de lângă antenă mută rezultatul.",
        "Pierderea din cablu, care ascunde dezadaptarea și face VSWR să pară mai bun.",
        "Eficiența și diagrama de radiație: un VSWR mic nu dovedește o antenă bună.",
        "Temperatura și deteriorarea antenei sau a conectorului.",
        "Regulile locale privind canalele și puterea permise."
      ],
      "disclaimer": "Calculatorul transformă măsurătorile tale; nu poate verifica antena în sine. Nu emite cu o antenă deteriorată sau lipsă și folosește doar canale și puteri legale. fpvdrone.racing nu își asumă răspunderea pentru decizii sau rezultate bazate pe aceste cifre."
    }
  }
} as const;

export type ToolKey = keyof typeof TOOL_TEXTS;
export type Locale = "en" | "ro";
