---
name: DoctorLawn
description: Owner-operated lawn fertilization and restoration, Southeast Michigan
colors:
  doctorlawn-green: "#78BE20"
  green-hover: "#69aa1c"
  green-deep: "#4d8a14"
  ink-black: "#0c0c0c"
  night-field: "#141414"
  charcoal: "#1d1d1d"
  graphite: "#2a2a2a"
  paper: "#ffffff"
  mist: "#f6f6f6"
  text-ink: "#111111"
  text-mid: "#444444"
  text-light: "#888888"
  rule: "#e0e0e0"
typography:
  display:
    fontFamily: "Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(2rem, 5vw, 3.4rem)"
    fontWeight: 800
    lineHeight: 1.1
  headline:
    fontFamily: "Segoe UI, system-ui, sans-serif"
    fontSize: "clamp(1.6rem, 3vw, 2.4rem)"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "0.04em"
  title:
    fontFamily: "Segoe UI, system-ui, sans-serif"
    fontSize: "1.2rem"
    fontWeight: 800
    lineHeight: 1.2
  body:
    fontFamily: "Segoe UI, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Segoe UI, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 700
    letterSpacing: "0.05em"
rounded:
  sm: "4px"
  md: "8px"
  lg: "10px"
  pill: "50%"
spacing:
  section: "5rem"
  container-gutter: "1.5rem"
  grid-gap: "1.75rem"
components:
  button-primary:
    backgroundColor: "{colors.doctorlawn-green}"
    textColor: "{colors.ink-black}"
    rounded: "{rounded.sm}"
    padding: "0.85rem 2.2rem"
  button-primary-hover:
    backgroundColor: "{colors.green-hover}"
  button-outline-light:
    backgroundColor: "transparent"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "0.85rem 2.2rem"
  card:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "2rem 1.5rem"
  nav:
    backgroundColor: "{colors.ink-black}"
    textColor: "{colors.paper}"
---

<!-- SNAPSHOT: captures the system as it stood on 2026-12-03, before the redesign branch. Refresh with $impeccable document after the refinement ships. -->

# Design System: DoctorLawn

## Overview

**Creative North Star: "The Fresh-Cut Stripe"**

A dark, confident field with one clean green line cut through it. DoctorLawn's identity is near-black with one bright, slightly yellow lawn green (#78BE20), so it reads like a freshly mowed stripe against the shade. The brand is tidy and proud of its work. The owner's real van, the doctor mascot and the "Green Grass Bare Feet" graphic carry the personality, so the surrounding system has to stay plain and sturdy and not compete with them.

Today the system expresses that intent only partly. Dark bands (hero, "Why Choose", contact, footer) alternate with white and light-grey bands of centered card grids. Type comes from the visitor's OS (Segoe UI, Segoe Script, Georgia), and icons come from a Font Awesome webfont plus Unicode glyphs (✓ ★ ▶). Every content section repeats the same move: a centered uppercase heading with a green second word, a centered subtitle, then a grid of white cards that lift on hover.

**Key Characteristics:**
- Near-black and one green: no secondary or tertiary hues apart from third-party social brand colors.
- Two-tone headings: the trailing word of each heading is set in green.
- Uppercase, heavy (800) headlines with slight positive tracking.
- Solid green buttons with near-black text and firm 4px corners.
- Dark and light bands alternate, with no other variation in section treatment.

## Colors

One loud accent on a neutral black-to-white ramp.

### Primary
- **DoctorLawn Green** (#78BE20): the brand accent. It's used for button fills, the trailing heading word, the phone number, check bullets, the nav underline, trust-badge discs and the hero badge. It's strong on dark surfaces (about 9.6:1 on ink-black) and **fails on white (about 2.3:1)**, which is where it's currently used for heading accents and the owner title.
- **Mown Green** (#69aa1c): the hover state for green fills.
- **Deep Turf** (#4d8a14): declared but barely used (the old form-success state).

### Neutral
- **Ink Black** (#0c0c0c): the nav and footer background, and the text on green buttons.
- **Night Field** (#141414): the dark section bands ("Why Choose" and contact).
- **Charcoal** (#1d1d1d) and **Graphite** (#2a2a2a): the trust strip, placeholder tiles and dark gradients.
- **Paper** (#ffffff) and **Mist** (#f6f6f6): the light section bands and card surfaces.
- **Text Ink** (#111111), **Text Mid** (#444444) and **Text Light** (#888888): body text on light surfaces.
- **Rule** (#e0e0e0): card borders.

### Named Rules
**The Stripe Rule.** Green is the cut line, not the lawn. It marks the action and the accent word, and it never floods a surface.

## Typography

**Display Font:** Segoe UI (with system-ui, sans-serif)
**Body Font:** Segoe UI (with system-ui, sans-serif)
**Accent Fonts:** Segoe Script (the owner's signature) and Georgia (a decorative quote mark)

**Character:** Generic system text set heavy and uppercase for headlines. It has no family of its own, so it renders differently on Windows, macOS and Android.

### Hierarchy
- **Display** (800, clamp(2rem, 5vw, 3.4rem), 1.1, uppercase): the hero h1 only.
- **Headline** (800, clamp(1.6rem, 3vw, 2.4rem), 1.2, uppercase, 0.04em): section titles, centered.
- **Title** (800, 1.1–1.2rem, 1.2): card headings.
- **Body** (400, 0.9–1.1rem, 1.65): card copy and subtitles. There's no max line length set.
- **Label** (600–700, 0.78–0.95rem, 0.05–0.1em, uppercase): buttons, the hero badge and the trust-badge captions.

## Layout

A single centered container of 1140px with 1.5rem gutters. Sections use 5rem vertical padding throughout. Content grids use `auto-fit` / `auto-fill` with minmax(220–300px) columns and a 1.25–1.75rem gap. Two-column splits (hero, owner, "Why Choose") collapse to one column at 960px, and the hero graphic is hidden below that width. At 768px the nav links collapse into a hamburger dropdown and the nav phone number is hidden. The sticky nav is 68px tall, matched by `scroll-margin-top`. Spacing values are ad hoc rem values, not a tokenized scale.

## Elevation & Depth

Lifted. Every card carries an ambient shadow at rest and a deeper shadow on hover, plus a translateY(-4px) lift. Depth is decorative rather than structural, because cards are never interactive apart from their call buttons.

### Shadow Vocabulary
- **Card rest** (`box-shadow: 0 2px 12px rgba(0,0,0,0.14)`): every card and gallery tile.
- **Card hover** (`box-shadow: 0 8px 24px rgba(0,0,0,0.14)`): paired with the hover lift.
- **Photo lift** (`box-shadow: 0 8px 32px rgba(0,0,0,0.14)`): the van photo.
- **Graphic drop** (`filter: drop-shadow(0 6px 24px rgba(0,0,0,0.5))`): the hero tagline PNG.

## Shapes

Firm and slightly softened. Buttons have 4px corners, cards and tiles 8px, and photos 10px. Icon discs (trust badges, check bullets, play buttons) are full circles. There's a 4px green left rule on the owner quote and a 2px green bottom rule under the nav.

## Components

### Buttons
Sturdy and direct: buttons should feel like tools.
- **Shape:** firm corners (4px).
- **Primary:** a DoctorLawn Green fill with Ink Black text, uppercase 700 type at 0.95rem with 0.05em tracking, and 0.85rem × 2.2rem padding.
- **Hover / Focus:** the fill steps to Mown Green and the button scales to 0.98 on press. **There is no custom focus style.**
- **Outline (light):** a transparent fill with a 2px white border that fills white on hover. Used on dark backgrounds only.

### Cards / Containers
- **Corner Style:** 8px.
- **Background:** Paper, with a 1px Rule border.
- **Shadow Strategy:** "Card rest" at rest, "Card hover" plus a 4px lift on hover.
- **Internal Padding:** 1.5–2rem.
- **Variants:** service card (dark icon header plus body, list and button), feature card (centered icon and text), testimonial card (stars, italic quote, author, and a faint green quote mark).

### Navigation
- **Style:** a sticky Ink Black bar with a 2px green bottom rule. The logo is the mascot plus a two-tone "DoctorLawn" wordmark, followed by the green phone number, then the links.
- **States:** links are white at 85% opacity. Hover and active turn the text green with a 10% green tint. The last link is a solid green "Contact Us" button.
- **Mobile:** below 768px a three-bar toggle shows or hides a dropdown. It has no aria-expanded, no animation and no focus management.

### Trust Strip
A row of five circular green icon discs on Charcoal, each with a two-line uppercase caption.

## Do's and Don'ts

### Do:
- **Do** keep the near-black and DoctorLawn Green (#78BE20) pairing as the whole identity.
- **Do** put near-black text on green fills. Never white on green.
- **Do** keep buttons firm-cornered (4px), solid and direct.
- **Do** let the real assets (van, mascot, Green Grass Bare Feet graphic) carry the personality.

### Don't:
- **Don't** set #78BE20 text on white or Mist. It's about 2.3:1, which fails WCAG.
- **Don't** use white text on a green fill. That fails contrast too.
- **Don't** use Unicode glyphs or emoji as icons.
- **Don't** show placeholder tiles for photos or videos that don't exist.
