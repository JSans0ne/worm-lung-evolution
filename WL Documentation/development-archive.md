# Worm Lung — Development Archive

Combined chronological archive of the four original development documents. All four checkpoint narratives, technical references, experiment results, tables, and original screenshots are preserved. Each part describes the state of development at its own checkpoint; later parts supersede earlier implementation guidance where applicable. The four original development records conclude at **Version 4.2.2 (December 13, 2026)**. The subsequent Exhibition build is designated **V10 (Version 10)** and is the baseline for future development. The historical records retain their original version numbers; the technical changes between V4.2.2 and V10 are not documented in the four original records.

## Current version convention

- **V10 — Exhibition Version:** current development baseline and first Worm Lung source checkpoint imported into GitHub.
- **V10.1, V10.2, etc.:** suggested labels for incremental development after the exhibition baseline.
- **V11 and onward:** suggested labels for major future revisions.
- Historical version labels remain unchanged. The V10 designation is a naming decision, not a claim that intervening versions are documented or that the source code has been modified.

## Contents

- [Part I — Original Development Archive](#part-i--original-development-archive) — sections 01–08
- [Part II — Development Archive](#part-ii--development-archive) — sections 09–17
- [Part II — Addendum 1](#part-ii--addendum-1) — sections 18–23
- [Part II — Addendum 2](#part-ii--addendum-2) — sections 24–28


---

## Part I — Original Development Archive

*Development log & continuation handoff*

Archive checkpoint: December 3, 2026 • Accepted baseline: Version 3 • Platform: p5.js / JavaScript / WEBGL

### Read this first

The project transforms a pre-existing animated wireframe creature, informally called “worm lung,” into a persistent digital organism whose appearance is shaped by its individual developmental and environmental history. The goal is an expressive, emergent digital sculpture, not a scientifically validated biological model. The creator confirmed Version 3 looks great and requested this archive before continuing. Do not replace the accepted baseline or introduce new systems without agreement.

### Current state in one minute

- 800 × 800 WEBGL canvas; rotating, pulsating wireframe rings, end caps and branching appendages.

- Independent daily developmental clock, fixed temperature preference (25°C; healthy 20–30°C), synthetic weather or manual slider.

- 1,008 persistent tissue regions record growth, heat damage and cold damage; temperature changes affect immediate color and remembered scarring.

- Version 3 adds reversible cold contraction and slower visual motion; heat expansion, faster motion and heat-only outward particle emission.

- Controls: continuous aging, +1 year, +5 years, pause/resume, stop, restart, new seed, JSON save/load and S for screenshot.

### How to resume

Give a new chat this document and the actual working Version 3 sketch.js exported from the p5 editor. The accompanying reconstructed JavaScript is a fallback, not a byte-identical export of the user-tested sketch. Do not assume the new chat has access to this conversation. Open https://editor.p5js.org/ and preserve a separate copy of the working sketch before editing.

### 01 / Original sketch and conceptual shift

The original worm lung was a red 3D animated line drawing. setup() created an 800 × 800 WEBGL canvas and disabled smoothing. draw() cleared the background each frame, translated the origin (-70, -80, 0), rotated on X and Y, and generated 21 circular cross sections at z = -100…100 with a 10-unit spacing. The base radius was 160. A sine pulse varied by angle and depth, and Perlin noise introduced jaggedness. Front/back caps at ±110 had translucent fills and two-layer red radial spikes. Their pulses were offset by π; spike length and glow varied with noise and a sine-based growth factor between 0.2 and 1.5. S saved a PNG.

Original droplets: a 90% per-frame spawn chance, random position and size, opacity 280, upward movement 0.09 and fade 0.3. However, specs = \[\] was declared inside draw(), so every frame discarded its previous droplets. The original z coordinate was generated but not used by ellipse().

#### Question that initiated development

What would happen if the drawing ran for five years? At nominal 60 FPS, roughly 9.46 billion frames would be rendered, but the anatomy would not accumulate changes. Noise and trigonometric functions generate variation within prescribed boundaries. Clearing the canvas is not itself the cause of absent evolution; the absence of persistent anatomical state is. The distinction is between animated variation and state-dependent developmental history.

#### Design principle established

Separate simulation from rendering. One simulated day is one developmental iteration, with 365 days per simulated year. Every day can be calculated even when intermediate visuals are not drawn. Store state rather than every image. A 1,008-element Float64Array uses 8,064 bytes; three persistent tissue arrays use 24,192 bytes raw, with additional metadata, temporary arrays and JSON overhead. No five-year video is needed. A five-year advance represents 1,825 discrete updates, not a jump that skips the history.

#### Creative direction

Do not script a predetermined final appearance or timed transformation. Establish rules that produce differing developmental histories. Visual breathing and movement should continue while aging is paused. Keep the original wireframe identity recognizable as a starting point, while allowing asymmetry, branching and eventually more radical changes.

### 02 / Development chronology

#### Generation 1 / 1.1 — persistent anatomy

Introduced 21 × 48 regional offsets, seeded RNG (default 1847), local mutations, neighborhood smoothing, synthetic environmental disturbance, energy, body length, spike length, hue and age-dependent pulsation. Added time controls, restart/new creature, save/load and persistent particles. Earlier conversation reported 165 mutations in a five-year test; original test logs are not retained here. User observed real but relatively slight change across repeated five-year advances.

Problems: shape conflicted with p5; a broad replace accidentally changed beginShape/endShape into beginbodyOffsets/endbodyOffsets; alpha and clamp also triggered warnings. Fixed names and restored built-in drawing calls. Large synchronous advances triggered the editor’s infinite-loop watchdog; work was split into smaller batches. Mutations canceled out, smoothing reduced features, bounded parameters saturated and topology remained fixed.

#### Iteration 2 — structural growth and temperature history

Replaced the deformation-only model with persistent growth centres that generate new branching appendages. Added fixed thermal preference, synthetic climate, manual override and regional thermal memory inspired by burnt leaf patches and tree growth records. Color responds to present temperature and accumulated damage. Earlier reported engine tests: 27 growth centres at 5 years, 80 at 50 years, maximum local expansion 37.37 and 125 respectively; 180 days at 55°C followed by 365 days at 25°C reportedly left maximum heat damage at 91.07% (from 96.19%). These are historical reported results, not newly reproduced in this archive.

#### Iteration 2.1 — performance recovery

The regional line approach caused infinite-loop warnings (including line 395) in the p5 Web Editor. Grouped lines by quantized color, opacity and width, then drew each group with beginShape(LINES). Set pixelDensity(1), frameRate(30), limited simulation to three days per frame, reduced droplets. User confirmed aging and color changes. No anatomical resolution was removed.

#### Version 2.5 — interface

User screenshots showed strong warm yellow/orange and cold lavender/purple responses, with approximately 19 years and the growth-centre cap reached as previously interpreted. Added labeled slider, large age counter, progress bar, remaining years, stop control, dark panel, revised scar contrast, and adaptive view scale. A local key variable conflicted with p5; renamed ecGroupKey without modifying built-in key. User reported +5 years did not visibly advance age. Rendering-bound aging was a likely bottleneck, not a proven sole cause.

### 03 / Version 2.6 to accepted Version 3

#### Version 2.6 — independent simulation scheduling

Moved daily updates out of draw() into ecTick(), scheduled through setTimeout every 100 ms after work completes. Advances target an exact age, process at most 120 days per tick with an approximately 8 ms work budget, and stop at the target. Continuous mode processes roughly the slider value divided by 10, rounded to at least one day per tick. Pause preserves an advance target; stop cancels it. Repeated advance clicks replace the prior target with current day + requested days. UI refresh occurs on ticks and control actions. Rendering remains on the same JavaScript thread. User said this version looked great.

#### Version 3 — thermoregulatory behavior

User requested that the creature shrink and slow in cold conditions, emit particles only when hot, and keep those particles visible until they float off the screen. The agreed implementation adds reversible thermal behavior without changing long-term development rates or the fixed temperature preference. The user subsequently confirmed “It is great!” This is the latest accepted visual baseline.

Cold factor C = clamp((20 − T)/25, 0, 1); hot factor H = clamp((T − 30)/25, 0, 1). Size multiplier = 1 − 0.50C + 0.15H. Motion multiplier = 1 − 0.70C + H. Pulse amplitude multiplier = 1 − 0.75C + 1.10H. These affect current geometry and animation only, not stored tissue growth.

| Temperature | Size | Motion | Pulse amplitude | Emission |
|-------------|------|--------|-----------------|----------|
| -5°C        | 50%  | 30%    | 25%             | None     |
| 5°C         | 70%  | 58%    | 55%             | None     |
| 15°C        | 90%  | 86%    | 85%             | None     |
| 20–30°C     | 100% | 100%   | 100%            | None     |
| 45°C        | 109% | 160%   | 166%            | Yes      |
| 55°C        | 115% | 200%   | 210%            | Yes      |

At T \> 30°C, particles spawn from a randomly selected body surface vertex and receive outward radial velocity plus jitter. Burst chance, count and velocity increase with H; particles drift upward with drag. Opacity decreases only to a visible floor of 80. No new particles spawn at or below 30°C, but previously emitted particles remain until removed by the scene bounds. This is a visual thermoregulatory metaphor, not yet an energy or heat-transfer model.

### 04 / Technical reference: persistent state

#### Simulation state and functions

- EC_R = 21; EC_A = 48; EC_N = 1,008. Regional index k = z × 48 + a; angular indices wrap.

- ecSeed = 1847 by default; ecRand uses a 32-bit LCG (1664525 × state + 1013904223). ecReset initializes state, pauses age and seeds Perlin noise.

- ecDay, ecTemp, ecWeather, ecEvents, ecSites: day count, last simulated temperature, weather noise, growth count, appendage records.

- ecHeat/ecCold: Float64 arrays, clamped 0–1; ecGrowth: 0–125; ecScratch: temporary buffer; ecSensitivity: seeded spatial patch field 0.10–1.60.

- ecStep(manual): one day of climate, initiation of growth centres, thermal damage and growth feedback. ecTick schedules these updates independently from draw().

#### Synthetic climate (not Earth data)

Weather = clamp(0.94 × previous weather + (rng − 0.5) × 3.5, −12, 12). Temperature = clamp(25 + 12 sin(2π day/365) + 6 sin(2π day/4015) + weather, −5, 55). The 11-year cycle is a design choice, not measured solar or terrestrial data. Manual override fixes the exposure temperature for each simulated day; the synthetic weather generator still advances in the background. While paused, moving the slider changes appearance, not damage. No measured astronomical or temperature dataset has been integrated.

#### Regional memory and growth

Exposure = sensitivity + 0.18 × min(1, growth/60). Heat stress = max(0,(T−30)/25); cold stress = max(0,(20−T)/25). Each damage channel D updates as clamp(D + stress × exposure × 0.012 × (1−D) − 0.00015D, 0, 1). Scars decay slowly (roughly 12.7-year half-life without new damage), not literally permanent. Growth is smoothed angularly toward the average of adjacent regions at 0.004 per day.

A new growth centre can appear with 1.8% daily probability until 80 exist. Centres are at rings 2–18 and any angular index, with size 4 and rate 0.06–0.18. Size grows via rate × (1 + size/85) × (1 − 0.65 × local maximum damage), capped at 170. Each reinforces a ±2 ring / ±3 angular neighborhood by a Gaussian-like spatial kernel, slowed by stress, with regional growth capped at 125. Branches render when size \>45. Anatomy is bounded and does not evolve indefinitely.

### 05 / Technical reference: visual layer

#### Temperature palette and scars

ecColor interpolates between palette anchors (RGB): −5°C (120,35,230), 5°C (35,110,255), 15°C (35,240,120), 20–30°C (255,20,147), 35°C (255,45,35), 45°C (255,135,10), 55°C (255,235,25). ecTissue blends the current base with orange heat scars (255,165,25) and blue cold scars (40,100,255), weighted by cold/(heat+cold+0.000001). Scar contribution is 0.85 × max(heat,cold)^2.2. Stroke opacity and width also respond to local damage.

#### Rendering and particle behavior

ecPoint computes ring geometry from base radius 145, persistent radial growth, angular pulse and time-varying noise. Caps at ±110 have radial spikes; growth centres create six-segment appendages with forks at segments 3 and 5 above size 45. ecLine batches groups by RGB and opacity rounded to multiples of 32 and width to half-unit steps; ecRenderLines submits vertices with beginShape(LINES). View scale decreases from 0.80 to 0.60 as centres increase. The thermal size multiplier scales body, caps and appendages.

Version 3 particle emission chance = 0.25 + 0.65H per frame when hot, with 1–floor(1+4H) particles per burst. Speed depends on H and motion; drag is 0.995 per frame, upward acceleration 0.015 per frame. Emission stops when count exceeds 260 (soft cap); particle coordinates beyond ±420 in any local axis cause removal. Particle size and opacity increase with heat. Existing particles use current temperature color.

#### Controls and save state

Continuous aging speed, +1 year (365 days), +5 years (1,825 days), pause/resume, stop advance, synthetic climate toggle, manual −5…55°C slider, restart (same seed), new creature (random seed), save state, load state and S key PNG. The age counter displays years and remainder days; progress displays target, remaining years and fraction. JSON version 3 accepts version 2 and 3 inputs: seed, rng, day, temp, weather, events, heat, cold, growth, sites, auto, manual. Sensitivity regenerates from seed. It does not preserve animation phase, particle positions, queued age target or UI speed. Same seed plus same daily temperature sequence reproduces developmental state, not necessarily exact visuals.

### 06 / Known limitations and next directions

#### Preserve before fixing

- 80 growth-centre cap, fixed grid, fixed branch template and maximum sizes eventually saturate structural development. There is no reproduction, heredity, survival/death or resource competition.

- The Version 3 phase calculation multiplies frameCount by current motion scale. Slider changes may cause phase jumps; a future accumulated phase clock with eased thermal response would give continuous motion.

- Particles are drawn inside the rotating creature transform and removed at local ±420 rather than projected screen edges. They can rotate with the creature or disappear before actually leaving the viewport. A world-space particle system with projected bounds would more faithfully implement free-floating ejection.

- Existing particles recolor with the environment; particle emission is frame-dependent. The soft cap can exceed 260 by a few particles.

- The UI timer and rendering share the main thread; timing is approximate. A worker is a possible later improvement, not required now.

- Thermal colors and damage are fictional rules. The healthy temperature preference is deliberately fixed; evolving thermal preference was discussed and explicitly deferred.

#### Dataset decision

The user asked whether astronomy or earlier heat datasets would improve randomization. The conclusion was no: seeded RNG already supplies random variation. Data is useful if it establishes independent, meaningful environmental pressure. Prior sunspot and temperature visualization work is a potential source, but no dataset has been imported here. Future controlled comparisons could use identical seeds with synthetic, historical temperature and sunspot-driven environments. Map data into stress/metabolism/development rather than arbitrary appearance alone; document units, temporal resolution, missing values, normalization and fictional biological assumptions. Do not assume global temperature anomalies are absolute local temperatures.

#### Possible next experiments, not commitments

First improve open-ended structural development (growth, pruning, regeneration or turnover), then introduce resource/energy coupling if useful. Consider whether ejection should reduce heat or deplete resources; currently it does neither. Add snapshots at fixed ages for side-by-side comparisons and optionally a climate history plot. Prioritize one hypothesis per revision. The current goal is archiving and continuity, not implementing these features.

### 07 / Testing and future-chat instructions

#### Regression checklist for any next revision

- Start paused at birth, 25°C, healthy pink, no particles; confirm no console errors.

- Manual −5°C: body shrinks and moves slowly. Manual 55°C: body expands, moves faster, ejects particles outward. At 25°C: return to normal and stop new emission; old particles continue until leaving.

- At fixed 55°C advance one year, return to 25°C, confirm localized scars. Test cold similarly; verify slider alone does not age tissue.

- Advance five years from birth: counter stops at 5 years / 0 days. Pause mid-advance, resume to exact target, stop without reset. Verify continued breathing.

- Restart same seed and repeat the same temperature sequence, compare state JSON; load saved state and compare continued development. Try a new seed.

- Run at older ages to assess frame rate and saturation. Check syntax, p5 reserved names (shape, alpha, clamp, key), bounded loops and rendering in the actual web editor. Distinguish verified behavior from hypotheses.

#### Copy-ready handoff to a new chat

“This is my Worm Lung evolving-creature project. Read the attached development archive and working Version 3 sketch.js before suggesting changes. Version 3 is the accepted baseline. Preserve its visual identity, temperature palette, regional memory, independent aging clock, current UI and save/load compatibility unless I request changes. Do not introduce real Earth data or adaptive temperature preferences yet. Work incrementally; propose reasons for each new mechanism, provide full replacement code rather than scattered find/replace instructions, review for p5 naming conflicts and performance issues, and test logic before delivery. Report what was actually verified and what still requires browser testing. I want to continue the project from this checkpoint, not redesign it from scratch.”

#### Archive provenance

The original code and version chronology are documented from this conversation. Prior generated files were present for Generation 1, 1.1, Iteration 2 and Version 2.6. The actual accepted Version 3 editor export was not supplied; the accompanying fallback source was reconstructed from the available Version 2.6 file and Version 3 code in the conversation, and syntax-checked with Node. It is not claimed to be identical to the browser-tested copy. No repository has been created or pushed.

### 08 / GitHub-ready archive plan

Suggested project layout (not yet published):

worm-lung/

README.md project overview and run instructions

CHANGELOG.md concise per-version history

docs/development-log.docx this handoff document

sketch.js exact accepted Version 3 export

index.html pin the p5.js runtime version

archive/ historical sketches with version labels

experiments/ screenshots, seed and age notes

states/ selected JSON checkpoints

data/ future datasets and provenance

#### Recommended first archival commit

Export the accepted sketch.js from the p5 editor, save the project HTML and runtime version (the earlier console referenced p5 2.3.4), store this document, capture representative screenshots and at least one state JSON. Commit with a message such as “Archive Worm Lung v3: thermal behavior and environmental memory”; tag v3.0 once the exact baseline has been preserved. Keep experimental changes in separate commits or branches. The original source authorship and license are not established here; check rights before public distribution or assigning a license.

#### Experiment record template

Date / version / seed / start age / target age / synthetic or manual climate / temperature sequence / observations / screenshots / state file / bugs / next hypothesis. Include failures as well as successful results so later chats do not repeat dead ends.

#### Closing checkpoint

Version 3 is a user-approved experimental digital organism with persistent regional history and reversible temperature-driven behavior. The next session should begin with the exact working source and a clearly defined question rather than assuming that more complexity is automatically beneficial.


---

## Part II — Development Archive

*Development log & continuation handoff — Part II*

Archive checkpoint: December 13, 2026 • Accepted baseline: Version 4.1.3 • Platform: p5.js / JavaScript / WEBGL

### Read this first

This is the continuation of the December 3 archive, which ended at Version 3. Part II records the transition from persistent tissue growth and thermal behavior to body and appendage morphogenesis, renewable geometry budgets and conditional anatomy. The creator wants an expressive digital organism capable of surprising, individually coherent development, not a biologically validated simulation or a library of predetermined creatures.

### Current state in one minute

- The original 21 × 48 tissue grid persists; 14 body-shape variables alter the geometry of those same rings. Axial and radial growth are independent.

- Five appendage families mature, transform and retire. Up to 40 simultaneous ordinary structures share a renewable 1,440-line budget; a separate 432-line budget supports six circular structures.

- Circular bulges, clusters, membranes and crowns become eligible after sustained healthy temperatures. Seeded variation chooses anatomy; environmental stress interrupts growth and can erode it.

- Seed entry and copy, responsive canvas, manual zoom/pan, presentation mode, FPS and geometry statistics, and JSON save/load are available. No anatomy-dependent automatic framing.

- The December 13 browser experiments show substantial body diversity and conditional growth, including loss and reappearance of circular anatomy in a single 30-year sequence.

### How to resume

Provide both archive parts and the actual working V4.1.3 sketch.js exported from the p5 editor. The delivered worm_lung_v4_1_3.js is available and was inspected for this archive; a byte-identical editor export has not been supplied. Preserve the current working sketch before further changes. Do not introduce music, new environmental inputs or automatic framing without agreement.

### 09 / Development objectives and architecture

#### Question that initiated Version 4

The original 80-growth-centre limit eventually prevented further initiation. The creator asked whether TouchDesigner could enable more complex, unpredictable development: one creature might elongate like a snake, another become torso-like, while appendages could grow into arms, wings, tails or unfamiliar combinations. A larger number of growth centres alone would merely defer the same performance problem.

#### Design decision: transform, not just accumulate

Keep the p5.js developmental engine and wireframe aesthetic. Separate persistent anatomy from rendering and allow existing structures to mature, change form, deteriorate and release their computational allocation. The creator accepts messy forms, but rejects arbitrary geometric junk. A structure may transform into another anatomical family if it follows a gradual developmental process; it need not remain permanently a limb or wing.

#### Exhibition context and postponed integration

TouchDesigner was discussed in preparation for a large USC Bloom Sports Center LED presentation. GPU geometry processing could be useful later, but displaying a p5 sketch in TD alone would not remove its processing limitations. Music was proposed as an environmental input, then explicitly deferred in favor of seeded numerical pressures. Keep all current anatomy and simulation work in p5.js; TD integration, screen specifications, audio analysis and playback remain unresolved.

#### Core developmental architecture

- One simulated day per ecStep; age is independent of rendering. Existing climate, regional damage, tissue growth and heat-only particle systems remain.

- Four deterministic numerical streams: climate (ecRand), body (ecMorph.rng), appendages (ecAnatomy.rng) and circular anatomy (ecCircular.rng). Frame-time animation is not a source of developmental randomness.

- Anatomical state changes through rules and correlated noise. Rendering reconstructs the geometry from current state each frame; it does not need to retain every intermediate image.

- A seed is an initial condition, not a finished creature. Same code version, initial state and exact daily environmental sequence are needed for reproducible anatomy.

### 10 / Development chronology: V4.0–V4.1.1

#### Version 4.0 / 4.0.1 — body morphogenesis

Added seven persistent body variables (length, width, curve, taper, bulge, asymmetry and twist). Ring centers and orientations now follow a curved centerline, with appendages attached in local ring coordinates. The 1,008 tissue regions remain. The 80-site ceiling was intentionally kept for this checkpoint. User observed creatures evolving in different generalized ways.

Initial browser failure: ReferenceError: \_LP0 is not defined at ecReset, called from setup (p5 2.3.4); p5 also warned that norm conflicted with a built-in name. V4.0.1 added braces to loops and renamed norm to ecFrameMagnitude. The corrected sketch ran successfully. Avoid reserved names and unbraced loops in later revisions.

#### Version 4.1 — appendage morphogenesis

Replaced uniform spikes with five form families (limb, wing, tail, tendril and spine), per-site stages and smooth transformations. Root spacing and occasional paired growth support anatomical coherence. Mature structures no longer reinforce tissue every day; retired structures free slots. The 80-lifetime limit became a 40-active-site budget, with up to 36 line segments per site. Browser tests demonstrated distinct appendage distributions between seeds and temperatures.

#### Version 4.1.1 — anatomical refinement and controls

Introduced stable primary, secondary and fine appendage hierarchy, tapered thickness, attachment struts and cross-ribs, seed entry/copy, responsive canvas, manual zoom and position, presentation mode and performance telemetry. Automatic anatomy-dependent scaling was removed at the creator’s request. Motion uses an accumulated phase clock rather than multiplying frameCount by the instantaneous thermal factor.

Four browser tests of seed 1847 showed approximately 30 FPS at 830 × 634, but all constant-temperature bodies elongated. The user challenged this outcome: even the cold creature did not become squat like a penguin or walrus. This exposed an inherited elongation bias and coupled width/length behavior. See section 13 for measurements.

### 11 / Development chronology: V4.1.2–V4.1.3

#### Version 4.1.2 — body diversification

Expanded the body from seven to fourteen independent shape variables. Added front, middle and rear expansion, waist constriction, ovality, lobes and wave curvature. Length and width now have separate targets, enabling long/thick, long/thin, short/thick and short/thin combinations. Cold history biases compactness and radial expansion; heat history biases elongation. Seeded, correlated developmental noise prevents fixed temperature-to-shape templates.

The creator explicitly requested a larger pool of growth inspirations and combinations while retaining random/noise components. A repeat of seed 1847 under constant conditions showed the intended cold-versus-hot morphological separation numerically; the subsequent V4.1.3 browser sequence confirms that body proportions can both increase and decrease with age.

#### Version 4.1.3 — conditional morphogenesis

The creator proposed growths that become possible only under ideal temperatures. Four families were discussed: spherical bulges, spherical clusters, circular membranes and crown formations. Rather than selecting a single family, all four are available to each creature; a separate seeded weighted draw selects type, location, scale and other traits. The healthy-range gate determines eligibility, not which family appears.

New circular sites require 45 consecutive simulated healthy days. Existing sites develop gradually, stop growing under stress and can erode after prolonged exposure. Returning to healthy conditions can restore surviving structures or allow new ones to emerge. Naturally retired structures release their slots. The ordinary appendage engine remains separate.

#### Accepted visual checkpoint

The creator supplied ten screenshots of seed 5674 spanning 0–30 years. The sequence shows round structures appearing at 25°C, disappearing under cold stress and emerging again after a hot interval and a return to 25°C. This is the current working baseline for continuation. The new geometry creates more varied anatomy, but some spheres still look externally attached, and large bodies may extend beyond the manually framed canvas.

### 12 / Technical reference: body and appendages

#### Body state and update rules (ecMorph)

EC_MORPH_FIELDS = length, width, curve, taper, bulge, asym, twist, front, middle, rear, waist, oval, lobes, wave. Length bounded 0.48–4.8; width 0.40–2.5; curve −1…1; oval −0.60…0.60. ecMorphFrame builds local centerline frames per ring; ecMorphPoint transforms the radial coordinates; ecMorphOffset attaches appendages and circular sites in that frame.

Nine independent variation channels update daily as clamp(0.9993 × previous + (rng − 0.5) × 0.047, −1, 1). Thermal memories approach normalized heat/cold stress with coefficient 0.0017. Inherited elongation, radial preference, plasticity and thermal response plus noise determine independent length and width targets. Length target = 0.55 + 4.10 × e^1.35; width target = 0.48 + 1.86 × w^1.10, where e and w are separately clamped 0–1 developmental signals. All shape variables ease toward their targets; stress reduces the update rate. Regional Gaussian fields, taper, torso bulge and lobes shape the existing cross sections.

#### Appendage state and update rules (ecAnatomy / ecSites)

Each site stores id, root z/a, current and next kind, age, phase, progress, duration, lifetime, matureDays, rest, mass, rate, and from/to/current form. Form fields: len, axial, bend, joint, fan, branch, thick, flex. Weighted family selection favors tails near ends and wings away from ends. Formation chance is 0.012/day before slot and spacing checks; up to nine candidate positions are tried. Growth duration 160–560 days; mature rest 350–1,300 days; age lifetime 2,400–7,900 days.

Phases: grow → mature → transform or retire. Transform duration 240–740 days; retirement 220–440 days. A mature site can choose another family (60% probability branch) or develop within its existing family. Smoothstep interpolation produces connected transitional forms. Progress rate is multiplied by (1 − 0.60 × local maximum thermal damage). Active nonretiring sites reinforce neighboring tissue via precomputed 5 × 7 Gaussian weights. Retirement reduces size and removes the record when complete.

Hierarchy is a stable hash of seed and site id: primary \<0.18, secondary \<0.53, otherwise fine; target length factors 1.32, 0.91, 0.60. Thickness, fan and branching also vary. Current budget: 1,440 appendage lines / 36 reserved per site = 40 slots. Branches are procedural geometric extensions, not yet independently aging child organs.

### 13 / Browser experiments: V4.1 and V4.1.1

#### V4.1 — same seed, temperature and individual variation

At approximately five years, the same reported seed at 25°C (5 years 63 days) had length 2.87× and width 0.75×, with 7 wings and 3 spines; at 44°C (5 years) length 3.81× and width 0.56×, with 3 wings and 8 spines. At 15 years and 44°C, the original seed had length 4.39×, width 0.46× and 52 transformations; a new seed under the same reported conditions had length 1.60×, width 1.08× and 63 transformations. Both had 40 appendages. Seeds were not visible in these cropped screenshots.

#### V4.1.1 — seed 1847, four environmental histories

| **Metric**      | **−4°C**    | **25°C**    | **55°C**    | **Synthetic** |
|-----------------|-------------|-------------|-------------|---------------|
| Age (yr + days) | 20 + 245    | 20 + 0      | 20 + 0      | 25 + 76       |
| Length / width  | 3.47 / 0.65 | 3.97 / 0.55 | 4.52 / 0.44 | 3.98 / 0.55   |
| Limb/wing/tail  | 8 / 4 / 6   | 9 / 4 / 9   | 7 / 3 / 10  | 8 / 4 / 7     |
| Tendril/spine   | 15 / 6      | 10 / 8      | 9 / 8       | 13 / 8        |
| Transformations | 80          | 125         | 76          | 136           |
| Retired         | 20          | 22          | 19          | 32            |
| Primary         | 8           | 6           | 7           | 14            |
| FPS (target 30) | 29.7        | 30.0        | 30.0        | 30.0          |
| Appendage lines | 1214        | 1340        | 1226        | 1366          |
| Particles       | 0           | 0           | 260         | 256           |

At the common 20-year point, 25°C produced 125 transformations versus 76 at 55°C (64.5% more). All three constant-temperature runs nevertheless elongated and narrowed. This directly motivated independent axial/radial development. Cold display contraction (52% at −4°C) is distinct from stored anatomical proportions. Synthetic test is older and its complete preceding climate history is not established by the screenshots.

Observed FPS at 830 × 634, aging paused; maximum total 2,678 lines and 260 particles. These are sampled frame-rate readings, not a long-duration benchmark or proof of large-screen performance.

### 14 / Technical reference: conditional anatomy

#### Circular anatomy state (ecCircular)

Separate seed-mixed RNG, healthyDays, births, retired, nextId, weights and sites. Four family weights are assigned at birth (0.55–2.20). Each site stores kind, root, progress, age, stressDays, matureDays, retiring, duration, lifetime, radius, aspect, angle, tilt, count and lobe multipliers. Site radius target 65–150; aspect 0.76–1.24; duration 210–600 simulated days; mature lifetime 2,000–5,500 days.

#### Environmental gate and lifecycle (ecCircularStep)

Healthy = 20 ≤ T ≤ 30. Quality Q = 1 − 0.65 × \|T − 25\|/5 while healthy, otherwise 0. Healthy streak resets immediately outside range. At 45 consecutive healthy days and with a free slot, daily birth probability is 0.0055 × Q; ecCircularBirth tries up to 12 roots, avoids nearby circular sites and occupied appendage roots. Progress increases by Q/duration when healthy. Outside range it pauses; after 120 consecutive stress days, progress decreases by normalized stress/1,200 per day. At zero the site is removed. Natural retirement starts after mature lifetime and reduces progress by 1/330 per day even if conditions improve.

#### Geometry and budget (ecDrawCircular)

| **Family** | **Geometry / seeded variation**                                                      |
|------------|--------------------------------------------------------------------------------------|
| Bulge      | Ellipsoidal cage: latitudes and longitudinal ribs, proximal pole attached to tissue. |
| Cluster    | Two or three small ellipsoids connected to common core; randomized sizes.            |
| Membrane   | Three rings with radial spokes; variable tilt, aspect and curvature.                 |
| Crown      | Four or five rounded buds arranged about a basal ring.                               |

Six renewable slots; 72 segments per site; 432 total circular lines, separate from ordinary appendages. Radius grows with smoothstep(progress) and present thermal scale; small pulse is visual only. Root struts attach to neighboring body vertices. Counts may include newly formed or retiring sites. There is no independent second-generation circular anatomy yet.

Important limitation: even though conditional sites use a separate RNG, they share attachment space with ordinary anatomy. Circular placement checks current appendage roots, but ordinary appendage birth does not reciprocally exclude circular roots. Overlap may occur.

### 15 / Browser experiment: thirty-year timeline

Seed 5674, V4.1.3, December 13. User screenshots show the following checkpoints. The five-year temperature blocks inferred from the sequence were also reproduced numerically from the delivered code (see next page).

| **Age** | **Temp.** | **Length / width** | **Circular sites\*** | **Observation**               |
|---------|-----------|--------------------|----------------------|-------------------------------|
| 0       | 25°C      | 1.00 / 1.00        | 0                    | Original form                 |
| 5       | 25°C      | 2.27 / 1.96        | 6                    | Round growths emerge          |
| 10      | 25°C      | 2.67 / 2.20        | 6                    | Complex spheres and membranes |
| 15      | −5°C      | 1.85 / 2.27        | 0                    | Contracted; six sites retired |
| 20      | 55°C      | 2.26 / 2.01        | 0                    | Sweating; enlarged display    |
| 25      | 25°C      | 1.97 / 1.70        | 6                    | New round growths             |
| 30      | 25°C      | 1.70 / 2.00        | 6                    | Further transformation        |

\*Circular counts from the source-code replay except year 15, explicitly visible in the browser panel (six formed, six retired, zero remaining).

![Birth · 25°C](images/part-ii-image1.jpg)

*Birth · 25°C*

![5 yr · 25°C](images/part-ii-image2.jpg)

*5 yr · 25°C*

![10 yr · 25°C](images/part-ii-image3.jpg)

*10 yr · 25°C*

![15 yr · −5°C](images/part-ii-image4.jpg)

*15 yr · −5°C*

![20 yr · 55°C](images/part-ii-image5.jpg)

*20 yr · 55°C*

![25 yr · 25°C](images/part-ii-image6.jpg)

*25 yr · 25°C*

![30 yr · 25°C](images/part-ii-image7.jpg)

*30 yr · 25°C*

Selected creator screenshots; rotation and zoom differ. The sequence is not a controlled comparison of projected screen size. Return to 25°C enables growth again, but does not reset developmental history.

### 16 / Verification, limitations and continuation

#### Source-code verification performed for this archive

The delivered V4.1.3 JavaScript passed Node syntax checking. A fresh headless replay of ecReset and ecStep (noiseSeed stubbed; no p5 rendering) matched the body proportions in all six nonzero-age checkpoints for seed 5674, using 1,825 days each at 25, 25, −5, 55, 25 and 25°C. The replay formed six circular sites by year 5, retired all six by year 15, and formed six new sites by year 25. At year 30 it had 39 ordinary sites and 153 transformations. Two runs of seed 1234 at 25°C for 1,825 days returned identical serialized developmental state.

| **Seed 1847, 20 yr** | **Length / width** | **Circular formed / active** | **Transforms** |
|----------------------|--------------------|------------------------------|----------------|
| −4°C                 | 0.61 / 1.58        | 0 / 0                        | 78             |
| 25°C                 | 4.06 / 0.71        | 11 / 5                       | 125            |
| 55°C                 | 4.59 / 0.51        | 0 / 0                        | 76             |

Earlier deliveries reported syntax, 500-year component simulations, geometry bounds, save continuity and compatibility tests; those logs are not retained in this archive. This fresh replay verifies state logic, not rendering, FPS or save/load UI.

#### Known limitations and next directions

- Original radial end caps remain prominent and largely unchanged. Consider developing them as distinct anatomical regions; do not remove the original identity casually.

- Some appendages and round structures still look skeletal or externally attached. Broadening topology, integration and independent secondary growth are possible future experiments.

- Manual framing may crop unusually large bodies. FPS in V4.1.3, active aging and LED resolution remain unbenchmarked. Fixed geometry budgets do not guarantee a fixed frame time.

- Thermal preference remains fixed; no metabolism, reproduction, population evolution, scientific external data or additional environmental inputs yet. “Evolution” here refers to individual morphogenesis and accumulated history, not natural selection across generations.

#### Next checkpoint

Preserve V4.1.3; decide whether to refine anatomical integration or add independent environmental signals. Use matching seeds and exact daily histories, common observation temperatures and exported JSON for comparisons. Do not force new features for the sake of complexity.

### 17 / Controls, state and archival handoff

#### Current controls and persistence

Seed input accepts whole numbers 0–4,294,967,295; Start seed resets age, retaining climate settings; Copy seed uses clipboard or selects text. Restart, New creature, Compare seeds, pause/resume, +1 year, +5 years, Stop advance and 1–90 nominal days/s slider remain. Synthetic climate or manual −5…55°C. Default view zoom 55%; zoom 10–180%, pan −100…100% both axes. Canvas uses browser width and about 76% of height (minimum 260 px when available); F or Presentation hides controls and fills viewport, Escape restores; S saves PNG. Viewport-relative scaling is distinct from anatomy-dependent fitting, which is disabled.

Save JSON version 413 stores circular, view, anatomy, morph, seed, rng, day, temp, weather, events, heat, cold, growth, sites, auto, manual. Loader accepts 2, 3, 4, 41, 411, 412, 413; older morph fields are upgraded and older spikes promoted within new capacity (up to 40 largest). Loading older saves does not recreate missing prior anatomical history. Current saves restore development and view, not particles, animation phase or pending advance; load starts paused.

#### Regression checklist

- Run in the actual p5 editor; check console, birth, thermal slider, exact five-year advance, pause/resume and presentation toggle.

- Repeat seed 1847 at −4, 25 and 55°C for exactly 7,300 days; compare body parameters and circular counts. Replay seed 5674 sequence and compare state.

- Test healthy streak boundary, temporary stress, extended stress, return to healthy and retirement; ensure line counters remain within 1,440 + 432. Test save/reload and continuity.

- Measure FPS during aging and at exhibition resolution; adjust manual view and record backup video. Keep current and prior versions archived.

#### Copy-ready handoff to a new chat

“Read both Worm Lung development archives and the exact working V4.1.3 sketch.js. Preserve the accepted body, appendage and conditional growth systems, thermal memory, manual controls and seeded reproducibility. Do not add automatic framing or music yet. Keep changes incremental, test logic and state before delivering complete replacement code, and distinguish headless tests from browser observations. Continue from this checkpoint.”

Archive plan: retain v4.0, v4.0.1, v4.1, v4.1.1, v4.1.2 and v4.1.3 in archive/; both logs in docs/; screenshots, seed/temperature timelines and state JSON in experiments/ and states/. Pin runtime, export exact editor code, then tag v4.1.3 in Git. No repository publication is verified.


---

## Part II — Addendum 1

*Development log & continuation handoff — Part II Addendum*

Archive checkpoint: December 13, 2026 • Current source: Version 4.1.5 • Platform: p5.js / JavaScript / WEBGL

### Read this first

This standalone addendum continues Part II (sections 09–17), without modifying either earlier archive. It preserves the discovery that circular anatomy responded poorly to synthetic climate, the first correction in V4.1.4, further browser observations, and the conceptual and technical revision in V4.1.5. It is a bridge to Part III, not a replacement for Part II.

### Current state in one minute

- Circular anatomy is an inherent developmental drive, not merely a rare reward for perfect conditions. All four families (bulges, clusters, membranes and crowns) remain possible, with seed-dependent weighting and resilience.

- Cold: visible frozen nubs, 15% local thermal radius at −5°C; development and senescence suspended. Ideal 20–30°C: growth, maturation and healing. Heat above 30°C: growth paused, neon yellow warning/injury, cumulative damage and eventual death.

- General extreme-heat color and heat scars now use dull sand (#C2B280); circular injury uses neon yellow (#DFFF00).

- Healthy exposure, maturity and injury are distinct persistent state variables. Immediate appearance remains responsive when simulated aging is paused.

- Existing body, appendage, tissue and climate engines are unchanged. The same six circular slots / 432 lines and 40 ordinary slots / 1,440 lines remain.

- V4.1.5 numerical tests passed; the creator accepted the pause-versus-response design. A dedicated V4.1.5 browser experiment and color/FPS evaluation have not yet been supplied.

### How to resume

Provide Parts I and II, this addendum and the exact working V4.1.5 editor export. The delivered worm_lung_v4_1_5.js was inspected and used for the regression tests here. Preserve it as a separate checkpoint. Next: verify visuals, then consider V4.2 Climate Dynamics; do not change the climate or add music, new environmental inputs, or automatic framing prematurely.

### 18 / Discovery: synthetic-climate limitation

#### V4.1.3 — two opposite failures

The creator observed that circular anatomy rarely formed when synthetic climate ran from birth, but bulbs grown first at 25°C appeared to persist after switching to synthetic climate. The problem was not the time acceleration itself. Consecutive-day thresholds repeatedly erased useful exposure: 45 healthy days were required before formation and more than 120 uninterrupted stressful days before tissue erosion. Brief changes in temperature reset one or both counters.

#### Browser evidence and deterministic reproduction

Seed 5674, synthetic climate from birth, at 12 years 228 days (4,608 daily steps): browser reported 21.2°C, 48 consecutive healthy days, one formed, one retired and zero surviving circular sites. The current day was eligible, but there were few opportunities throughout its history. In a separate run, the creator grew bulbs under ideal conditions and then enabled synthetic climate; circular structures remained visible at 5 years 218 days, 19.8°C. A single screenshot does not establish subsequent survival.

Headless reproduction: 1,557 healthy days out of 4,608, but only 106 eligible days; one formation and one retirement. With five years at 25°C followed by ten years of synthetic climate, all six original circular sites persisted to year 15 at full maturity. These results reproduce the two observed tendencies, not individual rendered frames.

![V4.1.3 / seed 5674 / synthetic from birth: no active circular sites.](images/part-ii-addendum-image8.jpg)

*V4.1.3 / seed 5674 / synthetic from birth: no active circular sites.*

![V4.1.3 / seed 5674 / healthy growth followed by synthetic climate.](images/part-ii-addendum-image9.jpg)

*V4.1.3 / seed 5674 / healthy growth followed by synthetic climate.*

### 19 / V4.1.4 — environmental resilience

#### First correction: exposure memory

Replace the consecutive-day gate with cumulative, bounded healthy exposure E (0–90; gate 45), while retaining healthyDays only as a diagnostic. For healthy T, quality Q = 1 − 0.65 × \|T − 25\|/5. Stress S = clamp(max(20 − T, T − 30)/25, 0, 1); shock J = clamp((\|T − previous T\| − 2)/8, 0, 1). E gains Q when healthy, otherwise loses 0.10 + 0.35S; subtract 0.25J daily. Formation still requires current healthy temperature, room, root spacing and RNG \< 0.0055Q.

Each site receives resilience R = 0.75–1.35 from a stable seed/id hash. Damage D is bounded 0–180; healthy days subtract (0.22 + 0.28Q)R, stressful days add (0.20 + 0.90S)/R, and shock adds 0.60J/R. Burden B = clamp((D − 45)/135, 0, 1). Healthy growth advances Q(1 − 0.75B)/duration; stress erosion reduces maturity by B(0.20 + 1.35S)/(600R). The 210–600-day maturation range is unchanged.

#### Regression: seed 5674

| **Synthetic from birth, day 4,608** | **V4.1.3** | **V4.1.4** |
|-------------------------------------|------------|------------|
| Healthy days                        | 1,557      | 1,557      |
| Eligible days                       | 106        | 1,434      |
| Formed / retired / active           | 1 / 1 / 0  | 7 / 5 / 2  |

Five years at 25°C, then ten under synthetic climate: V4.1.3 retained all six mature sites; V4.1.4 retained two of the six originals, mean remaining maturity 0.331 (crown/membrane in the separate from-birth test; cluster/membrane in this switched test). The code now registers cumulative stress rather than resetting all progress after a single favorable day.

#### Browser experiment — seed 2120

At 15 years and 25°C, length 0.56× and width 1.78×. At 30 years 309 days, synthetic climate enabled, 11.9°C: length 0.59×, width 1.35×; 12 circular formations, 11 retirements, one immature crown, exposure 58.8/45, mean stress 85%. The 30 FPS reading at 830 × 633 (2,708 lines; 58 circular lines; 35 particles) was taken while aging was paused. Full prior daily climate sequence is not established. The result supports formation and loss under variable conditions but raises concern that deterioration is too aggressive.

![V4.1.4 / seed 2120 / year 15 / 25°C.](images/part-ii-addendum-image10.jpg)

*V4.1.4 / seed 2120 / year 15 / 25°C.*

![Same seed / year 30 + 309 days / 11.9°C.](images/part-ii-addendum-image11.jpg)

*Same seed / year 30 + 309 days / 11.9°C.*

### 20 / Remaining limitation and design revision

#### V4.1.4 — seed 888890

The creator ran synthetic climate from birth. At 12 years 278 days (4,658 steps), 18.5°C, images show only small circular growths. Earlier numerical diagnosis reported 1,421 healthy days, 1,275 eligible days, three formations and one retirement; the mean active count of 0.96 was independently reproduced in the current regression. Both photos are different views of the same age, not separate experiments.

![Seed 888890 / 12 years 278 days / view 1.](images/part-ii-addendum-image12.jpg)

*Seed 888890 / 12 years 278 days / view 1.*

![Same creature and age / view 2.](images/part-ii-addendum-image13.jpg)

*Same creature and age / view 2.*

#### Why simply correcting the gate was insufficient

V4.1.4 still limited formation to 0.19–0.55% per eligible day, required 210–600 equivalent ideal growth days, reduced growth by up to 75% under accumulated stress, and rendered immature sites with smoothstep (p²(3 − 2p)), making early growth visually small. A proposed intermediate parameter test increased maximum formation to 1.2%, shortened duration to 140–400 days and capped growth penalty at 50%; it was not released as a separate version. The earlier trial reported mean active counts of 2.89, 3.38, 4.03, 1.37 and 2.70 for seeds 888890, 5674, 2120, 1847 and 1234, respectively; these intermediate values were not rerun here.

#### Creative decision: from reward to inherent drive

The creator reframed the bulbs as an inherent “DNA” tendency: they should normally want to develop, with their future function (filtration, heat tolerance, respiration or storage) left open. The key distinction is maturity versus reversible physical expression versus injury. Cold should conserve anatomy as visible nubs, while heat should damage and eventually destroy it; return to health should allow healing and new growth. Do not add an actual physiological function yet.

### 21 / V4.1.5 — anatomical adaptation

#### Updated lifecycle and immediate expression

| **Condition** | **Visual response**                                        | **Persistent consequence per simulated day**                                                                   |
|---------------|------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------|
| T \< 20°C     | Contract; 15% local thermal radius at −5°C; no bulb pulse. | No formation, growth, healing, injury or natural retirement progress. Stored maturity and readiness preserved. |
| 20–30°C       | Expand; ±3.5% pulse when healthy.                          | Accumulate readiness, mature, heal, create new sites; natural retirement can progress.                         |
| T \> 30°C     | Neon yellow immediately; shrink as injury increases.       | Pause maturation; accumulate heat injury until removal at D = 180.                                             |

New gate E ≥ 20 (maximum 90); Q unchanged. E gains Q while healthy, remains unchanged in cold, loses 0.08 + 0.28H in heat; H = clamp((T − 30)/25, 0, 1). Birth chance 0.018 × drive × Q per eligible day, with inherited drive 0.85–1.15. Root placement and four seeded family weights remain unchanged. New maturation duration 140–400 equivalent healthy days. R remains 0.75–1.35.

Heat injury adds (0.25 + 1.35H + 0.35J)/R per hot day. Healthy recovery subtracts (0.65 + 0.75Q)R. Mature/immature development pauses in cold and heat; healthy progress increases by Q(1 − 0.50D/180)/duration. Natural retirement begins after 2,000–5,500 healthy mature days and reduces progress by 1/330 per healthy day. Site age still counts every simulated day. Heat death frees slots immediately.

#### Rendering and coloration

ecCircularAppearance: local radius = target radius × maturity^0.85 × (1 − 0.85C) × (1 − 0.70D/180) × pulse, where C = clamp((20 − T)/25, 0, 1). Positive-progress cold sites have a minimum radius of 3 model units, not a guaranteed pixel size at every zoom. No extra body thermal multiplier is applied to circular radius. Injury is visually indicated whenever T \> 30°C or D \> 0, including during paused aging.

| **General heat / scars**         | **Circular injury**              |
|----------------------------------|----------------------------------|
| Dull sand \#C2B280 (194,178,128) | Neon yellow \#DFFF00 (223,255,0) |

Sand replaces the 55°C palette endpoint and the heat component of regional scarring; orange remains at 45°C. Exact neon RGB and full opacity bypass ordinary color quantization for injured circular lines. Other colors remain unchanged; visual distinctness still requires browser confirmation.

### 22 / Regression results and validation

#### Synthetic climate — 4,658 simulated days from birth

The following results were reproduced for this addendum by executing the delivered V4.1.4 and V4.1.5 JavaScript in Node, with browser APIs stubbed. Average active includes immature structures; it is not an average of rendered bulb size. Six simultaneous structures remain the maximum.

| **Seed** | **V4.1.4 mean active** | **V4.1.5 mean active** | **V4.1.5 mean mature** | **V4.1.5 heat deaths** |
|----------|------------------------|------------------------|------------------------|------------------------|
| 888890   | 0.96                   | 4.16                   | 2.07                   | 0                      |
| 5674     | 1.83                   | 4.72                   | 2.41                   | 0                      |
| 2120     | 1.44                   | 5.18                   | 2.92                   | 2                      |
| 1847     | 0.19                   | 4.67                   | 2.38                   | 1                      |
| 1234     | 0.78                   | 4.02                   | 2.43                   | 0                      |

#### Controlled sequence — seed 5674, V4.1.5

| **Age** | **Exposure since prior checkpoint** | **Observed numerical state**                                  |
|---------|-------------------------------------|---------------------------------------------------------------|
| 5 yr    | 25°C × 5 yr                         | Six mature sites.                                             |
| 10 yr   | −5°C × 5 yr                         | Same six; maturity, injury and mature-day counters unchanged. |
| 11 yr   | 35°C × 1 yr                         | Three surviving; injury 172, 145, 176 (max 180, rounded).     |
| 12 yr   | 55°C × 1 yr                         | Zero surviving; six total heat deaths.                        |
| 17 yr   | 25°C × 5 yr                         | Six active new sites.                                         |

A separate 30-day 40°C exposure followed by 100 days at 25°C confirmed recovery of an injured surviving site without lost maturity. Permanent −5°C or 55°C from birth produced no new sites in ten-year tests. Exact repeated seeds, save/reload continuation, migration of V4.1.4 state, finite geometry and exact neon line RGB were also tested. A 349-line circular geometry sample at 35°C and −5°C remained within 432.

#### What is not established

Body, ordinary appendage and climate numerical states matched V4.1.4 for all five synthetic runs. These tests are not a browser render benchmark. Higher mean site counts may be too abundant under some histories; three seeds experienced no heat deaths in this time window. Evaluate longer climates and visual balance before adjusting resilience. No new V4.1.5 browser screenshot or full-resolution FPS measurement is available in this addendum.

### 23 / Time, climate and continuation handoff

#### Pause development, not immediate responsiveness

The creator noticed the temperature slider still changes appearance when aging is paused. Confirmed intentional: draw() uses the current displayed temperature (manual slider or latest simulated climate value), while ecTick() advances ecStep() only in aging/advance modes. Thus temperature color, whole-body size, motion, pulse, particle emission and bulb contraction/neon warning can change without changing stored maturity, tissue damage, day counter or circular injury. Synthetic climate itself advances only with simulated days. A hot slider display alone is not proof of injury; inspect stored injury or resume aging. Preserve this distinction.

#### V4.2 — Climate Dynamics (agreed next direction, not implemented)

Existing climate: T = clamp(25 + 12 sin(2πd/365) + 6 sin(2πd/4015) + weather, −5, 55). Weather follows a correlated daily update, clamp(0.94 × previous + (rng − 0.5) × 3.5, −12, 12). The model already has seasonal curves and weather memory. At nominal 90 days/s a seasonal cycle lasts ~4.1 real seconds; actual throughput varies. Climate keeps advancing internally even when manual temperature overrides it. Do not tie permanent state updates to frame rate.

Creator proposed more natural gradual transitions, persistent weather periods and occasional abrupt storms or extremes. Discuss independent climate speed only if needed: e.g., 50% seasonal phase rate would double the seasonal period; decide separately how weather and long-term cycles should scale. Preserve V4.1.5 climate unchanged for controlled comparison. Climate variability and biological response times are different design levers.

#### State, archive and next tests

- JSON version 415 stores circular exposure, previousTemp, lastChange, per-site damage/resilience, heatDeaths and existing state. V413 upgrades streak to exposure; V414 keeps accumulated exposure. Both reset ambiguous circular injury and stressDays to zero; maturity and anatomy remain. Historical heat deaths cannot be inferred.

- Before V4.2, run seed 888890 synthetic from birth; capture bulb counts, maturity, heat injury, frame rate and screenshots. Repeat the controlled sequence; inspect cold nubs at exhibition zoom, neon/sand distinction and injury recovery. Compare common observation temperatures.

- Retain worm_lung_v4_1_3.js, worm_lung_v4_1_4.js and worm_lung_v4_1_5.js, their text copies, snapshots and exact editor exports. Record runtime and climate sequences. Keep this addendum alongside Parts I and II; Part III can reference it rather than reproduce it. No Git publication verified.

#### Continuation instruction

Preserve the accepted V4.1.5 design and manual presentation controls. Test any change separately, deliver complete replacement code and distinguish simulated results from browser evidence. Add new organ functions or climate controls only with agreement.


---

## Part II — Addendum 2

*Development log & continuation handoff — Part II Addendum 2*

Archive checkpoint: December 13, 2026 • Current source: Version 4.2.2 • Platform: p5.js / JavaScript / WEBGL

### Read this first

This second standalone addendum continues the first Part II Addendum (sections 18–23). It documents the transition from V4.1.5 to V4.2, the control panel revision in V4.2.1, and the axial range correction in V4.2.2. The central question is how to preserve unpredictable individual development while making environmental history more meaningful and restoring dramatic elongation without sacrificing compact anatomy.

### Current state in one minute

- Synthetic climate begins with a seeded cold, temperate or hot birth environment and evolves through gradual seasonal transitions, persistent weather and occasional extreme events.

- The first 365 simulated days form a persistent, intensity-weighted developmental imprint. Inherited traits, early exposure, ongoing exposure and seeded developmental noise interact; early conditions establish a predisposition, not a destiny.

- Body length and width evolve independently. V4.2.2 preserves the signed axial trajectory of V4.2.1, expanding only its positive side so squat forms retain their exact proportions.

- V4.2.1 moves developmental readouts beneath the functional controls and existing status line. Adaptive canvas, manual framing, seed entry, performance readings and save/load remain available.

- V4.1.5 circular behavior remains: cold dormancy with 15% local radius at −5°C; healthy growth and recovery; heat injury, neon yellow and eventual loss. V4.2 adds a modest first-year healthy-exposure bias to formation.

- Numerical tests confirm the new axial mapping. Full browser appearance and exhibition-resolution performance of V4.2.2 remain unverified.

### How to resume

Provide Parts I and II, both addenda, and the exact working V4.2.2 editor export. Keep the delivered worm_lung_v4_2_2.js as a distinct checkpoint. Do not replace the developmental engine or introduce automatic framing, music, biological functions or new environmental variables without agreement.

### 24 / V4.2 — climate dynamics

#### Motivation and creative decision

V4.1.5 established separate thermal responses and cumulative consequences for bulbs. The creator then questioned the speed and naturalism of synthetic temperature changes: ordinary weather tends to follow a curve, persists across successive days and is occasionally interrupted by storms or extreme events. The next request was to randomize the conditions at birth and allow the first year to exert a lasting, weighted influence. The aim was not merely to slow the animation or make the climate more hospitable.

#### Seeded birth environment

| **Birth category** | **Initial range** | **Seasonal phase** |
|--------------------|-------------------|--------------------|
| Cold               | −5 to 5°C         | −π/2               |
| Temperate          | 15 to 35°C        | Random 0 to 2π     |
| Hot                | 45 to 55°C        | +π/2               |

ecClimateNew() uses a dedicated mixed-seed RNG; three birth categories have equal selection weight. ecReset() initially displays 25°C while the birth climate is pending. On simulated day 1, ecClimate() returns birthTemp. If manual climate is selected, the manual value is applied and recorded instead. Restarting the same seed reproduces the same synthetic birth environment. Resume after pausing does not select a new birth climate.

#### Weather implementation

For day d \> 1, daily weather W = clamp(0.965W + (rng − 0.5) × 2.2, −10, 10). Seasonal and long-term components retain 365- and 4,015-day periods, respectively. A birth anomaly A is initialized to match the seeded temperature and decays exponentially with a 180-day time constant. The goal temperature is:

Goal = 25 + 12 sin(2πd/365 + phase) + 6 sin(2πd/4015) + A exp(−(d−1)/180) + W + event.

When no event is active, a 0.35% daily chance initiates a heatwave or cold snap lasting 8–35 days. Amplitude is randomly signed, 7–20°C in magnitude, with a smooth sine envelope. Natural temperature approaches its goal by 22% of the difference per day, limited to ±3°C/day and clamped to −5…55°C. The day-one birth value is an exception to the smoothing rule.

#### Timing and scope

The natural climate continues advancing during manual-temperature experiments, although the creature experiences only the manual value. Toggling back to synthetic climate resumes its current simulated trajectory; the switch itself can cause a jump. No independent climate-speed slider or real weather data was added. This is a procedural artistic climate, not a validated meteorological model.

### 25 / First-year developmental imprint

#### Persistent record, not a dominant-category switch

The creator approved a weighted first-year influence rather than a single winning temperature band. ecImprintRecord() stores firstTemp, firstMode, counts of cold (\<20°C), healthy (20–30°C) and hot (\>30°C) days, and continuous intensity sums. Cold dose = clamp((20 − T)/25, 0, 1); hot dose = clamp((T − 30)/25, 0, 1); healthy dose = 1 − 0.65\|T − 25\|/5. The profile divides each sum by recorded plus unavailable days. The record stops updating after day 365; the underlying anatomy is still free to change.

| **Influence**      | **Base weight** | **Meaning**                        |
|--------------------|-----------------|------------------------------------|
| Inherited traits   | 30%             | Seeded predisposition              |
| First-year imprint | 30%             | Persistent formative exposure      |
| Ongoing exposure   | 25%             | Current cumulative hot/cold memory |
| Seeded noise       | 15%             | Correlated developmental variation |

These coefficients are base weights for axial and radial signals, not measured percentages of a final shape. In the axial equation the two environmental terms are scaled by individual thermal sensitivity (0.25 + 0.40 × thermalResponse). The signed inherited axial gene uses a mixed hash and is independent of radial drive. Width responds to its own gene, cold/heat doses and separate noise. Ongoing thermal memories approach daily intensity with rate 0.0017; seeded noise retains multi-year correlation.

V4.2 also biases ordinary appendage selection: tails ×(1 + 0.5 × early heat), spines ×(1 + 0.35 × early cold), wings/tendrils ×(1 + 0.30 × early healthy dose). Circular formation receives ×(1 + 0.25 × early healthy dose). These multipliers supplement existing seeded weights and eligibility; the four bulb types and V4.1.5 thermal lifecycle remain.

#### Controlled experiment — seed 5674

First 365 days at the indicated manual temperature, followed by 3,285 days at 25°C. The body engine was rerun for this addendum from both delivered source files; the values below are underlying dimensions, not temporary thermal scaling.

| **Year 1** | **V4.2.1 length** | **V4.2.2 length** | **Width, both** |
|------------|-------------------|-------------------|-----------------|
| −5°C       | 2.72×             | 4.00×             | 2.37×           |
| 25°C       | 3.60×             | 4.45×             | 1.75×           |
| 55°C       | 4.42×             | 4.71×             | 1.29×           |

Early experience persists even after nine years of identical conditions. V4.2.2 amplifies positive axial outcomes but retains the same ordering and radial results. This is within-lifetime morphogenesis, not genetic selection across generations.

### 26 / V4.2.1 — controls and time

#### Accelerated time remains equivalent

The creator asked whether +1 year and +5 years bypass the first-year rules. They do not: ecAdvance(n) targets current age + n; ecTick() iterates ecStep() once per simulated day and stops at the target. +1 year processes 365 days and +5 years processes 1,825. The imprint is recorded for days 1–365 regardless of which aging control starts the creature. The advance batch is limited to 120 days with an approximately 8 ms work budget; continuous mode processes roughly slider value / 10 days per 100 ms tick, subject to execution overhead. Same seed + same per-day temperature sequence yields the same numerical developmental state independent of playback speed. Render-time animation and particles may differ.

#### User interface request

The V4.2 screenshot revealed that the body, climate, ordinary anatomy and circular anatomy readouts crowded the age and temperature displays, pushing the frequently used aging controls farther down. The creator requested moving all of that text beneath the existing status line, establishing a future data-collection area without redesigning the interface.

| **Before (V4.2)**                            | **After (V4.2.1 and V4.2.2)**                                                  |
|----------------------------------------------|--------------------------------------------------------------------------------|
| Title, seed, age, temperature                | Title, seed, age, temperature                                                  |
| Body / climate / anatomy / circular readouts | Resume aging, +1 year, +5 years, Stop advance                                  |
| Aging buttons and remaining controls         | Remaining climate, restart, view, presentation, FPS and save/load controls     |
| Existing bottom status line                  | Existing bottom status line, then body / climate / anatomy / circular readouts |

Source diff: only the version comment/title and creation order of ecMorphLabel, ecClimateLabel, ecAnatomyLabel and ecCircularLabel changed. All four are now created after ecStatus, following Save state and the file input. Their update logic, margins, existing controls, and data model were not changed. V4.2.1 uses the same JSON version 420 as V4.2.

#### Presentation constraints carried forward

The canvas adapts to the browser; framing remains manual. Zoom, horizontal and vertical offsets do not alter developmental state. F toggles presentation mode; S saves a still. Paused aging still allows the displayed manual temperature to affect immediate color, movement and contraction, not stored growth or injury. The lower readouts are live diagnostics, not yet an automatically logged dataset.

### 27 / V4.2.2 — axial range expansion

#### Problem discovered during visual testing

The creator reported that the creature no longer appeared to extend as dramatically as before. V4.2 intentionally rebalanced elongation versus shortening, but it also weakened extreme positive development. Earlier conversation comparisons reported a decline in ≥4× elongation from 9% in V4.1.5 to zero in V4.2.1; those earlier seed lists were not retained in the conversation. The essential distinction is direction versus magnitude: approximately equal odds of lengthening or shortening need not imply a narrow range of positive shapes.

#### Targeted correction: preserve the original trajectory

V4.2.2 keeps the old V4.2.1 length update in a new persistent field, axialBaseLength. Its target still depends on the signed weighted axial signal A: m = clamp(2\|A\|, 0, 1); target length = 1 + 3.65m if A ≥ 0, otherwise 1 − 0.50m. The usual development rate and bounds remain. Only the conversion from latent length B to developed length L is changed.

For B ≤ 1: L = B. For B \> 1: let D = clamp(B − 1, 0, R), R = 4.8 − 1 = 3.8, gain G = 4.5. Then:

L = 1 + RGD / \[R + (G − 1)D\].

ecExpandedLength() is monotonic and bounded. It leaves all compact dimensions untouched, preserves the crossing at birth length, expands intermediate positive lengths and never raises the 4.8× axial bound. ecMorphStep() still computes all other body fields exactly as before. This changes the actual rendered developmental proportion, not a camera zoom or a forced new creature type. No extra tissue rings or appendage geometry are required.

#### Paired numerical regression — seeds 1–100

| **20 years / synthetic climate** | **V4.2.1** | **V4.2.2** |
|----------------------------------|------------|------------|
| Shorter than birth               | 47         | 47         |
| Longer than birth                | 53         | 53         |
| At least 2× length               | 26         | 44         |
| At least 3× length               | 2          | 34         |
| At least 4× length               | 0          | 4          |

The source-based repeat reproduced the earlier V4.2.2 results exactly. All 47 compact seeds retained identical axial lengths, every seed retained its original direction, all 100 baseline lengths equaled axialBaseLength, and all other body state fields matched. Threshold rows overlap; they are not exclusive categories. This does redistribute moderately elongated outcomes toward more extreme elongated outcomes, by design, without reducing compact outcomes.

### 28 / Verification and continuation handoff

#### Full daily-engine spot checks

The following three seed examples were rerun through ecStep() for 7,300 days in each version, including anatomy, tissue and circular growth. All compared non-axial numerical state matched exactly, including climate, imprint, width, ordinary sites, circular sites, damage and tissue growth.

| **Seed** | **V4.2.1 length** | **V4.2.2 length** | **Width, both** |
|----------|-------------------|-------------------|-----------------|
| 1847     | 2.88×             | 4.10×             | 0.74×           |
| 5674     | 3.69×             | 4.48×             | 1.55×           |
| 2120     | 1.66×             | 2.85×             | 1.20×           |

The fixed 1–100 seed cohort was also tested using the isolated V4.1.5 climate/body engine: 88 longer than birth, 8 at least 2×, none at least 3× or 4×. This differs from earlier conversation figures with unspecified seed selection (76/54/27/9); keep the earlier figures as historical reports, not a matched cohort or a universal probability. Sequential seed numbers are not a representative random sample of every possible seed; V4.2 introduced additional seed hashing and climate changes. The paired V4.2.1/V4.2.2 comparison is the relevant regression.

#### State and migration

V4.2 and V4.2.1 save version 420; V4.2.2 saves version 422, including axialBaseLength, climate RNG/event state and the imprint. For older saves the inverse map ecBaseFromLength() preserves displayed length at load, then subsequent development follows the revised law. This migration cannot reproduce the counterfactual history of a creature born in V4.2.2. Pre-V4.2 saves have unavailable formative days counted neutrally rather than fabricated. Exact replay should use the same version, seed and temperature sequence.

#### Preserve and test next

- Preserve all three source files (worm_lung_v4_2.js, worm_lung_v4_2_1.js, worm_lung_v4_2_2.js) and the corresponding text copies; export the actual editor sketch and pin the runtime version for GitHub. Keep earlier archives unchanged.

- Inspect seed 5674 at year 20 under synthetic climate, then test multiple compact and elongated seeds at a common temperature. Compare body ratios, not screen size or viewing angle. Check circular growth, sand/neon contrast, cold nubs and manual framing.

- Measure sustained FPS with active aging and exhibition-sized canvas. Record seed, climate mode, temperature changes, age, screenshots and state JSON. Do not treat the headless tests as a rendering benchmark.

Archive provenance: delivered JavaScript and user screenshots/conversation were inspected; all three V4.2 source files pass Node syntax checks. The paired body and three full-step regressions were executed for this addendum. Browser confirmation of the final V4.2.2 visual result and a fresh save/load round-trip are still pending here. No code or earlier archive was modified.
