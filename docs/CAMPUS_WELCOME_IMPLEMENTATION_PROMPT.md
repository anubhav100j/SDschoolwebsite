# Convert Heritage into Welcome To Our Campus

Implement the first section below the hero on the S.D. City Public School homepage at `/`. Replace the current Heritage introduction and prominent chapter tabs with a **Welcome To Our Campus** section. A parent should be able to see where the school is, get a sense of the campus, and find the existing campus gallery at a glance.

## Design and content

Use a single editorial layout on the existing warm alabaster surface. On desktop, place the copy on the left and a larger campus photograph on the right. Align the heading near the top of the photograph so it comes into view early as visitors scroll. On phones, put the copy and link first, followed by the photograph. Use the existing container, Newsreader headings, Inter body text, and a restrained oxblood link. Keep the spacing close enough to the hero for the campus photo blend to continue naturally.

Use this content for the primary welcome block.

| Element | Copy or asset |
| --- | --- |
| H2 | **Welcome To Our Campus** |
| Body | Explore our 135-kanal campus on Chintpurni Road in Adamwal, Hoshiarpur. Shaded verandas, open playing fields, and dedicated spaces for reading and science give students room to learn, play, and explore. |
| Primary link | **Explore our campus**, linking to the existing `#campus` gallery farther down the homepage. |
| Photograph | Reuse `assets/hero-campus.jpg`, the Academic Quadrangle photograph already used in this section. Use a landscape crop that keeps the arches and courtyard visible. Reuse the existing alt text. |
| Caption | Academic Quadrangle, Adamwal Campus |

Keep the photograph in a `<figure>` with a `<figcaption>`. Reserve its display space with image dimensions or a CSS aspect ratio so loading it does not shift the page. Use the existing image file and lazy loading for this below-hero photograph. The primary block should remain concise, with one clear next action. Use the local school content as the source for any copy adjustments.

## Preserve history and existing links

1. Keep the outer section’s `id="heritage"` as the existing fragment URL and navigation target. Leave the desktop and mobile **About Us** links pointing there. The new H2 can have its own ID for `aria-labelledby`. Keep the separate `#campus` section and its gallery interactions in place.
2. Move the existing four historical chapters and their details out of the primary layout into a collapsed native `<details>` element just below the welcome block. Use **School history** as the summary and `id="school-history"` on the disclosure. Preserve the original wording as regular headings, paragraphs, and lists inside it. Remove obsolete tab roles, tab-only visibility rules, and the era-tab JavaScript after checking their usages. Keep shared styles and animations used by Academics or other sections.
3. Point the footer’s **Heritage** link to `#school-history`, so the section’s historical content is still easy to find. Check that the summary is visible below the fixed header when reached through that link.

## Preserve the hero handoff

- Keep this as the first section after the hero, inside `.home-opening`. Preserve the existing section layering and hero photo mask.
- The current opening-motion code in `app.js` measures `#heritage .heritage-intro h2` and animates the `.heritage-title-inner` span. Retain those hooks with the new heading, or update the corresponding JavaScript and CSS together if you change them. Keep the measured H2 itself stationary and apply the one-time rise only to its inner span.
- Verify that the existing fade reverses when scrolling back toward the hero and that the new heading gets the existing one-time rise. Keep both headings readable with reduced motion and preserve the existing hero **Request a campus visit** link and intro Skip behavior. Reuse the current motion implementation.

## Implementation and checks

Work in `index.html`, `styles.css`, and the relevant parts of `app.js`. Keep the changes scoped to the opening section, its history disclosure, and its links. Preserve unrelated working-tree changes. Use existing assets and CSS tokens.

- Run `npm start` and open the main homepage. At 1440 × 900 and 390 × 844, confirm **Welcome To Our Campus** is the first H2 after the hero, the copy is readable, and the image stays within the layout with no horizontal overflow.
- Scroll slowly down and back up on desktop and phone widths. Check that the opening fade and heading arrival still run at the right points. Repeat with reduced motion. Confirm there is no visible jump when the photograph loads.
- Test desktop and mobile **About Us**, direct navigation to `/#heritage`, **Explore our campus**, the footer **Heritage** link, and keyboard activation of **School history**. Check that the original chapters are readable when expanded and that the existing campus gallery still works.
- Run `node --check app.js` and `git diff --check`. Summarize what changed, what you verified in the browser, and any checks that remain open.
