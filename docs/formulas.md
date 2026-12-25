# Formulas and sources

The same explanations as on the calculator pages of fpvdrone.racing. The code is in `packages/core/src`.

## ND Filter Calculator for Drone Video

Code: [`nd.ts`](../packages/core/src/nd.ts). Online: <https://fpvdrone.racing/tools/nd-filter-calculator>

- The 180° rule sets the shutter time to half the frame interval: 1/(2 × frame rate), so 30 fps means 1/60 s. This gives the natural motion blur people expect from video.
- Each ND stop halves the light. An NDx filter lets through 1/x of the light, so it removes log2(x) stops: ND8 removes 3 stops, ND64 removes 6.
- The stops needed are log2(target shutter time ÷ shutter time without a filter). When you choose light conditions instead of a measured shutter, the calculator estimates the shutter from the exposure value: t = N² ÷ 2^(EV100 + log2(ISO/100)).

Real results can differ. They depend on:

- Light changing during the shoot: clouds, sun height, and reflections from snow, water or sand.
- Your camera's metering, exposure mode, ISO and aperture; auto ISO can change the result.
- The real density of the filter, which can differ from its nominal value, especially with variable ND filters.
- Filter quality: colour cast, vignetting and loss of sharpness are not modelled here.
- Your camera's limits: lowest ISO, fixed or limited aperture and the shutter range of your drone.
- Creative choice: fast FPV or sports shots sometimes look better with a faster shutter than the 180° rule.
- Rounding: filters come in whole steps, so the closest filter is rarely an exact match.

This calculator gives an estimate for planning only. Always check exposure on the drone's screen (histogram, zebras) before you record. fpvdrone.racing accepts no liability for decisions or results based on these numbers.

Sources:

- [Exposure value (Wikipedia, after ANSI PH2.7)](https://en.wikipedia.org/wiki/Exposure_value)
- [Neutral-density filter (Wikipedia)](https://en.wikipedia.org/wiki/Neutral-density_filter)
- [B&H: A guide to neutral density filters](https://www.bhphotovideo.com/explora/photography/hands-on-review/a-guide-to-neutral-density-filters)
- [Shutter angle and the 180-degree rule](https://www.dfirentals.com/news/what-is-shutter-angle-180-degree-rule)

## GSD Calculator for Drone Mapping

Code: [`gsd.ts`](../packages/core/src/gsd.ts). Online: <https://fpvdrone.racing/tools/gsd-calculator>

- GSD = sensor width (mm) × flight height (m) × 100 ÷ (real focal length (mm) × image width (px)). This is the formula published by photogrammetry software makers such as Pix4D.
- Use the real focal length of the lens, not the 35 mm equivalent printed in most drone brochures; the equivalent value gives a wrong GSD.
- With front and side overlap, the distance between photos is the photo's ground height × (1 − front overlap), and between flight lines the ground width × (1 − side overlap). The calculator assumes the long side of the image runs across the flight line.
- For an area, the length of the flight lines is about the area ÷ the distance between lines. Time on the lines = that length ÷ flight speed, the time between photos = the distance between photos ÷ speed, and the batteries needed = that time ÷ the usable minutes of one battery, rounded up.

Real results can differ. They depend on:

- Height above the ground, not above the take-off point: slopes, buildings and trees change the real GSD across the site.
- The real focal length and sensor size of your camera; crop modes, digital zoom and video modes change them.
- The image size and aspect ratio set in the camera (for example 4:3 versus 16:9, or reduced resolution).
- Camera tilt: oblique photos have a larger GSD that changes across the frame.
- Motion blur, focus, light, lens distortion and image compression, which lower the detail you can actually use.
- Wind, GPS accuracy and how well the drone holds its height and line.
- Your mapping app and processing settings. GSD is not positional accuracy: that needs ground control points or RTK and a survey workflow.
- The photo count is a rough minimum; edges, turns and extra lines add more.
- The mission time counts the flight lines only: turns, the flight to and from the area, wind and battery swaps add more, and your camera must be able to shoot at the interval shown.

This calculator gives an estimate for planning only. Check the plan in your flight app and the camera maker's specifications. It is not a survey: cadastral and legal measurements require a licensed surveyor. fpvdrone.racing accepts no liability for decisions or results based on these numbers.

Sources:

- [Pix4D: ground sampling distance](https://support.pix4d.com/hc/en-us/articles/202557469)
- [Pix4D: selecting the image acquisition plan](https://support.pix4d.com/hc/en-us/articles/202559809)
- [DJI Enterprise: ground sample distance](https://enterprise-insights.dji.com/blog/ground-sample-distance)

## FPV Range Calculator

Code: [`range.ts`](../packages/core/src/range.ts). Online: <https://fpvdrone.racing/tools/fpv-range-calculator>

- Free-space path loss in dB is 20·log10(distance in km) + 20·log10(frequency in MHz) + 32.45 (ITU-R P.525). It grows by 6 dB every time the distance doubles.
- The link works while transmitter power + both antenna gains − path loss stays above the receiver sensitivity plus a fade margin. The calculator solves this for the distance.
- The first Fresnel zone is the oval space around the straight line between the antennas; at mid-path its radius is about 8.65 × √(distance in km ÷ frequency in GHz) metres, and at least 60 % of it should stay clear (ITU-R P.530). Ground, trees or buildings inside it weaken the signal.

Real range can be much shorter. It depends on:

- Obstacles and terrain: trees, buildings, hills and the ground itself block or reflect the signal.
- Antenna orientation, polarisation and condition, and your body or the frame blocking the antenna.
- Interference from other transmitters, Wi-Fi and other pilots on nearby channels.
- The real output power and receiver sensitivity, which can differ from the datasheet and change with temperature.
- Weather, humidity and the height of both antennas above the ground.
- The fade margin you choose: a smaller margin gives a bigger number but a less reliable link.
- The law: the calculator does not check the power limits of your country, and in the EU you must keep the drone within visual line of sight (with FPV goggles, through an observer).

This calculator gives a theoretical estimate only, not a safe flying distance. Keep within the legal power limits and the visual line of sight rules where you fly. fpvdrone.racing accepts no liability for decisions or results based on these numbers.

Sources:

- [ITU-R P.525: free-space attenuation](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.525-5-202411-I!!PDF-E.pdf)
- [ITU-R P.530: Fresnel zone clearance](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.530-16-201507-S!!PDF-E.pdf)
- [CEPT ERC/REC 70-03 (short range devices)](https://docdb.cept.org/download/4635)
- [ANCOM RO-IR 01 (Romania)](https://www.ancom.ro/wp-content/uploads/ancom/links_files/RO-IR01-SRD-nespecifice_RED_ro_V2.pdf)
- [Campbell Scientific: link budget](https://s.campbellsci.com/documents/us/technical-papers/link-budget.pdf)

## Drone Flight Time Calculator

Code: [`flighttime.ts`](../packages/core/src/flighttime.ts). Online: <https://fpvdrone.racing/tools/flight-time-calculator>

- Flight time in minutes = usable capacity in amp-hours ÷ average current in amps × 60. A 1500 mAh pack used to 80 % at 20 A average gives 1.2 ÷ 20 × 60 = 3.6 minutes.
- If you do not know the current, it can be estimated from power: hover power in watts ≈ all-up weight in grams ÷ hover efficiency in grams per watt, and current = power ÷ pack voltage.
- Pilots rarely use the whole pack: landing with a reserve protects the battery and leaves time for the unexpected.

Real flight time can differ. It depends on:

- Flying style: punch-outs, fast forward flight and freestyle draw far more current than hovering.
- Wind, gusts and climbing, which add load.
- Temperature: cold batteries deliver less capacity and sag more.
- Battery age, health and real capacity, which is often below the label.
- All-up weight, including a camera, filters or a bigger battery.
- Propellers, motors and the efficiency you assume; the g/W value is only an estimate.
- Your landing reserve and low-voltage warnings, which end the flight before the pack is empty.

This calculator gives an estimate for planning only. Always watch battery voltage and warnings in flight and land with a reserve. fpvdrone.racing accepts no liability for decisions or results based on these numbers.

Sources:

- [Tattu: LiPo runtime and depth of discharge](https://www.tattuworld.com/resources/what-is-a-28s-lipo-battery-for-drones.html)
- [Rotorama LiPo manual (cell voltages)](https://www.rotorama.com/assets/docs/d606636e562cad741a5c4abb5aff7849/51869-1/manual-lipo-8s-en_6b0adbfb8c113.pdf)

## Motor KV Calculator: KV to RPM and Tip Speed

Code: [`kv.ts`](../packages/core/src/kv.ts). Online: <https://fpvdrone.racing/tools/motor-kv-calculator>

- KV is the number of revolutions per minute a motor turns per volt with no load. No-load RPM = KV × voltage, so a 1950 KV motor on a full 6S pack (6 × 4.2 V = 25.2 V) spins up to about 49 140 RPM without a propeller.
- Tip speed in metres per second = RPM × π × propeller diameter in metres ÷ 60. A 5-inch propeller at 49 140 RPM would move its tips at about 327 m/s.
- The speed of sound in air is about 343 m/s at 20 °C. Tips that approach it get less efficient and much louder.

Real RPM is lower. It depends on:

- Load: a propeller slows the motor, so loaded RPM is clearly below the no-load figure.
- Battery voltage, which drops under load and as the pack empties.
- The motor's real KV, which can differ from the label, and its temperature.
- ESC settings such as timing and protocol, and the throttle you actually use.
- Propeller pitch, blade count and size, which change the load.
- Air temperature and altitude, which change the speed of sound and the air density.

This calculator gives an estimate for comparison and planning only, not a measured value. Check your motor and propeller makers' limits. fpvdrone.racing accepts no liability for decisions or results based on these numbers.

Sources:

- [Tattu: motor KV](https://www.tattuworld.com/resources/fpv-motor-vs-uav-motor-what-is-the-difference.html)
- [ERAU: propellers and tip Mach number](https://eaglepubs.erau.edu/introductiontoaerospaceflightvehicles/chapter/propellers/)
- [Speed of sound (Wikipedia)](https://en.wikipedia.org/wiki/Speed_of_sound)

## LiPo Battery Calculator

Code: [`lipo.ts`](../packages/core/src/lipo.ts). Online: <https://fpvdrone.racing/tools/lipo-battery-calculator>

- Charge current in amps = capacity in amp-hours × charge rate in C. At 1C a 1500 mAh pack charges at 1.5 A. For identical packs charged in parallel the capacities add up: three 1500 mAh packs at 1C need 4.5 A.
- Maximum continuous current = capacity in amp-hours × the C rating on the label. A 1500 mAh 100C pack is rated for 150 A. Makers measure C ratings in different ways, so treat the figure as an upper bound.
- Pack voltage = cells × cell voltage: 4.20 V per cell when full (4.35 V for LiHV), 3.70 V nominal (3.80 V for LiHV), 3.80–3.85 V for storage, and about 3.5 V per cell as the point to land.
- Energy in watt-hours = capacity in amp-hours × nominal pack voltage. Airlines use this number: up to 100 Wh per battery in carry-on, 100–160 Wh only with airline approval.

Real values can differ. They depend on:

- The battery maker's own limits for charge rate and voltage, which always come first.
- The real capacity and health of the pack; old, puffed or damaged packs must not be charged.
- C ratings on labels, which are often optimistic and are not measured to one common standard.
- Temperature: cold or hot packs accept less current and deliver less.
- Your charger: its power limit, balance current and accuracy. A charger that cannot give the power will charge more slowly.
- Parallel charging adds risk: the packs must have the same cell count, similar capacity and nearly the same voltage before they are joined.
- Airline and country rules for lithium batteries, which can be stricter than the IATA guidance and change over time.

This calculator gives an estimate for planning only. Follow the battery and charger maker's instructions, charge in a fire-safe place and never leave a charge unattended. fpvdrone.racing accepts no liability for decisions or results based on these numbers.

Sources:

- [Oscar Liang: how to use LiPo batteries for FPV drones](https://oscarliang.com/lipo-battery-guide/)
- [Oscar Liang: LiPo parallel charging safety guide](https://oscarliang.com/parallel-charging-multiple-lipo/)
- [IATA: safe travel with lithium batteries](https://www.iata.org/en/youandiata/travelers/batteries/)
- [Rotorama LiPo manual (cell voltages)](https://www.rotorama.com/assets/docs/d606636e562cad741a5c4abb5aff7849/51869-1/manual-lipo-8s-en_6b0adbfb8c113.pdf)

## Thrust-to-Weight Ratio Calculator for Drones

Code: [`thrust.ts`](../packages/core/src/thrust.ts). Online: <https://fpvdrone.racing/tools/thrust-to-weight-calculator>

- Thrust-to-weight ratio = total maximum thrust ÷ all-up weight. Total thrust is the maximum thrust of one motor, taken from its thrust table for your propeller and battery, multiplied by the number of motors. Four motors at 1500 g on a 650 g quad give 6000 ÷ 650 = 9.2:1.
- The share of maximum thrust needed to hover is 1 ÷ ratio. At 2:1 the motors work at half of their maximum thrust just to hold the craft in the air; at 5:1 they need a fifth.
- The verdict follows published rules of thumb: at least 2:1 to fly at all, 3:1 to 5:1 for cinematic flying and cruising, 5:1 and more for freestyle, 10:1 and more for racing.

Real results can differ. They depend on:

- Thrust tables are measured on a bench in still air. In flight, thrust falls as speed rises, and frame arms block part of the airflow.
- Battery voltage: thrust figures are given for a set voltage and drop as the pack sags and empties.
- The exact propeller. A different pitch, blade count or brand changes thrust and current a lot.
- Whether the battery and ESCs can deliver the current that maximum thrust needs.
- Air density: altitude and heat reduce thrust.
- The real all-up weight, including the battery, camera, mounts and filters.
- Pilot skill and tuning. A high ratio is harder to control precisely, and the style limits are rules of thumb, not standards.

This calculator gives an estimate for planning only. Test a new build carefully in a safe, open place before you fly near people or property. fpvdrone.racing accepts no liability for decisions or results based on these numbers.

Sources:

- [Oscar Liang: how to choose FPV drone motors (thrust requirements)](https://oscarliang.com/motors/)
- [Thrust-to-weight ratio (Wikipedia)](https://en.wikipedia.org/wiki/Thrust-to-weight_ratio)
