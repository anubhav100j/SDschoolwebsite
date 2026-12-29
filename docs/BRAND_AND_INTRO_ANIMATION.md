# Brand Direction & Intro Animation Plan

**Project:** S.D. City Public School, Hoshiarpur — Official Website  
**Status:** Centered School Entrance Intro Shipped (Full-Site Re-theme Pending)  
**Mode:** Light Mode Only  

---

## 1. Visual Reference

The school's physical campus building defines the target identity: a crisp, warm-white architectural facade anchored by a rich reddish-maroon fascia signboard and matching brickwork pillars.

![S.D. City Public School building reference — white facade and reddish-maroon signboard](assets/school-building-reference.jpg)

---

## 2. Target Color Palette (Light Mode Only)

**Direction:** *Heritage Oxblood & Alabaster with Brushed Bronze* — blends the timeless collegiate poise of Option A (deep oxblood + warm alabaster grounds) with the warmer, architectural **Brushed Bronze** accent from Option B (`#A67C52`), which harmonizes naturally with the building's reddish-maroon signboard without feeling stark or flashy.

![S.D. City Public School Color Palette Schema](assets/color-palette.svg)

| Role | Token (Proposed) | Hex | Source / Usage |
| :--- | :--- | :--- | :--- |
| **Primary Background** | `--bg-page` | `#FFFFFF` | Crisp white ground for hero cards, modals & primary contrast |
| **Canvas Ground** | `--bg-alabaster` | `#FCFBF9` | Whisper-warm off-white page ground for calm, architectural polish |
| **Alternating Band** | `--bg-linen` | `#F3EFEA` | Soft neutral section band for rhythm without heavy boxes |
| **Dominant Brand Maroon** | `--brand-oxblood` | `#7A1F24` | Heritage Oxblood refined from the campus signboard (logo, CTAs, highlights) |
| **Deep Maroon (Hover / Shade)** | `--brand-claret` | `#521317` | Deep Claret for hover states, active borders, and deep emphasis |
| **Brushed Bronze Accent** | `--accent-bronze` | `#A67C52` | Warm architectural bronze for hairline rules, crest details & `EST. 1890` |
| **Soft Maroon Wash** | `--brand-mist` | `#F5ECEC` | Subtle tint for quiet badges, callouts, or selected states |
| **Primary Ink** | `--ink-primary` | `#1E1918` | Espresso Charcoal for headings and body text (WCAG AAA on white) |
| **Secondary Ink** | `--ink-secondary` | `#5A514E` | Warm Slate for captions, metadata, and supporting paragraphs |
| **Subtle Rule / Divider** | `--rule` | `rgba(30, 25, 24, 0.14)` | Crisp hairline editorial dividers and structural outlines |

### Usage Balance (60 / 30 / 10 Rule)
- **~60%+ Light Grounds:** `#FFFFFF`, `#FCFBF9`, and `#F3EFEA` keep the website airy, spacious, and premium.
- **~25–30% Ink & Structure:** `#1E1918` / `#5A514E` typography and subtle hairline dividers provide editorial clarity.
- **~8–10% Brand Accents:** `#7A1F24` (Heritage Oxblood) reserved for the wordmark, primary buttons, and key focal moments; `#A67C52` (Brushed Bronze) used sparingly (~2–3%) for thin rules and legacy cues.

> **Note on current codebase:** The existing [styles.css](../styles.css) currently uses a Deep Botanical Pine (`#0F2119`) + Antique Bronze (`#8A6830`) + Chalk Limestone (`#FAF9F6`) palette. Aligning the rest of the website to this Heritage Oxblood, Alabaster & Brushed Bronze palette is tracked in **Section 5 (Open Decisions)**.

---

## 3. Typography

Retaining the existing two-family editorial pairing for the website, plus a condensed sans face dedicated to the photographed signboard in the intro animation:

- **Display / Editorial (`--font-serif`):** `Newsreader` — refined editorial serif for section headings and the hero.
- **UI / Supporting Copy (`--font-sans`):** `Inter` — crisp geometric sans-serif for navigation, body text, and the tracked uppercase **`PUBLIC SCHOOL`** line in the intro signboard (`600`).
- **Intro Signboard (`Barlow Semi Condensed` `600`):** Used solely for **`S.D. City`** on the oxblood fascia sign to match the proportions of the physical school entrance sign.

---

## 4. Intro Animation Specification

### Style: Centered School Entrance Elevation

Before revealing the live homepage hero, a centered **`720 × 404`** inline SVG reconstruction of the S.D. City Public School façade ([assets/school-building-reference.jpg](assets/school-building-reference.jpg)) is drafted onto a warm paper sheet with a faint drafting grid.

- **Composition:** Centered on `x = 360`, preserving the frontal elevation, shallow arched entrance and steps, three upper windows beneath the sign, white pilasters, brick end bays, mirrored outer wings, and flat roof railings.
- **Signboard:** Oxblood (`#7A1F24` → `#521317`) fascia directly above the entrance at **`x = 190–530`**, **`y = 105–174`**, displaying **`S.D. City`** in warm-white **Barlow Semi Condensed 600** (`40px`, `y = 142`) and **`PUBLIC SCHOOL`** underneath in tracked **Inter 600** (`14px`, `letter-spacing: 0.18em`, `y = 164`), both centered on `x = 360`. Keeping those proportions across viewports preserves balanced top/bottom padding inside the signboard and clear separation below the `y` descender.
- **Responsive framing:** Full-viewport warm paper gradient (`#FCFBF9` → `#EDE4D6` mixed to match the preview) with `preserveAspectRatio="xMidYMid meet"` so there is no paper seam and the complete building remains visible on narrow phones.

### Choreography & Timing (3.90s Total)

Frame-driven inline SVG animation (`requestAnimationFrame` with smoothstep easing `p * p * (3 - 2 * p)`), lifting the paper sheet directly into the live homepage hero and starting the existing hero image settle (`scale(1.045)` → `scale(1.0)` over `760ms`) in lockstep with the lift.

```mermaid
flowchart LR
    A["0.00–0.75s<br/>Ruler Settle & Top Line"] --> B["0.63–1.72s<br/>Façade Draft & Ruler Fade"]
    B --> C["1.72–2.48s<br/>Oxblood Fill & Sign Copy"]
    C --> D["2.48–3.33s<br/>Guides Recede & Hold"]
    D --> E["3.33–3.90s<br/>Paper Lift & Hero Settle"]
```

| Time Window | Action |
| :--- | :--- |
| **0.00–0.75 s** | The bronze ruler makes a short settling motion (`0.00–0.28s`). The pencil fades in and draws the top edge of the sign along the ruler (`0.145–0.745s`), with its tip attached to the growing line. |
| **0.63–1.72 s** | The façade takes shape: outer roof and wall silhouette (`0.63–1.39s`), railings and wing piers (`0.77–1.34s`), pilasters and horizontal bands (`0.81–1.51s`), entrance bay and arch (`1.04–1.58s`), and sign frame (`1.14–1.70s`). Window details (`1.12–1.68s`) and soft masonry/plaster fills (`1.26–1.80s`) resolve in place as the ruler lifts slightly and fades (`0.855–1.20s`). |
| **1.72–2.48 s** | Oxblood fills the sign left to right (`1.72–2.30s`) while soft fascia depth registers behind it. As the fill settles, both lines of lettering reveal in place via a top-down clip mask (`2.07–2.48s`). |
| **2.48–3.33 s** | Construction guides fade out and the drafting grid softens (`2.41–2.88s`), holding cleanly on the finished façade and readable school name. |
| **3.33–3.90 s** | The warm paper sheet lifts upward (`translateY(0 → -101%)`) to reveal the live homepage hero underneath, triggering the existing hero settle simultaneously. |

### Behavior, UX & Accessibility

- **Zero external animation libraries:** Pure inline SVG + CSS + vanilla JS (`requestAnimationFrame`).
- **Session frequency:** Uses `sessionStorage` key `sdcps-intro-seen` so the intro plays **once per browser session**. Append `?intro=1` to force replay during testing.
- **Skip & Escape:** Bottom-right `Skip` button, clicking the sheet, or pressing `Escape` dismisses the intro smoothly—whether pressed during drawing or mid-exit—and immediately hands off to the hero settle without snapping or stalling.
- **Reduced motion:** Respects `prefers-reduced-motion: reduce` by bypassing the intro completely (even with `?intro=1`) and rendering the homepage immediately.
- **Scroll & focus cleanup:** Locks body scroll via `body.is-intro-active` while visible; removes locks, blurs any focused intro control, marks `aria-hidden="true"`, and sets `is-done` / `intro-skipped` on completion or skip so the homepage remains fully interactive and accessible.
- **First-paint safety:** Animated SVG layers start collapsed/hidden in markup and `render(0)` runs synchronously before waiting briefly for `document.fonts.ready` (250ms fallback), preventing flashes of the finished building.

### Shipped Files

- [index.html](../index.html) — Loads `Barlow Semi Condensed:wght@600` and embeds the approved `720 × 404` inline SVG intro markup.
- [styles.css](../styles.css) — Defines the preview's scoped color tokens, typography rules, full-viewport paper sheet, narrow-phone sizing, hero settle rule, and reduced-motion bypass.
- [app.js](../app.js) — Runs the frame-driven timeline, hero settle handoff, `sessionStorage`/`?intro=1` logic, `Skip`/`Escape` handling (including mid-exit), and cleanup.

---

## 5. Open Decisions Before Implementation

1. **Scope of re-theming:** Apply the White + Reddish Maroon palette *only* to the intro animation first, or re-theme the full website in the same pass?
2. **Emblem / Crest:** Keep the intro purely typographic (`S.D. CITY` + rule + subtitle), or include a subtle crest mark above the wordmark (current minimalist SVG crest vs. official school seal)?
3. **Play frequency:** Confirm **once per session** (`sessionStorage`) vs. playing on every full page load.
4. **Wordmark text:** Confirm exact lockup — `S.D. CITY` / `PUBLIC SCHOOL · HOSHIARPUR` (or include `EST. 1890`).
