# Current design references

These screenshots show the built Astro homepage with sample project content. Use them to compare composition, spacing and lighting. See the [scene handoff](../DESIGN-HANDOFF.md) for behaviour and layer ownership.

| View | Desktop | Mobile |
| --- | --- | --- |
| Day | [Day at 1440px](day-desktop.png) | [Day at 390px](day-mobile.png) |
| Night | [Night at 1440px](night-desktop.png) | [Night at 390px](night-mobile.png) |
| Time preview | [Dusk at 1440px](dusk-desktop.png) | — |
| Clock controls | [Open conditions panel at 1440px](conditions-desktop.png) | — |

## Refreshing the references

1. Build the site. Use Chromium at 1440 × 940 CSS pixels for desktop and 390 × 844 for mobile.
2. Fix the clock and mock clear weather. Pause animation at a frame with the train visible. Capture day and night with the conditions panel closed. Keep the time preview hint visible in the mobile references.
3. Capture dusk with the selected preview time distinct from the London clock, and capture the conditions view with the popover open. Keep the filenames in the table when replacing screenshots.

Use the [visual test guide](../tests/README.md#visual-checks) for interim captures and motion checks. Editable scene art lives in [source plates](../assets/plates/README.md). The original concept mockups remain in Git history.
