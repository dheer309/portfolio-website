# London scene handoff

The homepage opens with a London clock, contact links, Dheer’s name and an introduction. The railway runs across the bottom of the illustrated scene and its arches meet the selected projects section. Desktop puts the copy over open sky. At 760px and below, the artwork follows the copy in normal flow and the CV link moves below the project list. See the [current references](design-reference/README.md) and [design system](DESIGN.md).

## Controls and motion

| Visitor action or scene detail | Behaviour |
| --- | --- |
| Open the clock | The popover shows current London conditions, Auto, Day and Night options, and a Pause motion checkbox. Escape closes it. The clock displays actual London time, including BST. Big Ben follows it in Auto and displays the selected time during previews. |
| Preview another time | Drag the sun or moon, or focus the time-of-day slider and use the arrows in 30-minute steps. Home goes to midnight and End to 23:59. The active body and lighting change through dawn and dusk. The mobile hint follows the active body and dismisses after interaction. Select Auto to restore live lighting. |
| Watch the railway | The train crosses on an 18-second loop. Its headlamp fades in with night. The sitting and curled rooftop cat poses react to the train on the same cycle. |
| Watch the landmarks | The London Eye turns on a 140-second loop with upright cabins. It and Big Ben light up at night. The crane arm slews, the trolley tracks along it and the rope lowers and raises the hook. |
| Watch the sky and rooftops | Clouds drift by day. A flock and a plane cross the sky. Stars and occasional meteors appear at night. Smoke and leaves drift, windows flicker and a neighbour passes behind the window frames. The Shard’s red tip and glow blink together. Rain or snow can appear with live weather. |
| Pause or reduce motion | Pause freezes decorative animation in place. The system reduced-motion setting disables it and shows a static scene. The live clocks and time preview still work. |

Weather failure keeps the clock and animated scene available and clears the precipitation effect. The project links and content work without JavaScript. For timing, state attributes and weather rules, see [Browser scripts](src/scripts/README.md).

## Scene layer map

| Change | Edit here |
| --- | --- |
| Hero structure, introduction placement and mobile layout | [Homepage](src/pages/index.astro) arranges the intro, scene, slider and projects. [Shared styles](src/styles/site.css) set the gutters, breakpoints and copy spacing. Profile text and links live in [site.ts](src/site.ts). |
| Train, tracks, headlamp, rain, snow, dusk tint and motion pause | [London.astro](src/components/London.astro) imports the four plates and train, assembles `.scene` and defines the train position, precipitation, tint and scene-wide motion rules. |
| Source art, overlays and cropping | [Source plates](assets/plates/README.md) lists original art and dimensions. [Public cutouts and masks](public/README.md) identifies the derived assets. [Skyline.astro](src/components/Skyline.astro) positions and blends the plates, clears painted elements that move and places foreground cutouts. |
| Big Ben or the London Eye | [Skyline.astro](src/components/Skyline.astro) owns placement, scale, roofline and the Eye’s foreground cutout. [BigBen.astro](src/components/BigBen.astro) owns the clock tower and hands. [LondonEye.astro](src/components/LondonEye.astro) owns the wheel, upright cabins and night lighting. |
| Construction crane | [ConstructionCrane.astro](src/components/ConstructionCrane.astro) patches over the painted arm, pivots a crop of the original art and animates the trolley, wire and hook. Foreground clipping hides lowered parts of the hoist. |
| Plane, birds, stars and meteor | [SkyActivity.astro](src/components/SkyActivity.astro) owns sprites and flight paths. [Skyline.astro](src/components/Skyline.astro) owns the drifting clouds and painted-branch masks. |
| Windows, neighbour and Shard beacon | [CityLights.astro](src/components/CityLights.astro) owns windows and the neighbour. [ShardBeacon.astro](src/components/ShardBeacon.astro) masks the red tip and halo within the night plate and preserves the spire below. |
| Smoke, drifting leaves or rooftop cat | [RooftopBreeze.astro](src/components/RooftopBreeze.astro) owns smoke and leaves. [RooftopCat.astro](src/components/RooftopCat.astro) owns the cat and the reactions timed to the train. |
| Clock popover and sun/moon slider | [Clock.astro](src/components/Clock.astro) owns the button and conditions panel. [SunControl.astro](src/components/SunControl.astro) owns the discs, matching hit areas and drag hint. [london.ts](src/scripts/london.ts) owns actual time, weather, scene options and orbit state. |

## Compositing

**Changing a plate or crop.** Each viewport has its own day and night paintings. Measure crops and pivots in native plate pixels, then convert to percentages so they scale with the scene. Keep each patch confined to the subject it replaces. A whole-plate overlay can bring back the original birds, cat or crane arm.

**Moving Big Ben or the Eye.** Big Ben replaces the painted water tank. Keep The Shard tallest and the Eye around St Paul’s height. On mobile, keep both animated landmarks to the left of the nearby TV aerial. The Eye rotates as a complete wheel behind an alpha cutout of the roofs and aerial, so buildings occlude only the spokes and cabins they actually cross. The clock tower base follows the nearby roofline.

**Keeping desktop aligned at dusk.** The desktop night plate scales its tower region to match the day outline. The night terraces, rails and Eye foreground use colour-graded day geometry. The train uses one track height across desktop lighting states. The terrace lights follow day coordinates and the beacon patch follows the corrected night tower. Check these layers together when changing either desktop plate.

**Changing the sky orbit or foreground.** The visible sun and moon sit above stars and below clouds that cross their path, branches and moving aircraft. The [sky masks](public/README.md#sky-masks) preserve holes between leaves and leave the sky transparent around clouds. The interactive hit areas and hint sit above the scene and share coordinates with the visible discs. Keep that alignment through orientation and viewport changes. On mobile the arc clears the Shard and the hint stays on the inward side of the active body.

**Changing landmark edges.** WebKit has rendered small CSS blur values more strongly than expected on scaled SVGs. The Eye uses an SVG convolution filter on mobile and at desktop night. Big Ben and the crane hook and rope rely on their painted shapes for edge detail. Inspect the actual WebKit image before adding blur.

## Verify changes

Check day, dusk and night at 390px and 1440px. For layout changes, also check 760px and 761px. Compare the old and new positions of the train, cat, landmarks and cutouts. For animation changes, sample several points in the relevant cycle and check Pause motion and system reduced motion. Use the [test guide](tests/README.md) for browser commands and the [references](design-reference/README.md) for the capture procedure.
