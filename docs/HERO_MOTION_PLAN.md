# Homepage hero fade fix

## What went wrong

The current fade measures the distance between the **bottom** of `#hero-title` and the bottom of the fixed `#siteHeader`. That puts most of the fade near the point where the headline has already passed under the header. The 760 px mobile breakpoint disables the fade in both JavaScript and CSS. The visit button stays fully opaque in both cases.

I reproduced the behavior on the locally served homepage in Chromium, with external fonts blocked. Scroll positions are rounded to the nearest CSS pixel.

| Screen | Current behavior | Tested timing based on Heritage |
| --- | --- | --- |
| 1440 × 900 | Fully opaque through about 414 px. Half opacity at 470 px, when only 56 px of the heading box remains below the header. | Starts at 72 px, reaches half opacity around 140 px, and finishes at 207 px. |
| 1280 × 720 | Fully opaque through about 304 px. Half opacity at 360 px. | Fades from 64 to 172 px. |
| 390 × 844 | Stays fully opaque for the entire scroll. | Fades from 40 to 167 px. |
| 360 × 640 | The mobile gate disables the fade. | Fades from about 76 to 172 px. |

Expanding the existing range from 112 to 160 px still leaves the heading fully opaque throughout the proposed fade window at 1440 × 900 and 1280 × 720. The temporary test used the Heritage heading entering the viewport as the start, then confirmed that the headline retraced the fade on the way back up. The test also kept opacity at `1` with reduced motion enabled.

Test the public homepage at `/`. The separate `work/sd-city-hero-desktop.html` reference uses `#sd-preview-headline`, has no homepage scroll handler, and had zero scrollable distance at 1440 × 900. A fade test there needs a separate scrollable preview setup.

## Implementation brief

Apply this patch to `app.js` and `styles.css`. Reuse the existing `#hero-title`, `#siteHeader`, `#heritage .heritage-intro h2`, and the scroll scheduler. The desired sequence is a fully readable headline on arrival, a fade as the Heritage heading enters the viewport, and the same fade in reverse as visitors return. Only the H1 changes opacity.

1. Replace the header-gap trigger with the timing below. Read document positions by adding the current scroll offset to each element’s `getBoundingClientRect()` coordinates. Read the fixed header bottom directly in viewport coordinates. Use `document.documentElement.clientHeight` as the viewport height.

   ```js
   const start = Math.max(
     0,
     heritageHeadingDocumentTop - viewportHeight,
     titleDocumentBottom - viewportHeight + 48,
   );
   const fadeDistance = Math.min(150, Math.max(96, viewportHeight * 0.15));
   const end = Math.min(start + fadeDistance, titleDocumentTop - headerViewportBottom);
   ```

   The `48px` guard gives the visitor a little scroll distance after the full headline has entered the viewport on shorter screens. The end cap finishes the fade before the header covers the first line. If the window is shorter than `72px`, keep full opacity and let the heading scroll away naturally.

2. Clamp `(scrollY - start) / (end - start)` to `[0, 1]`. Use the existing `1 - p * p * (3 - 2 * p)` curve and write to `--hero-title-opacity`. Keep the page top at opacity `1`, including when the measured start is `0`. Use the existing passive scroll and `requestAnimationFrame` scheduling, with no CSS transition, so pausing and reversing scroll immediately holds or reverses the effect. Measure again on initialization, resize, `pageshow`, and after web fonts are ready. If a required element is missing, leave full opacity.
3. Remove the JavaScript desktop-only gate and the `opacity: 1` override in the mobile `.hero-title` rule. Keep the reduced-motion media query and clear the inline custom property when reduced motion is enabled. The heading stays in the document flow and accessibility tree. Keep `.hero-content` stacking, the bronze rule, the campus photo and masks, the intro, and the visit button behavior intact.

## Acceptance checks

- At 1440 × 900 and 1280 × 720 with normal motion, start at the top and scroll slowly into Heritage. At the measured start, midpoint, and end, computed H1 opacity should be about `1`, `0.5`, and `0`. The first line should still be below the fixed header at the midpoint. Pause and reverse. The same position should produce the same opacity in either direction. Jumping to the top should restore opacity `1` immediately.
- Repeat at 390 × 844 and 360 × 640, and resize across 760 px while partway down. The full heading should get a chance to appear before fading. Check a very short or zoomed viewport where the fade window falls below 72 px and verify the full-opacity fallback. If available, check an actual phone browser as its address bar moves.
- Test reduced motion at desktop and phone widths, including toggling the preference during the fade. Check a direct visit to `/#heritage` and a restored position after back navigation. The visual state should match the current scroll position.
- Run `npm start` and check both finishing and skipping `/?intro=1`. During the scroll fade, the photo and **Request a campus visit** button keep their normal appearance, the button retains its visible keyboard focus and `#admissions` target, and the page keeps scrolling normally. Run `node --check app.js`.
