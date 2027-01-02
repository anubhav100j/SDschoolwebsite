# Close the homepage with Visit our campus

Update the S.D. City Public School homepage at `/`. Move the existing **Spaces designed for stillness and discovery.** gallery and **Notices, circulars, and exam schedules.** ledger to dedicated public destinations. Add **Visit our campus** after Admissions and immediately before the footer. Put the school address and actions on the left and a dotted silhouette of Punjab, India, on the right. A single oxblood marker identifies the campus in Adamwal, Hoshiarpur, and links to directions.

## Content and layout

| Element | Content and behavior |
| --- | --- |
| Section heading | **Visit our campus**. Use `id="visit-campus"` on the section and associate the heading with it. |
| Address | **S.D. City Public School**<br />Chintpurni Road, Adamwal<br />Hoshiarpur, Punjab 146001 |
| Primary action | **Get directions** opens directions to the verified campus entrance. |
| Secondary action | **Request a campus visit** links to the existing `#admissions` section and uses the current enquiry flow. |
| Map label | **Adamwal, Hoshiarpur** appears beside the marker and links to the same directions destination as the primary action. |

Use the address already published in `data/site-data.json`, the homepage footer, and the CBSE disclosure. Mark it up as the school’s address. On desktop, align the address and actions with the larger map in the right column. Use the existing site breakpoint to stack the address and actions first, followed by the map. Give the illustration room to breathe and reserve its display space so the layout stays stable while it loads. The map should feel like artwork on the existing section surface.

## Reuse existing design and components

Follow [the brand direction](BRAND_AND_INTRO_ANIMATION.md) and the live definitions in `styles.css`. Assemble the section entirely from existing UI patterns. Use the dotted map as one illustration asset and its marker as a standard link. Keep any additional styling local to the artwork, its label placement, and its one-time pulse.

| Purpose | Existing pattern to reuse |
| --- | --- |
| Section and container | `.section`, `.section--alabaster`, and `.container` for the established surface, gutters, and vertical spacing. |
| Desktop columns and mobile stacking | `.admissions-grid` for the existing two-column proportions and responsive layout. Preserve its behavior on the Admissions section. |
| Heading | `.section-title` uses Newsreader `400` at `--text-heading`. Preserve its line height, tracking, and ink colour. |
| School address | `.body-copy` uses the site’s Inter body weight and `--text-body`. Use `--ink-secondary` for the address. |
| Actions | Use an anchor with `.btn.btn--primary` for **Get directions**. Use `.text-link` for **Request a campus visit** and the visible map label. These use Inter `500` and `--text-sm`. Reuse `.utility-links` for the existing action spacing and wrap, and the established keyboard focus treatment. |
| Gallery, notices, and navigation | Reuse the existing public page shell, header, drawer, footer, gallery cards and modal, and notices ledger and tabs. Update destinations on the existing navigation items using their current classes and interaction patterns. |

Use `--bg-alabaster` for the section, `--ink-primary` for the heading, and the existing ink tokens for body text and labels. Use `--rule-strong` for the muted dot field, `--brand-oxblood` for the marker, and `--brand-mist` for the soft halo. Let the existing button and link classes supply their claret hover and bronze rule treatments. Stay within the three existing type sizes and two public-site font families. Keep all colours tied to existing tokens and use the existing motion easing and duration tokens. Reuse native anchors for navigation through the section, including the map marker.

## Dotted map and marker behavior

1. **Make the silhouette recognizable.** Use a reliable, appropriately licensed boundary for the Indian state of Punjab and record its source and any required attribution. Render a regular field of small, evenly spaced dots clipped to a simplified outline. Keep the whole silhouette visible at phone size. Use a lightweight local vector illustration sized to the existing layout. Load the artwork without a map embed, map SDK, geolocation permission, or third-party request on page load.
2. **Locate the actual entrance.** Verify the public visitor entrance against a school-confirmed map pin or reliable map reference before publishing. Place the marker using the same geographic projection and crop as the boundary. Store the verified coordinates or place reference and use it for both the marker placement and the directions destination. If only the published address can be confirmed, use it for the **Get directions** link, keep the map silhouette visible, and report the precise marker as pending verification.
3. **Keep the location readable.** Use one solid oxblood dot with a soft halo and a visible **Adamwal, Hoshiarpur** label. Keep the label anchored to the marker when the layout resizes. Give the dot and label a single, comfortably large link target, with a visible keyboard focus state. The label must fit at phone widths. Treat the surrounding dot field as decorative and keep the school address as readable HTML.
4. **Pulse once as it comes into view.** Reuse the existing one-time viewport reveal path for the halo if it fits. Animate the halo only, keeping the dot and label still. Let the marker settle into its visible resting state after one pulse. With reduced motion or JavaScript disabled, show the static halo and functional directions link. Keep the address and all links visible before and after the pulse.

## Relocate the current homepage sections

- **Campus gallery.** Move the existing campus cards, photos, descriptions, and detail modal to a dedicated public page. Check for an existing public route first and reuse it if available. Otherwise compose `campus.html` from the existing public page shell and current gallery markup and behavior. Point **Explore our campus**, Facilities, Gallery, footer Campus, and About-page campus links there. Check the desktop menu’s `data-preview-href` and featured card along with the mobile drawer links.
- **Notices and exam schedules.** Move the current ledger to its own public page. Reuse an existing public route if available. Otherwise compose `notices.html` with the existing public page shell, notice and exam tabs, and `js/store.js` data flow. Point the existing desktop and mobile updates entry and footer link there, using **Notices** as the label. Keep publishing and exam data connected to the same store and maintain empty-state handling.
- When relocating the sections, check for assumptions tied to the homepage in `app.js`, asset paths, navigation previews, and any other public page that links to `#campus` or `#updates`. Keep linked and bookmarked homepage fragments usable by forwarding those two legacy anchors to the matching public destinations. Use `#visit-campus` for the location section.

## Implementation and acceptance checks

Keep the implementation scoped to the location section, the two relocated views, and their links. Preserve unrelated working-tree changes and shared behavior in the hero, student scenes, Academic wings, Admissions, and footer.

1. Run `npm start` and review the homepage at 1440 × 900, 390 × 844, and 320 px wide. Confirm the map stays on the right at desktop width, the address and actions lead on phones, and the complete Punjab silhouette and location label remain readable. Check for layout shifts and horizontal overflow.
2. Check the heading, address, and actions against adjacent sections for font family, weight, size, colour, spacing, and visible focus. Confirm the implementation reuses existing UI classes and introduces no shared component or theme tokens.
3. Test the primary link and marker link with a mouse, keyboard, and touch. Confirm both use the same destination and verify that the directions reach the school’s public entrance. Test **Request a campus visit** and confirm it reaches the existing admissions enquiry flow.
4. Scroll down, up, and back to the section. Confirm the halo pulses only once per page load and stays static with reduced motion. Disable JavaScript and verify that the address, map, and links remain usable.
5. Test direct visits to the gallery and notices pages, desktop and mobile navigation, About-page links, footer links, and the legacy homepage fragments. Verify gallery modal open and close, notice and exam switching, and ledger hydration from the existing store. Confirm the old full sections are absent from the homepage.
6. Run `node --check app.js` and `git diff --check`. Report the files changed, browser checks performed, and the source used to verify the entrance. Flag any directions, marker placement, or browser behavior that remains unverified.
