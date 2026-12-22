---
name: DoctorLawn
description: Owner-operated lawn fertilization and restoration, Downriver Michigan
colors:
  doctorlawn-green: "#78BE20"
  green-press: "#69aa1c"
  green-lit: "#93d63c"
  green-ink: "#4d7a15"
  ink: "#0c0c0c"
  night: "#141414"
  charcoal: "#1d1d1d"
  paper: "#ffffff"
  mist: "#f4f6f0"
  text: "#111111"
  text-mid: "#444444"
  text-soft: "#5c5c5c"
  rule: "#d9ddd2"
typography:
  display:
    fontFamily: "Archivo, Archivo Fallback, system-ui, sans-serif"
    fontSize: "clamp(1.625rem, 6vw, 5.5rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 106"
  headline:
    fontFamily: "Archivo, Archivo Fallback, system-ui, sans-serif"
    fontSize: "clamp(2rem, 1.45rem + 2.4vw, 3.25rem)"
    fontWeight: 800
    lineHeight: 1.04
    letterSpacing: "-0.015em"
    fontVariation: "'wdth' 108"
  title:
    fontFamily: "Archivo, Archivo Fallback, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 700
    lineHeight: 1.2
    fontVariation: "'wdth' 104"
  body:
    fontFamily: "Archivo, Archivo Fallback, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Archivo, Archivo Fallback, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    letterSpacing: "0.08em"
    fontVariation: "'wdth' 110"
rounded:
  sm: "4px"
  md: "12px"
spacing:
  s-1: "0.25rem"
  s-2: "0.5rem"
  s-3: "0.75rem"
  s-4: "1rem"
  s-5: "1.5rem"
  s-6: "2rem"
  s-7: "3rem"
  s-8: "4rem"
  s-9: "6rem"
  section: "clamp(4.5rem, 3rem + 6vw, 8rem)"
  gutter: "clamp(1.25rem, 0.8rem + 2vw, 2.5rem)"
components:
  button-primary:
    backgroundColor: "{colors.doctorlawn-green}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0.875rem 1.5rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "{colors.green-press}"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0.875rem 1.5rem"
  nav:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    height: "4.25rem"
  call-bar:
    backgroundColor: "{colors.ink}"
    height: "3rem"
---

# Design System: DoctorLawn

## Overview

**Creative North Star: "The Fresh-Cut Stripe"**

The lawn is alive, and you watch it get treated. A dark, confident field cut by one clean green line. The page alternates near-black bands with paper and a faintly green-tinted mist. Green appears only where it marks something: the action, the accent word of a heading, a tick, a focus ring. Everything else is structure: heavy expanded headlines, ruled lists instead of cards, generous section rhythm. The real assets (Jeff's photo, the mascot, real lawn photos, the Green Grass Bare Feet graphic) carry the personality; the system stays sturdy and plain around them.

The page is built for one action, a text or call to 313-487-4949. That action is always one tap away: in the hero, after Services and About, in Contact, and on phones in a bottom bar.

**Key Characteristics:**
- Near-black plus one green; no other hues except photography.
- Archivo variable: heavy and expanded for display, normal width for reading.
- Ruled lists and hairlines instead of cards and shadows.
- Section treatments vary (split, dark band, ruled grid, steps on a line, justified photos, featured quote, display phone number).
- One motion idea, mowing, carried from the hero to page changes.
- A real-time lawn opens and closes the page.

## Colors

One loud accent on a neutral ramp, with a dark-green ink for green text on light surfaces.

### Primary
- **DoctorLawn Green** (#78BE20): button fills (always with ink text), accent words and icons on dark bands, focus rings on dark. 8.6:1 on ink. Never text on light surfaces (2.3:1).
- **Green Lit** (#93d63c): the lighter mowing stripe that crosses a green fill on hover.
- **Green Press** (#69aa1c): pressed state of green fills.
- **Green Ink** (#4d7a15): green *text* and icons on light surfaces, and focus rings there. 5.1:1 on paper, 4.7:1 on mist.

### Neutral
- **Ink** (#0c0c0c): header, footer, mobile call bar, text on green.
- **Night** (#141414): dark bands (Why Choose, the gallery and social links as one band, Contact).
- **Charcoal** (#1d1d1d): hover surface on dark lists, video placeholder background.
- **Paper** (#ffffff) and **Mist** (#f4f6f0): light bands; mist is tinted toward the brand green.
- **Text** (#111111), **Text Mid** (#444444), **Text Soft** (#5c5c5c, captions): body text on light surfaces, all ≥ 6.6:1.
- **Rule** (#d9ddd2) on light, white at 14% on dark: hairlines that do the work cards used to.
- On dark, secondary text is white at 76% (body) or 64% (footer), both ≥ 6.9:1.

### Named Rules
**The Stripe Rule.** Green is the cut line, not the lawn. It marks the action and the accent word and never floods a surface.

**The Ink-on-Green Rule.** Text on a green fill is always ink. White on green fails contrast.

## Typography

**Display and body font:** Archivo variable (wght 400–900, wdth 100–115), self-hosted as a 30 KB woff2 subset, preloaded, `font-display: swap`, with a metric-matched Arial fallback ("Archivo Fallback").

**Character:** A sturdy grotesque that reads like truck-side lettering when set heavy and wide, and stays plain and readable at normal width.

### Hierarchy
- **Display** (800, wdth 106, clamp(1.625rem → 5.5rem), 0.96, uppercase): the hero h1 only. Two lines from 601px up; on phones it is 8.5vw so "The Lawn Expert" fills the line.
- **Headline** (800, wdth 108, clamp(2rem → 3.25rem), 1.04, sentence case): section h2s. The trailing word takes the accent color.
- **Title** (700, wdth 104, 1.375rem, 1.2): service names, steps, featured labels.
- **Lead** (400, clamp(1.125rem → 1.3125rem), 1.5): hero sub-copy, section intros, owner quote.
- **Body** (400, 1.0625rem, 1.6, 65ch measure): running text.
- **Small** (0.9375rem): service descriptions, captions, footer.
- **Label** (700, wdth 110, 0.8125rem, 0.08em, uppercase): buttons and footer headings.
- **Phone** (900, wdth 115, clamp(2.25rem → 6rem), tabular numerals): the contact phone number.

### Named Rules
**The One Family Rule.** Archivo does every job by varying weight and width. No second family, no faux italics (`font-synthesis: none`).

## Layout

A centered container of 78rem with fluid gutters (1.25–2.5rem). Sections use fluid vertical padding (4.5–8rem). Spacing follows a 4px-based scale (`--s-1` … `--s-9`). Section heads are left-aligned (title, then a ≤52ch intro). Grids collapse at content-driven breakpoints: 1080px (nav becomes a menu), 960px (3→2 columns), 900px (splits stack), 768px (call bar appears), 600px (single column). The hero sits under a transparent sticky header that turns solid on scroll. Gallery rows are justified: each photo's flex-grow follows its aspect ratio, so mixed landscape/portrait rows share one height.

## Elevation & Depth

Flat. There are no shadows. Depth comes from tonal bands (ink, night, mist, paper) and hairline rules. Photos carry a 12px radius and nothing else; gallery photos use 4px, and run edge to edge on phones.

### Named Rules
**The Hairline Rule.** Separate with a 1px rule or a tonal band, never a card and a shadow.

## Shapes

Firm and slightly softened: 4px on buttons, controls and social squares; 12px on photos and the social-channel panel; full circles only for the step numerals. Ruled tops (2px ink or 1px rule) mark list items.

## Components

### Buttons
Sturdy and direct: buttons should feel like tools.
- **Shape:** 4px corners, min-height 3rem (3.5rem for the hero).
- **Primary:** green fill, ink label, uppercase label type, leading icon (message for texting, phone for calling).
- **Outline:** transparent with a 2px inset ink ring; fills ink on hover. Used for "See More Results".
- **States:** hover mows a lighter stripe across the fill (450 ms), press scales to 0.98 (120 ms), focus shows a 3px ring offset 3px (green ink on light, brand green on dark).
- **Text link with arrow:** underlined at 0.35em offset; the arrow nudges 3px on hover.

### Navigation
- **Desktop:** logo (mascot face + two-tone wordmark), links, green "Contact Us" button, green phone number. One green underline glides between links to mark the active section (scroll-spy, `aria-current`). The header's bottom rule is cut green as a reading-progress line.
- **≤1080px:** a disclosure menu (aria-expanded, Esc/outside click close, focus moves in and back). Opens 350 ms, closes 245 ms. Without JS, links show as a swipeable row.

### Mobile call bar
On phones (≤768px), a fixed bottom bar: green "Text Jeff" (`sms:`) and outlined "Call 313-487-4949" (`tel:`), safe-area aware, visible from first paint.

### Lists
- **Check list / trust row:** icon + text on hairline rules.
- **Services:** five photo stripes, one open at a time (hover, click or keyboard). Under 760px they stack and open independently. Without JS, a plain grid with everything showing.
- **Steps:** ordered list under a strip of turf. Someone pushes a fertilizer spreader down it as the page scrolls: thin, weedy grass fills in green behind, and each numeral turns green as it passes. Never a mower, because DoctorLawn does not mow. The strip runs down the left under 960px.
- **Gallery:** a pinned filmstrip on wide screens with a mouse, a justified grid with "See More Results" elsewhere. Every photo opens in the lightbox (arrows, swipe, Esc). Aerials are 16:9 (`is-wide`), the rest 4:3 or 3:4. Photos are graded as a set: neutral white balance, less haze, no crunchy sharpening, distractions cropped out. Whole-frame edits only: never repaint grass or remove things, because these are proof of real work.
- **Quotes:** one featured quote at display size, then a ruled ledger: name, then quote. No stars.

## Motion

One idea: things are mown. No library; it uses CSS, view transitions, scroll timelines, the Web Animations API and one WebGL2 canvas.

- **Focal:** the hero. The white line rises, the green line is cut in left to right (CSS, from first paint), and the lawn below goes from straw to striped green in the same direction (`js/lawn.js`, about 3 s). The pointer parts the grass; a tap sends a ring of wind through it. The same lawn returns at dusk behind Contact.
- **Page wipe:** links that jump more than a screen mow the next section into view in alternating columns (`js/mow.js`, 950 ms). Shorter jumps just scroll.
- **Reveals:** each kind of content has its own. Photos are mown in, rules are cut left to right, icons are drawn by their stroke, the featured quote rises by line, the phone number rolls like a counter. Headings stay still.
- **Scroll-linked:** the spreader, the filmstrip, Jeff's statement inking in (unread words are #757575, still 4.6:1), and dark bands arriving as uneven stripes that settle level.
- **Easing:** `cubic-bezier(0.16, 1, 0.3, 1)`. Exits about 30% faster than entrances.
- **Budget:** the lawn draws only while on screen and in a visible tab. If the first second is slow it drops blades and resolution, up to three times.
- **Fallbacks:** no WebGL or Save-Data shows a still of the lawn; no scroll timelines keeps the gallery grid; no JS shows everything.
- **Reduced motion:** the lawn is a still, already mown. Nothing moves, and state changes become 150 ms crossfades.

## Do's and Don'ts

### Do:
- **Do** use Green Ink (#4d7a15) for any green text on paper or mist.
- **Do** put ink text on green fills.
- **Do** make every button's action explicit, and keep the phone number one tap away.
- **Do** add photos with the commented `<figure>` template in the gallery; run images through `images/opt/` variants when convenient.
- **Do** keep content visible without JavaScript; motion may only hide what it is about to reveal.

### Don't:
- **Don't** set #78BE20 text on white or mist (2.3:1).
- **Don't** add cards with shadows, hover lifts, eyebrow labels above headings, or Unicode glyph icons.
- **Don't** add a second font family for text. Sansita Swashed exists only inside the Green Grass Bare Feet logo artwork.
- **Don't** add motion that isn't mowing, grass or wind. If it can't be explained that way, leave it still.
- **Don't** show placeholders for photos or videos that don't exist.
