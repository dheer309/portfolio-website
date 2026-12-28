# London source artwork

| Asset | Native dimensions | Use |
| --- | --- | --- |
| `london.png` | 1983 × 793 | Desktop day and the geometry used to align the nighttime terraces, rails and Eye foreground. |
| `night.png` | 1991 × 790 | Desktop night, including the corrected tower region. |
| `mobile.png`, `mobile-night.png` | 1717 × 916 each | Independently framed mobile day and night paintings. |
| `train.png` | 2172 × 242 | Transparent train sprite for both layouts. |

The adjacent `.txt` files record the ImageGen prompts for the originals. [London.astro](../../src/components/London.astro) imports the originals and converts them to WebP at build time. If an artwork change moves a subject, update its crop or pivot in the matching component and regenerate the [affected masks and cutouts](../../public/README.md). See the [compositing notes](../../DESIGN-HANDOFF.md#compositing) for desktop alignment and depth.
