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

## Fresnel Zone Calculator for FPV

Code: [`fresnel.ts`](../packages/core/src/fresnel.ts). Online: <https://fpvdrone.racing/tools/fresnel-zone-calculator>

- A radio link needs more than a thin straight line: it uses an oval space around it, the Fresnel zone. The radius of the first zone at any point is √(λ × d1 × d2 ÷ (d1 + d2)), where λ is the wavelength and d1 and d2 are the distances to each end (ITU-R P.526).
- A link is normally treated as clear when at least 60 % of the first zone is free (ITU-R P.530). The calculator compares that with the height of the straight line above your obstacle.
- Over longer distances the ground itself rises into the path. That Earth bulge is d1 × d2 ÷ (2 × k × R), with R = 6,371 km and k = 4/3 for normal atmospheric refraction. The calculator subtracts it from the clearance.

Real results can differ. They depend on:

- Terrain: the calculator assumes flat ground with one obstacle. Hills between you and the drone change everything; check them on the line-of-sight map.
- More than one obstacle: trees and buildings along the path add their own losses.
- The real height of trees and roofs, which is easy to underestimate.
- Reflections from water, snow, wet ground or metal, which can weaken the signal even with a clear zone.
- Weather: refraction changes through the day, so the Earth bulge is an average.
- Antennas, transmitter power, receiver sensitivity and interference, which this calculator does not include.

This calculator gives a geometric estimate only. It does not promise a working link or a safe distance. Keep visual line of sight and follow the drone rules where you fly. fpvdrone.racing accepts no liability for decisions or results based on these numbers.

Sources:

- [ITU-R P.526: propagation by diffraction (Fresnel zones)](https://www.itu.int/rec/R-REC-P.526)
- [ITU-R P.530: path clearance](https://www.itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.530-16-201507-S!!PDF-E.pdf)
- [Fresnel zone (Wikipedia)](https://en.wikipedia.org/wiki/Fresnel_zone)

## FPV Antenna Length Calculator: Dipole and Quarter Wave

Code: [`antenna.ts`](../packages/core/src/antenna.ts). Online: <https://fpvdrone.racing/tools/antenna-length-calculator>

- The wavelength is the speed of light divided by the frequency. A half-wave dipole is half of it from tip to tip; each leg, and a quarter-wave monopole, is a quarter.
- A real wire resonates a little shorter than in free space. The shortening factor covers this: 0.95 is the usual starting value for thin bare wire, and insulation usually asks for a slightly shorter piece.
- The reverse mode solves the same formula for frequency, so you can check a replacement antenna or an unmarked receiver wire.

The best length on your drone can differ. It depends on:

- Wire thickness and insulation, which change the shortening factor.
- The frame: carbon fibre, motors, battery and nearby wires detune an antenna.
- The mounting: angle, distance from the carbon and the shape of the feed point.
- The exact frequency range your radio hops over.
- Cutting accuracy: at 2.4 GHz one millimetre shifts the resonance by about 80 MHz.
- Circularly polarised video antennas, which cannot be built from these numbers.

This calculator gives a starting length, not a tuned antenna. Cut slightly long, then check with an antenna analyzer or VNA before you transmit, and never power a transmitter without an antenna. fpvdrone.racing accepts no liability for decisions or results based on these numbers.

Sources:

- [Dipole antenna (Wikipedia)](https://en.wikipedia.org/wiki/Dipole_antenna)
- [Monopole antenna (Wikipedia)](https://en.wikipedia.org/wiki/Monopole_antenna)
- [ARRL: antennas](https://www.arrl.org/antennas)

## VSWR Calculator for FPV Antennas

Code: [`vswr.ts`](../packages/core/src/vswr.ts). Online: <https://fpvdrone.racing/tools/vswr-calculator>

- The reflection coefficient is (VSWR − 1) ÷ (VSWR + 1). Return loss is −20 × log10 of it, and the share of power reflected back is its square.
- Mismatch loss is −10 × log10 of (1 − reflected share). Free-space range changes with the square root of the power, so the calculator also shows the approximate range lost.
- Antennas are rarely best exactly on a channel. Enter the frequency of the lowest VSWR and the list shows the nearest analog and digital channels, using the same channel tables as our channel calculator.

Real results can differ. They depend on:

- The analyzer or VNA: calibration, cables and adapters change the reading.
- The surroundings during the test: hands, metal and carbon near the antenna move the result.
- Cable loss, which hides a mismatch and makes VSWR look better than it is.
- Efficiency and radiation pattern: a low VSWR does not prove a good antenna.
- Temperature and damage to the antenna or connector.
- Local rules on which channels and how much power you may use.

This calculator converts your measurements; it cannot check the antenna itself. Do not transmit with a damaged or missing antenna, and use only legal channels and power. fpvdrone.racing accepts no liability for decisions or results based on these numbers.

Sources:

- [Standing wave ratio (Wikipedia)](https://en.wikipedia.org/wiki/Standing_wave_ratio)
- [Return loss (Wikipedia)](https://en.wikipedia.org/wiki/Return_loss)
- [Mismatch loss (Wikipedia)](https://en.wikipedia.org/wiki/Mismatch_loss)

## FPV Frequency & IMD Calculator

Code: [`imd/imd.ts`](../packages/core/src/imd/imd.ts) and the files next to it. Online: <https://fpvdrone.racing/tools/fpv-imd-calculator>

### How to read the result

- **CLEAN**: no channels overlap, no pair is closer than the minimum spacing and no third-order product comes near a channel in use.
- **RISK**: a product lands within 35 MHz of an analog channel, covers 1–49% of a digital channel, or two channels are too close.
- **CONFLICT**: two channels share part of the band, a product falls inside an analog channel, or a product covers at least half of a digital channel.
- **Score**: the IMDTabler rating, for analog-only sets. 100 means that no product comes within 35 MHz of a channel. A six-pilot set scores low by nature: the well-known IMD6C set gets 29.
- **Harmonics**: HIT means the bands cross, NEAR means the gap is within the guard. Harmonics 2 and 3 are marked strong, 4 and 5 weak.

### What is IMD

When two transmitters work close to each other, their signals mix in the output stages and in the receivers. The strongest extra signals next to the band appear at 2 × f1 − f2 and 2 × f2 − f1. These are third-order intermodulation products.

Example: R1 is 5658 MHz and R2 is 5695 MHz. Their products are 5621 and 5732 MHz. The second one is exactly R3, so a third pilot on R3 gets noise although nobody else uses that channel.

Equal spacing between channels always gives this result. Good sets use uneven gaps.

### Analog vs digital

An analog transmitter is treated as a 20 MHz channel with a strong carrier in the middle, so its products are points. A digital system fills its whole channel, which is 17 to 40 MHz wide here. Products that involve a digital system are bands wider than the channels themselves, and the calculator reports how much of the victim's channel they cover.

A digital signal over an analog channel looks like wideband noise and brings snow into the picture. An analog carrier inside a digital channel removes a narrow part of it. The table “Who affects whom” names the cause for every pair.

The limits of 1% and 50% for digital systems are working values of this calculator. No manufacturer publishes such limits.

### Limitations

- Only frequencies are compared. A pilot 300 m away and a pilot next to you count the same.
- Products of three transmitters (f1 + f2 − f3) and fifth-order products are not calculated.
- Digital channels were checked on 2026-12-26. DJI O3 and O4 standard channels, HDZero channels and Walksnail channels come from the manufacturers. Channel widths of HDZero and the race channels of DJI O4 and Walksnail come from the itsFPV community map.
- Channels that are available only after a firmware unlock, and the L band, are not listed.
- The calculator does not know which channels are legal in your country.

This calculator checks frequencies only. Transmit power, distance between pilots, antenna and filter quality change the real result. Allowed channels and power limits differ by country: check the rules where you fly. We accept no liability for interference, loss of video or damage that follows from using this result.

Sources:

- [IMDTabler source code (rating formula)](https://github.com/ethomas997/IMDTabler)
- [DJI O4 Air Unit Series user manual](https://dl.djicdn.com/downloads/DJI_O4_Air_Unit_Series/UM/DJI_O4_Air_Unit_Series_User_Manual_v1.0_en.pdf)
- [DJI O3 Air Unit support](https://www.dji.com/support/product/o3-air-unit)
- [HDZero VTX user manual](https://hd-zero.github.io/hdzero-vtx-docs/latest/vtx_user_manual/)
- [Walksnail Goggles L manual](https://cdn.shopify.com/s/files/1/0036/3921/4169/files/Goggles_L_manual_V1.1.pdf)
- [itsFPV channel map (community data)](https://itsfpv.de/pages/channel-map)

## Motor Noise & RPM Filter Calculator

Code: [`motor-noise/spectrum.ts`](../packages/core/src/motor-noise/spectrum.ts) and the files next to it. Online: <https://fpvdrone.racing/tools/motor-noise-filter-calculator>

### How to read the chart

- **Blue bars**: the range of each harmonic from idle to max RPM. A filled bar is followed by the RPM filter, an outlined bar is not.
- **Hatched part**: noise above the Nyquist limit. The dashed mark shows where noise at max RPM appears after reflection.
- **White triangle**: the frequency at the chosen throttle. RPM does not grow evenly with throttle on a real motor, so read it as approximate.
- **Grey strips**: the control band up to 100 Hz (a working value of this calculator) and the default cutoff ranges of the first D-term and gyro lowpass filters in Betaflight 2026.12.

### Where motor noise comes from

A motor and prop that are slightly out of balance shake the frame once per turn. At 30 000 RPM that is 500 times per second, or 500 Hz. This is the fundamental, 1×.

The same motor also makes noise at two and three times that frequency. Each blade adds a push of its own, so a three-blade prop is felt at 3×. The calculator marks that harmonic as blade pass.

Max RPM is KV × cells × cell voltage × load factor. The load factor is the share of no-load RPM the motor reaches with a prop. The default of 0.75 is on the high side, so the bars show the upper limit. If you have a thrust test or a log, enter max RPM directly.

### RPM filter basics

With bidirectional DShot the ESC reports the speed of every motor, and Betaflight puts narrow notches exactly on the noise. It needs the right pole count: with a wrong number the notches sit at the wrong frequency.

The notch does not act below 100 Hz (rpm_filter_min_hz) and fades in up to 150 Hz. That is 6000 and 9000 RPM for the fundamental. Many quads idle below that, and it is normal.

The filter also stops following a motor above 48% of the PID loop rate: 3840 Hz at 8 kHz, 1920 Hz at 4 kHz.

### Aliasing explained

Filters see the gyro signal at the PID loop rate. Anything above half that rate, the Nyquist limit, folds back and looks like a lower frequency. At 3.2 kHz a 1843 Hz harmonic appears at 1357 Hz.

It becomes a problem when the noise reaches the loop rate itself, because it then folds back close to 0 Hz, where the controller works. Small motors with very high KV can get there with the third harmonic.

Betaflight filters the gyro before it reduces the rate, so part of this noise is removed earlier. The calculator shows the worst case.

### Limitations

- The calculator does not suggest lowpass cutoffs and never tells you to turn a filter off. A wrong change there can overheat motors.
- Frame resonance, worn bearings, bent shafts and prop wash are not included.
- Names and defaults are read from the source code of Betaflight 2026.12.2. The RPM filter settings are the same in 4.5.2; other versions can differ. INAV and ArduPilot are not covered.
- The limits of 100, 150 and 250 Hz in the warnings are working values of this calculator.

This calculator estimates where motor noise sits from KV, voltage and a load factor. Real RPM depends on the propeller, battery sag and airspeed. Use it as a starting point, confirm with a blackbox log, and check motor temperature after a short hover whenever you change filters. We accept no liability for damage that follows from using this result.

Sources:

- [Betaflight 2026.12.2: RPM filter code](https://github.com/betaflight/betaflight/blob/2026.12.2/src/main/flight/rpm_filter.c)
- [Betaflight 2026.12.2: RPM filter defaults](https://github.com/betaflight/betaflight/blob/2026.12.2/src/main/pg/rpm_filter.c)
- [Betaflight 2026.12.2: gyro filter defaults](https://github.com/betaflight/betaflight/blob/2026.12.2/src/main/sensors/gyro.h)
- [Betaflight 2026.12.2: D-term filter defaults](https://github.com/betaflight/betaflight/blob/2026.12.2/src/main/flight/pid.h)
- [Mini Quad Test Bench: motor test data](https://www.miniquadtestbench.com/)

## FPV Line of Sight Map

Code: [`los/viewshed.ts`](../packages/core/src/los/viewshed.ts) and the files next to it. Online: <https://fpvdrone.racing/tools/fpv-line-of-sight-map>

- Terrain. The map loads open elevation tiles for the area around the pin and builds a grid with cells of about 27 m. For every cell inside the radius it checks the straight line from your antenna to a drone above that cell, one sample per cell along the way.
- Drone altitude. The drone is kept at the same height over the terrain below it, so it rises over hills and drops into valleys. This matches terrain-following flights and the EU 120 m rule, which is measured from the closest point of the ground.
- Fresnel zone. Radio waves need more room than a thin line. The radius of 60% of the first Fresnel zone is r = 0.6 × √(λ × d1 × d2 ÷ D), where λ is the wavelength and d1 and d2 are the distances from each end. In the middle of a 5 km path that is about 4.8 m at 5.8 GHz, 7.5 m at 2.4 GHz and 12.2 m at 900 MHz.
- Earth curvature. Over distance the ground bulges into the path by d1 × d2 ÷ (2 × k × R), with R = 6,371 km and k = 4/3 for standard atmospheric refraction. In the middle of a 10 km path that is 1.5 m.
- Obstacle margin. The value you enter is added to the terrain everywhere between you and the drone. It is a simple way to account for forest or buildings that the elevation data does not contain.

### Limitations

- The elevation data has a resolution of roughly 30 m and height errors of a few metres. Small ridges, embankments and cuttings can be missing.
- It is a terrain model: trees, buildings, power lines and other structures are not in it. In forest or in a town the real coverage is smaller than the shaded area. Use the obstacle margin: 15–25 m for forest, 10–20 m for buildings.
- Radio interference, antenna pattern, transmitter power and receiver sensitivity are not part of the map. A clear cell means the path is open, not that the link will hold at that distance.
- Refraction changes with weather, so the Earth curvature correction is an average.
- The scale is taken at the pin and kept constant, which adds an error of about 0.15% at the edge of a 10 km radius.

This map is an estimate based on roughly 30 m terrain data. It does not include trees, buildings, power lines or radio interference, and it does not replace a site check. Radio line of sight is not the same as the legal visual line of sight (VLOS) requirement: follow the drone rules that apply where you fly. fpvdrone.racing accepts no liability for decisions or results based on this map.

Sources:

- [Terrain Tiles on AWS (Mapzen / Tilezen), Terrarium format](https://registry.opendata.aws/terrain-tiles/)
- [Terrain data attribution (Tilezen Joerd)](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)
- [OpenFreeMap: map tiles from OpenStreetMap data](https://openfreemap.org/)
- [Fresnel zone (Wikipedia)](https://en.wikipedia.org/wiki/Fresnel_zone)
- [Line-of-sight propagation and the 4/3 Earth radius (Wikipedia)](https://en.wikipedia.org/wiki/Line-of-sight_propagation)
- [Regulation (EU) 2019/947, UAS.OPEN.010: 120 m height limit](https://eur-lex.europa.eu/eli/reg_impl/2019/947/oj)

Elevation data: Mapzen Terrain Tiles hosted on AWS. Europe terrain data produced using Copernicus data and information funded by the European Union (EU-DEM layers). United States 3DEP (formerly NED) and global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. Global ETOPO1 terrain data: U.S. National Oceanic and Atmospheric Administration. Other regional sources are listed in the Tilezen attribution. Map: OpenFreeMap © OpenMapTiles, data from OpenStreetMap.
