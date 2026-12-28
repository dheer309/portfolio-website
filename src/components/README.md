# Components

The [scene layer map](../../DESIGN-HANDOFF.md#scene-layer-map) maps each feature to its source. The [compositing notes](../../DESIGN-HANDOFF.md#compositing) cover coordinates, depth and WebKit rendering.

Keep decorative motion inside the `.scene` element assembled by [London.astro](London.astro) so its pause and reduced-motion rules apply. Use distinct keyframe names. [SunControl.astro](SunControl.astro) renders decorative discs inside that scene and the focusable slider and hint outside it. Both instances share their orbit and dimensions.

[Projects.astro](Projects.astro) renders the shared list for the homepage and project index. [ProjectIcon.astro](ProjectIcon.astro) supplies the detail heading and list icons. [Arrow.astro](Arrow.astro) supplies the arrow for contact, section and project links. Shared page styles are in [site.css](../styles/site.css).
