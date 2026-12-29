# Browser scripts

[london.ts](london.ts) drives the clock and skyline on the homepage. [Page.astro](../layouts/Page.astro) runs a small head script on every route before the page renders. It uses `Europe/London` and initially selects day from 07:00 to 18:59. Without JavaScript the default palette is day, the clock and time slider are inactive, and the project pages and links remain usable.

- **Clock.** Update the London clock on load and every 10 seconds. Big Ben follows actual London time in Auto and the selected scene time during previews.
- **Auto and previews.** Auto uses London minutes and applies the weather service’s daylight flag to correct large seasonal mismatches. Day selects noon and Night selects midnight. Drag and keyboard input set a custom preview. The selected time determines the CSS plate blend, dusk tint, page colours and coordinates and opacity of both bodies. The active slider exposes that time through its ARIA value.
- **Weather.** Request conditions for fixed central London coordinates from Open-Meteo on load and every 15 minutes, using a five-second timeout. `data-weather` controls rain or snow. A failed response clears the weather effect and lets Auto use London time alone. A manual preview keeps its selected time.
- **Motion.** `data-paused` pauses decorative animation inside `.scene`. [London.astro](../components/London.astro) handles `prefers-reduced-motion` in CSS.

See the [design handoff](../../DESIGN-HANDOFF.md#controls-and-motion) for the visitor controls and the [test guide](../../tests/README.md) for how to exercise them.
