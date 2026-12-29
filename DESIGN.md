---
name: Dheer Maheshwari
description: A personal portfolio overlooking London's railway.
colors:
  paper: "#fff1de"
  ink: "#101b2c"
  ground: "#121c2c"
  light: "#fff1df"
  night-sky: "#02051c"
  night-ground: "#02051b"
  hover: "#ffb873"
  focus: "#ed873e"
  description: "#d5d4d4"
  divider: "#667082"
typography:
  display:
    fontFamily: "'Crimson Pro Variable', Georgia, serif"
    fontSize: "min(5.2vw, 7.5rem)"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-.027em"
  heading:
    fontFamily: "'Crimson Pro Variable', Georgia, serif"
    fontSize: "clamp(2rem, 2.95vw, 4rem)"
    fontWeight: 500
    lineHeight: 1.04
    letterSpacing: "-.01em"
  intro:
    fontFamily: "'Figtree Variable', sans-serif"
    fontSize: "clamp(1.125rem, 1.79vw, 2.4rem)"
    lineHeight: 1.26
    letterSpacing: ".001em"
  label:
    fontFamily: "'Figtree Variable', sans-serif"
    fontSize: "clamp(1rem, 1.4vw, 1.625rem)"
    fontWeight: 470
  project:
    fontFamily: "'Figtree Variable', sans-serif"
    fontSize: "1.3em"
    fontWeight: 660
rounded:
  popover: "6px"
spacing:
  gutter: "17.7vw"
  mobile-gutter: "6vw"
  nav-gap: "3.45vw"
components:
  clock:
    typography: "{typography.label}"
  conditions:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.popover}"
    padding: "1.15rem 1.25rem"
    width: "min(19rem, 90vw)"
  contact:
    typography: "{typography.label}"
    padding: ".55em 0"
  section-link:
    typography: "{typography.label}"
    textColor: "{colors.light}"
    padding: ".35em 0 .13em"
  project-row:
    textColor: "{colors.light}"
    padding: ".7vw .4vw .7vw .08vw"
---
# Dheer Maheshwari’s design system

Use [site.css](src/styles/site.css) for shared styles and the [scene layer map](DESIGN-HANDOFF.md#scene-layer-map) to locate component-scoped styles. Compare visual changes with the [current screenshots](design-reference/README.md). The [Impeccable sidecar](.impeccable/design.json) carries design metadata and component previews for tooling.

## Overview

### A window onto London

The introduction sits in open sky. The railway carries the eye across the page and its arches lead into the dark project list.

The train crosses the viaduct. Big Ben shows London time or the selected preview time, the Eye turns, and the crane lowers its hook into the city. The movement makes the view feel occupied while the project links stay easy to scan. Pixel icons carry the same art direction into the clock and project rows.

### Key characteristics
- Full-width London skyline
- Cream daylight, a warm dusk and a deep navy night with lit windows
- Serif headings and plain sans-serif links
- Flat project rows with pixel icons

## Colors

### Primary

Warm orange connects the sunrise and train to interactive details. Use peach for hovered project and section links and a deeper orange for keyboard focus.

### Neutral

Use ink on paper by day and light text on the night sky after dark. Match the project background to the foot of the illustration, including the mobile daytime navy (#101a2a). Keep descriptions a softer grey than titles.

## Typography

Crimson Pro gives the name and section headings closely spaced serifs. Figtree carries the introduction, links, project names and article text.

### Hierarchy

On phones the name scales to 10.1vw and the introduction opens to 1.32 line height. Project names stay 1.3 times the description size. Articles allow 62ch at 1.6 line height.

## Layout

Align the clock, name and work section to the left gutter. Leave 13.4vw on the right. Between 761px and 1060px widen the introduction to 53vw. At 760px and below use equal gutters, move the CV below the list and set the mobile skyline in normal flow. At 370px and below tighten navigation gaps to 2.7vw.

## Elevation & Depth

**Railway arches.** Let the arches meet the project background directly. The weather popover casts the UI shadow (`0 8px 20px #04092124`).

**Scene depth.** The distant towers sit behind the nearer rooftops and aerials. Keep the Shard tallest, the Eye near St Paul’s height and Big Ben’s face legible at normal size. Use the painted towers as the reference for contrast and edge softness. The train, foreground houses and framing branches carry more visual weight than the distant skyline.

## Shapes

Draw project icons on a crisp 24 × 24 grid. Separate rows with a 1px rule on mobile. On desktop, give the rule a second, slightly darker edge. Reserve rounded corners for the weather popover.

## Components

- **Clock.** Pair a pixel sun or moon with tabular London time in a transparent button at least 44px high. Underline the time on hover.
- **Conditions.** Anchor the paper popover below the clock. Place weather first, then native skyline radios and the motion checkbox.
- **Sun and moon.** Keep the orbit in open sky and the hit area at least 44px. On mobile, align the hint to the disc’s centre height, place it on the side facing open sky and keep the label inside the viewport. Maintain hint contrast at dawn and dusk. Let aircraft, clouds and branches pass in front of the disc while the hit area stays accessible.
- **Contact links.** Follow each label with a diagonal SVG arrow in the text colour. Underline on hover.
- **Section links.** Keep a 2px line beneath the label and arrow, including the mobile CV.
- **Project rows.** Make the icon, title, description and arrow one link. On phones let the icon span both lines and place the description beneath the title.

## Design checks

- Keep a 3px keyboard focus outline with a .25rem offset.
- Preserve the complete static composition under reduced motion. Pause and reduced motion apply to decorative movement.
- Keep text and links as page elements above the artwork. Keep project rows flat, separated by rules.
- Review day, dusk and night at both layout sizes. Confirm that the copy has open sky around it and that the clock, wheel and hook stay readable against the artwork.
