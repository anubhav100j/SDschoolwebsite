# Implement the S.D. City homepage hero-to-Heritage transition

Implement and verify this feature in the existing repository. Use the public homepage at `/`. The handoff should feel like the next part of the page is arriving as the hero headline leaves. The feature consists of a reversible, scroll-linked hero headline fade and a short, one-time rise for the Heritage heading.

## Context

The homepage currently uses a campus photo behind `#hero-title`, a fixed `#siteHeader`, and a photo mask that blends into Heritage. The first-visit illustrated intro already animates the campus entrance. Use [SOVO’s homepage](https://sovoschool.org/) as a reference for the timing between a departing headline and incoming content. Use S.D. City’s existing photo, typography, layout, and regular page scrolling for the implementation.

Read `docs/HERO_MOTION_PLAN.md` for the diagnosis and baseline measurements. The current effect measures the gap from the **bottom** of the hero headline to the bottom of the fixed header and uses a `112px` fade window. At 1440 × 900 it starts around `414px` of scroll, after the header already covers the start of the headline. On mobile, both JavaScript and CSS disable the fade. The standalone `work/sd-city-hero-desktop.html` file is a separate visual prototype. Verify this feature on `/`.

Edit the existing implementation in `app.js` and `styles.css`. A single inner span in `index.html` is appropriate for isolating the Heritage heading motion. Use the existing vanilla JavaScript, passive scroll listener, and `requestAnimationFrame` scheduling. Keep the patch focused on the two headings and preserve unrelated working-tree edits.

## 1. Fix the hero headline fade

1. Reuse `#hero-title`, `#siteHeader`, the Heritage H2 at `#heritage .heritage-intro h2`, and the existing `--hero-title-opacity` property. Measure the untransformed H1 and H2 boxes. Add the current scroll offset to their viewport coordinates to obtain document coordinates. Use `document.documentElement.clientHeight` for viewport height and the fixed header’s viewport `bottom` for `headerViewportBottom`.
2. Replace the old header-gap formula with the tested timing below. The fade starts as the Heritage heading enters the viewport, with additional reading room if the last line of the hero initially sits too low. It finishes before the first line of the hero moves under the header.

   ```js
   const start = Math.max(
     0,
     heritageHeadingDocumentTop - viewportHeight,
     titleDocumentBottom - viewportHeight + 48,
   );
   const fadeDistance = Math.min(150, Math.max(96, viewportHeight * 0.15));
   const end = Math.min(start + fadeDistance, titleDocumentTop - headerViewportBottom);
   ```

3. When `end - start` is at least `72px`, clamp `(scrollY - start) / (end - start)` to `[0, 1]` and calculate opacity as `1 - progress * progress * (3 - 2 * progress)`. At the top of the page, when the usable fade window is smaller than `72px`, or when a required element is absent, use full opacity. Apply the property to the H1 only. Use the scroll-derived value directly, with no CSS opacity transition or direction-dependent state. The same scroll position should produce the same opacity in both directions.
4. Remove the desktop-only JavaScript media-query gate and the mobile `.hero-title { opacity: 1; }` override. Keep the mobile typography and layout. Retain the reduced-motion CSS safeguard and clear the custom property when reduced motion takes effect. Schedule a fresh update on initial load, resize, `pageshow`, web-font readiness, and motion-preference changes. Read geometry before writing styles and keep at most one pending animation-frame update.

## 2. Give the Heritage heading a short arrival

1. Use the existing text and semantics of the H2. Animate only an inner span set to `display: block`, so the H2 used for scroll measurements stays in place. The paragraph, section layout, and existing `.monograph-grid.reveal` should behave as they currently do.
2. On the heading’s first meaningful entry into the viewport, apply a one-time CSS animation from `translateY(10px)` to `translateY(0)` over about `320ms` with ease-out. An entry point of roughly `16px` inside the viewport is a good starting value. Detect entry from the untransformed H2, and trigger only while part of it is visible below the fixed header. Reuse the same scheduled update and mark the element once so the rise does not replay when the visitor returns. Give this check its own condition so the short-window fallback for the hero does not prevent the Heritage rise.
3. Keep the Heritage heading visible before the effect initializes and while it animates. Under `prefers-reduced-motion: reduce`, show both headings at full opacity with the Heritage heading in its final position. If the preference changes mid-animation, the visual state should reset immediately.

## Interaction details to preserve

- The **Request a campus visit** button stays at full opacity, keeps its keyboard focus ring, and still follows `#admissions`.
- The H1 stays in the normal document flow and accessibility tree. `.hero-content` continues to layer the heading above the photo.
- The campus photo and masks, intro and Skip behavior, bronze rule, fixed navigation, and Heritage chapter controls retain their current behavior.
- Normal scroll, deep links, and browser back/forward scroll restoration continue to work on desktop and mobile.

## Verify before reporting completion

- **Desktop** at 1440 × 900 and 1280 × 720. Start at the top and scroll slowly into Heritage. Check computed H1 opacity near the measured start, midpoint, and end. Expect about `1`, `0.5`, and `0`, with the first line still below the header at the midpoint. Pause, reverse, and jump back to the top. At 1440 × 900, earlier testing found a fade window near `72–207px`. Treat that as a reference, since fonts and browser geometry affect the exact values.
- **Mobile** at 390 × 844 and 360 × 640. Confirm the headline is readable before it fades and reverses on return. Resize through 760 px partway down and check that the effect still responds. In a very short or zoomed viewport, check the full-opacity fallback when the usable fade window is under 72 px.
- **Heritage arrival**. Confirm a small, one-time rise when the heading enters, visible text throughout, and a stable H2 measurement. Scroll away and back to check that only the hero fade repeats.
- **Accessibility and navigation**. Enable reduced motion on desktop and phone widths, and toggle it while partway down. Both headings should render at their normal opacity and position. Tab to and activate **Request a campus visit**, load `/#heritage` directly, and use browser back to test a restored scroll position.
- **Intro and syntax**. Run `npm start` and check `/`, `/?intro=1`, intro Skip, and a returning visit. Run `node --check app.js` and `git diff --check`. Use desktop and mobile browser emulation if available and describe what you actually verified.

When finished, report the files changed, the behavior at desktop and phone widths, the checks you ran, and any checks that remain unverified.
