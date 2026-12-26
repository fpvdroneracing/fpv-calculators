// Generated from fpvdrone.racing site data by the maintainer. Do not edit by hand.
export const PAGE = {
  "slug": "motor-noise-filter-calculator",
  "url": {
    "en": "https://fpvdrone.racing/tools/motor-noise-filter-calculator",
    "ro": "https://fpvdrone.racing/ro/tools/motor-noise-filter-calculator"
  },
  "sources": [
    {
      "label": "Betaflight 2026.12.2: RPM filter code",
      "url": "https://github.com/betaflight/betaflight/blob/2026.12.2/src/main/flight/rpm_filter.c"
    },
    {
      "label": "Betaflight 2026.12.2: RPM filter defaults",
      "url": "https://github.com/betaflight/betaflight/blob/2026.12.2/src/main/pg/rpm_filter.c"
    },
    {
      "label": "Betaflight 2026.12.2: gyro filter defaults",
      "url": "https://github.com/betaflight/betaflight/blob/2026.12.2/src/main/sensors/gyro.h"
    },
    {
      "label": "Betaflight 2026.12.2: D-term filter defaults",
      "url": "https://github.com/betaflight/betaflight/blob/2026.12.2/src/main/flight/pid.h"
    },
    {
      "label": "Mini Quad Test Bench: motor test data",
      "url": "https://www.miniquadtestbench.com/"
    }
  ],
  "en": {
    "title": "Motor Noise & RPM Filter Calculator",
    "intro": "Enter motor KV, battery and prop. The calculator shows at which frequencies the motors make noise from idle to full throttle, which part the Betaflight RPM filter follows and whether noise folds back at your PID loop rate. The defaults are a 5-inch quad on 6S.",
    "sections": [
      {
        "heading": "How to read the chart",
        "items": [
          {
            "term": "Blue bars",
            "text": "the range of each harmonic from idle to max RPM. A filled bar is followed by the RPM filter, an outlined bar is not."
          },
          {
            "term": "Hatched part",
            "text": "noise above the Nyquist limit. The dashed mark shows where noise at max RPM appears after reflection."
          },
          {
            "term": "White triangle",
            "text": "the frequency at the chosen throttle. RPM does not grow evenly with throttle on a real motor, so read it as approximate."
          },
          {
            "term": "Grey strips",
            "text": "the control band up to 100 Hz (a working value of this calculator) and the default cutoff ranges of the first D-term and gyro lowpass filters in Betaflight 2026.12."
          }
        ]
      },
      {
        "heading": "Where motor noise comes from",
        "paragraphs": [
          "A motor and prop that are slightly out of balance shake the frame once per turn. At 30 000 RPM that is 500 times per second, or 500 Hz. This is the fundamental, 1×.",
          "The same motor also makes noise at two and three times that frequency. Each blade adds a push of its own, so a three-blade prop is felt at 3×. The calculator marks that harmonic as blade pass.",
          "Max RPM is KV × cells × cell voltage × load factor. The load factor is the share of no-load RPM the motor reaches with a prop. The default of 0.75 is on the high side, so the bars show the upper limit. If you have a thrust test or a log, enter max RPM directly."
        ]
      },
      {
        "heading": "RPM filter basics",
        "paragraphs": [
          "With bidirectional DShot the ESC reports the speed of every motor, and Betaflight puts narrow notches exactly on the noise. It needs the right pole count: with a wrong number the notches sit at the wrong frequency.",
          "The notch does not act below 100 Hz (rpm_filter_min_hz) and fades in up to 150 Hz. That is 6000 and 9000 RPM for the fundamental. Many quads idle below that, and it is normal.",
          "The filter also stops following a motor above 48% of the PID loop rate: 3840 Hz at 8 kHz, 1920 Hz at 4 kHz."
        ]
      },
      {
        "heading": "Aliasing explained",
        "paragraphs": [
          "Filters see the gyro signal at the PID loop rate. Anything above half that rate, the Nyquist limit, folds back and looks like a lower frequency. At 3.2 kHz a 1843 Hz harmonic appears at 1357 Hz.",
          "It becomes a problem when the noise reaches the loop rate itself, because it then folds back close to 0 Hz, where the controller works. Small motors with very high KV can get there with the third harmonic.",
          "Betaflight filters the gyro before it reduces the rate, so part of this noise is removed earlier. The calculator shows the worst case."
        ]
      }
    ],
    "limitationsTitle": "Limitations",
    "limitations": [
      "The calculator does not suggest lowpass cutoffs and never tells you to turn a filter off. A wrong change there can overheat motors.",
      "Frame resonance, worn bearings, bent shafts and prop wash are not included.",
      "Names and defaults are read from the source code of Betaflight 2026.12.2. The RPM filter settings are the same in 4.5.2; other versions can differ. INAV and ArduPilot are not covered.",
      "The limits of 100, 150 and 250 Hz in the warnings are working values of this calculator."
    ],
    "disclaimer": "This calculator estimates where motor noise sits from KV, voltage and a load factor. Real RPM depends on the propeller, battery sag and airspeed. Use it as a starting point, confirm with a blackbox log, and check motor temperature after a short hover whenever you change filters. We accept no liability for damage that follows from using this result."
  },
  "ro": {
    "title": "Calculator zgomot motoare și filtru RPM",
    "intro": "Introdu KV-ul motorului, bateria și elicea. Calculatorul arată la ce frecvențe fac zgomot motoarele, de la ralanti la accelerație maximă, ce parte urmărește filtrul RPM din Betaflight și dacă zgomotul se reflectă la rata buclei PID. Valorile inițiale sunt pentru o dronă de 5 inci pe 6S.",
    "sections": [
      {
        "heading": "Cum citești graficul",
        "items": [
          {
            "term": "Barele albastre",
            "text": "intervalul fiecărei armonice, de la ralanti la turația maximă. O bară plină este urmărită de filtrul RPM, una cu contur nu este."
          },
          {
            "term": "Partea hașurată",
            "text": "zgomotul de peste limita Nyquist. Semnul întrerupt arată unde apare, după reflexie, zgomotul de la turația maximă."
          },
          {
            "term": "Triunghiul alb",
            "text": "frecvența la accelerația aleasă. La un motor real turația nu crește uniform cu accelerația, deci valoarea este aproximativă."
          },
          {
            "term": "Benzile gri",
            "text": "banda de control până la 100 Hz (valoare de lucru a acestui calculator) și intervalele implicite de tăiere ale primelor filtre trece-jos D-term și gyro din Betaflight 2026.12."
          }
        ]
      },
      {
        "heading": "De unde vine zgomotul motoarelor",
        "paragraphs": [
          "Un motor cu elice ușor dezechilibrate scutură cadrul o dată la fiecare rotație. La 30 000 rot/min asta înseamnă de 500 de ori pe secundă, adică 500 Hz. Aceasta este fundamentala, 1×.",
          "Același motor face zgomot și la de două și de trei ori această frecvență. Fiecare pală adaugă propriul impuls, așa că o elice cu trei pale se simte la 3×. Calculatorul marchează această armonică drept trecerea palelor.",
          "Turația maximă este KV × celule × tensiunea pe celulă × factorul de sarcină. Factorul de sarcină arată ce parte din turația fără sarcină atinge motorul cu elice. Valoarea implicită 0,75 este spre limita de sus, deci barele arată maximul la care te poți aștepta. Dacă ai un test de tracțiune sau un log, introdu direct turația maximă."
        ]
      },
      {
        "heading": "Filtrul RPM pe scurt",
        "paragraphs": [
          "Cu DShot bidirecțional, ESC-ul raportează turația fiecărui motor, iar Betaflight pune filtre înguste (notch) exact pe zgomot. Are nevoie de numărul corect de poli: cu un număr greșit, filtrele ajung la altă frecvență.",
          "Filtrul nu acționează sub 100 Hz (rpm_filter_min_hz) și intră treptat până la 150 Hz. Pentru fundamentală asta înseamnă 6000 și 9000 rot/min. Multe drone au ralantiul sub această valoare și este normal.",
          "Filtrul încetează să urmărească motorul și peste 48% din rata buclei PID: 3840 Hz la 8 kHz, 1920 Hz la 4 kHz."
        ]
      },
      {
        "heading": "Ce este aliasing-ul",
        "paragraphs": [
          "Filtrele văd semnalul giroscopului la rata buclei PID. Tot ce depășește jumătate din această rată, limita Nyquist, se reflectă și arată ca o frecvență mai joasă. La 3,2 kHz, o armonică de 1843 Hz apare la 1357 Hz.",
          "Devine o problemă când zgomotul ajunge chiar la rata buclei, pentru că atunci se reflectă aproape de 0 Hz, unde lucrează controlerul. Motoarele mici cu KV foarte mare pot ajunge acolo cu armonica a treia.",
          "Betaflight filtrează semnalul giroscopului înainte să reducă rata, deci o parte din acest zgomot dispare mai devreme. Calculatorul arată cazul cel mai rău."
        ]
      }
    ],
    "limitationsTitle": "Limitări",
    "limitations": [
      "Calculatorul nu propune frecvențe de tăiere pentru filtrele trece-jos și nu îți spune niciodată să oprești un filtru. O schimbare greșită acolo poate supraîncălzi motoarele.",
      "Rezonanța cadrului, rulmenții uzați, axurile îndoite și turbulența elicelor (prop wash) nu sunt incluse.",
      "Numele și valorile implicite sunt citite din codul sursă Betaflight 2026.12.2. Setările filtrului RPM sunt aceleași în 4.5.2; alte versiuni pot diferi. INAV și ArduPilot nu sunt acoperite.",
      "Limitele de 100, 150 și 250 Hz din avertismente sunt valori de lucru ale acestui calculator."
    ],
    "disclaimer": "Acest calculator estimează unde se află zgomotul motoarelor pe baza KV-ului, a tensiunii și a unui factor de sarcină. Turația reală depinde de elice, de căderea de tensiune a bateriei și de viteza de zbor. Folosește rezultatul ca punct de plecare, confirmă-l cu un log blackbox și verifică temperatura motoarelor după un zbor staționar scurt de fiecare dată când schimbi filtrele. fpvdrone.racing nu își asumă nicio răspundere pentru daune rezultate din folosirea acestui rezultat."
  }
} as const;
