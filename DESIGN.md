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
# Design System: Dheer Maheshwari

## Overview

### A window onto London

The introduction sits in open sky. The railway carries the eye across the page and its arches lead into the dark project list.

The train pauses long enough to see its carriages. Small pixel illustrations carry that same detail into the clock and project rows.

### Key characteristics
- Full-width London skyline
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

**Railway arches.** Let the arches meet the project background directly. Only the weather popover casts a shadow (`0 8px 20px #04092124`).

## Shapes

Draw project icons on a crisp 24 × 24 grid. Separate rows with a 1px rule on mobile. On desktop, give the rule a second, slightly darker edge. Reserve rounded corners for the weather popover.

## Components

- **Clock.** Pair a pixel sun or moon with tabular London time in a transparent button at least 44px high. Underline the time on hover.
- **Conditions.** Anchor the paper popover below the clock. Place weather first, then native skyline radios and the motion checkbox.
- **Contact links.** Follow each label with a diagonal SVG arrow in the text colour. Underline on hover.
- **Section links.** Keep a 2px line beneath the label and arrow, including the mobile CV.
- **Project rows.** Make the icon, title, description and arrow one link. On phones let the icon span both lines and place the description beneath the title.

## Do's and Don'ts

### Do
- **Do** keep a 3px focus outline with a .25rem offset.
- **Do** stop the train and precipitation animations for reduced motion.

### Avoid
- **Don't** bake text or links into the skyline.
- **Don't** add individual card backgrounds or shadows to project rows.
