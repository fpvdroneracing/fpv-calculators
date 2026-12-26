// Generated from fpvdrone.racing site data by the maintainer. Do not edit by hand.
export const PAGE = {
  "slug": "fpv-imd-calculator",
  "url": {
    "en": "https://fpvdrone.racing/tools/fpv-imd-calculator",
    "ro": "https://fpvdrone.racing/ro/tools/fpv-imd-calculator"
  },
  "sources": [
    {
      "label": "IMDTabler source code (rating formula)",
      "url": "https://github.com/ethomas997/IMDTabler"
    },
    {
      "label": "DJI O4 Air Unit Series user manual",
      "url": "https://dl.djicdn.com/downloads/DJI_O4_Air_Unit_Series/UM/DJI_O4_Air_Unit_Series_User_Manual_v1.0_en.pdf"
    },
    {
      "label": "DJI O3 Air Unit support",
      "url": "https://www.dji.com/support/product/o3-air-unit"
    },
    {
      "label": "HDZero VTX user manual",
      "url": "https://hd-zero.github.io/hdzero-vtx-docs/latest/vtx_user_manual/"
    },
    {
      "label": "Walksnail Goggles L manual",
      "url": "https://cdn.shopify.com/s/files/1/0036/3921/4169/files/Goggles_L_manual_V1.1.pdf"
    },
    {
      "label": "itsFPV channel map (community data)",
      "url": "https://itsfpv.de/pages/channel-map"
    }
  ],
  "en": {
    "title": "FPV Frequency & IMD Calculator",
    "intro": "Enter the video channels of your group. The calculator shows which pilots disturb each other, scores analog sets from 0 to 100 and checks whether harmonics of control links or 1.2/1.3 GHz video land on a receiver. It can also search for the best set for 2 to 6 pilots.",
    "sections": [
      {
        "heading": "How to read the result",
        "items": [
          {
            "term": "CLEAN",
            "text": "no channels overlap, no pair is closer than the minimum spacing and no third-order product comes near a channel in use."
          },
          {
            "term": "RISK",
            "text": "a product lands within 35 MHz of an analog channel, covers 1–49% of a digital channel, or two channels are too close."
          },
          {
            "term": "CONFLICT",
            "text": "two channels share part of the band, a product falls inside an analog channel, or a product covers at least half of a digital channel."
          },
          {
            "term": "Score",
            "text": "the IMDTabler rating, for analog-only sets. 100 means that no product comes within 35 MHz of a channel. A six-pilot set scores low by nature: the well-known IMD6C set gets 29."
          },
          {
            "term": "Harmonics",
            "text": "HIT means the bands cross, NEAR means the gap is within the guard. Harmonics 2 and 3 are marked strong, 4 and 5 weak."
          }
        ]
      },
      {
        "heading": "What is IMD",
        "paragraphs": [
          "When two transmitters work close to each other, their signals mix in the output stages and in the receivers. The strongest extra signals next to the band appear at 2 × f1 − f2 and 2 × f2 − f1. These are third-order intermodulation products.",
          "Example: R1 is 5658 MHz and R2 is 5695 MHz. Their products are 5621 and 5732 MHz. The second one is exactly R3, so a third pilot on R3 gets noise although nobody else uses that channel.",
          "Equal spacing between channels always gives this result. Good sets use uneven gaps."
        ]
      },
      {
        "heading": "Analog vs digital",
        "paragraphs": [
          "An analog transmitter is treated as a 20 MHz channel with a strong carrier in the middle, so its products are points. A digital system fills its whole channel, which is 17 to 40 MHz wide here. Products that involve a digital system are bands wider than the channels themselves, and the calculator reports how much of the victim's channel they cover.",
          "A digital signal over an analog channel looks like wideband noise and brings snow into the picture. An analog carrier inside a digital channel removes a narrow part of it. The table “Who affects whom” names the cause for every pair.",
          "The limits of 1% and 50% for digital systems are working values of this calculator. No manufacturer publishes such limits."
        ]
      }
    ],
    "limitationsTitle": "Limitations",
    "limitations": [
      "Only frequencies are compared. A pilot 300 m away and a pilot next to you count the same.",
      "Products of three transmitters (f1 + f2 − f3) and fifth-order products are not calculated.",
      "Digital channels were checked on 2026-12-26. DJI O3 and O4 standard channels, HDZero channels and Walksnail channels come from the manufacturers. Channel widths of HDZero and the race channels of DJI O4 and Walksnail come from the itsFPV community map.",
      "Channels that are available only after a firmware unlock, and the L band, are not listed.",
      "The calculator does not know which channels are legal in your country."
    ],
    "disclaimer": "This calculator checks frequencies only. Transmit power, distance between pilots, antenna and filter quality change the real result. Allowed channels and power limits differ by country: check the rules where you fly. We accept no liability for interference, loss of video or damage that follows from using this result."
  },
  "ro": {
    "title": "Calculator de frecvențe FPV și IMD",
    "intro": "Introdu canalele video ale grupului. Calculatorul arată care piloți se deranjează între ei, dă seturilor analogice un scor de la 0 la 100 și verifică dacă armonicele radiocomenzii sau ale video-ului pe 1,2/1,3 GHz cad peste un receptor. Poate căuta și cel mai bun set pentru 2–6 piloți.",
    "sections": [
      {
        "heading": "Cum citești rezultatul",
        "items": [
          {
            "term": "CURAT",
            "text": "niciun canal nu se suprapune cu altul, nicio pereche nu este sub distanța minimă și niciun produs de ordinul trei nu ajunge lângă un canal folosit."
          },
          {
            "term": "RISC",
            "text": "un produs cade la mai puțin de 35 MHz de un canal analogic, acoperă 1–49% dintr-un canal digital sau două canale sunt prea apropiate."
          },
          {
            "term": "CONFLICT",
            "text": "două canale împart o porțiune din bandă, un produs cade în interiorul unui canal analogic sau acoperă cel puțin jumătate dintr-un canal digital."
          },
          {
            "term": "Scor",
            "text": "punctajul IMDTabler, doar pentru seturi analogice. 100 înseamnă că niciun produs nu ajunge la mai puțin de 35 MHz de un canal. Un set pentru șase piloți are mereu scor mic: cunoscutul set IMD6C primește 29."
          },
          {
            "term": "Armonice",
            "text": "DIRECT înseamnă că benzile se intersectează, APROAPE înseamnă că distanța este sub marja aleasă. Armonicele 2 și 3 sunt marcate ca puternice, 4 și 5 ca slabe."
          }
        ]
      },
      {
        "heading": "Ce este IMD",
        "paragraphs": [
          "Când două emițătoare lucrează aproape unul de altul, semnalele lor se amestecă în etajele de ieșire și în receptoare. Cele mai puternice semnale suplimentare din apropierea benzii apar la 2 × f1 − f2 și 2 × f2 − f1. Acestea sunt produsele de intermodulație de ordinul trei.",
          "Exemplu: R1 este 5658 MHz, iar R2 este 5695 MHz. Produsele lor sunt 5621 și 5732 MHz. Al doilea este exact R3, așa că un al treilea pilot pe R3 primește zgomot, deși nimeni altcineva nu folosește acel canal.",
          "Distanțele egale între canale duc mereu la acest rezultat. Seturile bune au distanțe inegale."
        ]
      },
      {
        "heading": "Analogic și digital",
        "paragraphs": [
          "Un emițător analogic este tratat ca un canal de 20 MHz cu o purtătoare puternică la mijloc, deci produsele lui sunt puncte. Un sistem digital își umple tot canalul, care aici are între 17 și 40 MHz. Produsele în care intră un sistem digital sunt benzi mai late decât canalele, iar calculatorul arată cât din canalul afectat acoperă.",
          "Un semnal digital peste un canal analogic se vede ca zgomot de bandă largă și aduce purici în imagine. O purtătoare analogică într-un canal digital îi strică o porțiune îngustă. Tabelul „Cine pe cine afectează” arată cauza pentru fiecare pereche.",
          "Limitele de 1% și 50% pentru sistemele digitale sunt valori de lucru ale acestui calculator. Niciun producător nu publică astfel de limite."
        ]
      }
    ],
    "limitationsTitle": "Limitări",
    "limitations": [
      "Se compară doar frecvențele. Un pilot aflat la 300 m și unul de lângă tine contează la fel.",
      "Produsele a trei emițătoare (f1 + f2 − f3) și cele de ordinul cinci nu sunt calculate.",
      "Canalele digitale au fost verificate la 2026-12-26. Canalele standard DJI O3 și O4, canalele HDZero și Walksnail provin de la producători. Lățimile canalelor HDZero și canalele de curse DJI O4 și Walksnail provin din harta comunității itsFPV.",
      "Canalele disponibile doar după deblocarea firmware-ului și banda L nu apar în listă.",
      "Calculatorul nu știe ce canale sunt legale în țara ta."
    ],
    "disclaimer": "Acest calculator verifică doar frecvențele. Puterea de emisie, distanța dintre piloți, antenele și calitatea filtrelor schimbă rezultatul real. Canalele permise și limitele de putere diferă de la o țară la alta: verifică regulile din locul în care zbori. fpvdrone.racing nu își asumă nicio răspundere pentru interferențe, pierderea imaginii sau daune rezultate din folosirea acestui rezultat."
  }
} as const;
