# Redesign Academic Wings as a pen-drawn scroll story

Implement the Academic wings redesign on the S.D. City Public School homepage at `/`. Begin at the current **Academic wings** heading, immediately below **Growing in and beyond the classroom** and its student scenes. Preserve the student section’s copy, layout, cutouts, captions, and pointer-depth effect. Use the new section to show how learning develops from Pre-Nursery to Class XII and help parents find the curriculum for their child’s grade.

## Layout and copy

Use the existing container, warm alabaster surface, Newsreader headings, Inter body type, and oxblood accent. Give the chapter text and artwork space to breathe. Reserve enough space for the longest grade label and passage so the stage keeps a steady composition as chapters change. The grade range is the largest text in each chapter, with the wing name above it and a short passage below.

Keep **Academic wings** as the heading. Use this introduction above the pinned stage.

> From Pre-Nursery to Class XII, students move from learning through play to choosing subjects and preparing for their next step.

| Wing | Grade range | Passage | Drawing |
| --- | --- | --- | --- |
| Foundational | Pre-Nursery to UKG | Stories, play, and early number work help children find their voice and build confidence in the classroom. | An open notebook. Its spine is visible at entry, and the cover and ruled pages draw in around it. |
| Preparatory & middle | Grades I to VIII | Projects, debates, and guided lab work give students ways to use what they learn across subjects. | The notebook’s ruled lines extend into a project grid. |
| Secondary | Grades IX to X | Analytical writing, practical work, and independent study help students prepare for the Class X board exams. | The grid becomes a geometry construction with a measured arc and fine guide lines. |
| Senior secondary | Grades XI to XII | Students pursue Science, Commerce, or Humanities and prepare for further study with career guidance and faculty mentorship. | The geometry arc rises into a veranda arch. Three paths extend beneath it and a few masonry lines finish the drawing. |

Keep any copy adjustments grounded in the existing Academic wings content. Use the veranda silhouette in `assets/hero-campus.jpg` as a reference for the final drawing.

## Pen-drawn illustration

- Use fine oxblood linework with enough stroke weight to read clearly at phone size. Use a secondary, lighter weight for notebook rules, geometry guides, and masonry details. Give the stroke simple rounded ends. The visible artwork consists of the drawing itself.
- Animate the stroke as though a pen is tracing it. Choose shared lines that visibly carry through each transformation. The notebook rules become the grid, parts of the grid become the geometry guides, and the geometry arc becomes the top of the veranda. Retain recognizable portions of the old form as the next one takes shape.
- Draw the main outline first and add details near the end of each transition. Hold each finished drawing long enough to register. Keep decorative motion quiet while the passage is being read.
- Use lightweight, scalable paths in a fixed drawing area. Prototype the geometry-to-veranda transition first to establish the stroke weight, timing, and how the shared paths carry through at phone size.

## Native scroll and pinning

Let the heading and introduction enter in normal document flow. Pin the stage beneath the fixed header with CSS sticky positioning. Drive the artwork from scroll progress through this component’s own scroll range. Wheel, touch, trackpad, and keyboard scrolling continue to move the page normally. Scrolling backward retraces the strokes and restores the matching chapter. After the final hold, release the stage naturally into the curriculum rows.

Use about three viewport heights of travel while pinned as a starting point. Adjust after testing on a phone so the four passages are comfortable to read. Use this timing as an initial guide, measured over the pinned travel.

| Scroll progress | Stage behavior |
| --- | --- |
| 0–18% | Show Foundational from the beginning. Finish drawing the notebook early and hold. |
| 18–26% | Carry the notebook rules into the project grid and switch to Preparatory & middle. |
| 26–43% | Hold the project grid and passage. |
| 43–51% | Draw the geometry construction from the grid and switch to Secondary. |
| 51–68% | Hold the geometry construction and passage. |
| 68–78% | Extend the arc into the veranda and switch to Senior secondary. |
| 78–100% | Hold the completed arch and final passage, then release into the curriculum directory. |

Change the wing name, grade range, and passage together once per transition, when the next drawing has begun to register. Keep the text still between transitions. Keep a visible **Jump to grade details** link in the same place throughout the pinned stage, including the first chapter.

Scope the scroll logic to this section. Update progress at most once per animation frame while the stage is active, and account for layout changes such as viewport resizing and phone rotation. Restore the right chapter when the browser restores a scroll position. Leave scrolling, the stage’s footprint, and keyboard focus under normal browser control.

## Responsive layout and accessible reading

- **Desktop.** Use two columns within the existing container. Put the chapter and jump link on the left and the larger illustration on the right.
- **Phone.** Keep the same four chapters, drawing transitions, and pinned behavior. Stack the illustration above the copy and keep the jump link visible. Size the stage for the visible viewport below the fixed header, and check it with the mobile browser toolbar expanded and collapsed.
- **Static layout.** Show four chapters with finished drawings in normal document flow when reduced motion is enabled, JavaScript is unavailable, or the entire stage cannot fit comfortably at the current viewport height or text size. Use this layout as the HTML baseline and enable pinning only when it can be measured and used.
- Keep the chapter headings and passages in reading order for assistive technology. Treat the drawings as decorative. If the pinned presentation uses a visual copy of the active chapter, hide that copy from assistive technology and expose the full semantic chapter sequence once. Keep the jump link in the tab order. Chapter changes should neither move focus nor generate live announcements.

## Curriculum directory and links

Replace the current Academic wings tabs and panel photographs with four native `<details>` rows in normal flow immediately after the sequence. Show each wing name and grade range in its `<summary>`. Keep the existing descriptions, curriculum highlights, and admissions links inside the corresponding rows. Use the existing wing IDs where possible so incoming links can still find the matching row. Check existing consumers before removing the tab markup, styling, or switcher JavaScript.

| Link or fragment | Destination |
| --- | --- |
| `#academics` | The existing **Growing in and beyond the classroom** entry point. |
| `#academic-wings` | The **Academic wings** heading, reached from the existing **Explore academic wings** link. |
| `#academic-wing-details` | A visible heading above the four curriculum rows, reached from **Jump to grade details**. |

Offset the destinations for the fixed header. Direct links and the jump link must land on readable content, including on phones and with reduced motion. Keep the existing `#campus` gallery available in normal page flow after Academics.

## Implementation scope and verification

Work in `index.html`, `styles.css`, and the relevant parts of `app.js`. Reuse the site’s fonts, colour tokens, container, and header offsets. Keep the scroll sequence and artwork self-contained. Preserve unrelated working-tree changes.

1. **Build the static content first.** Lay out all four chapters, their finished drawings, and the curriculum directory. Confirm the content fits, the two academic links land correctly, and all disclosures work with JavaScript disabled.
2. **Add the pinned sequence.** Start with the arc-to-veranda transition, then connect the remaining drawings. Tune the stage height and reading holds on a phone before refining desktop spacing.
3. **Verify the homepage in the browser.** Run `npm start` and test at 1440 × 900, 390 × 844, and 320 px wide. Test on desktop Chrome and mobile Safari if available. Check for clipping, shifting text, horizontal overflow, and a visible jump or blank gap at entry and release.
4. **Exercise scrolling and accessibility.** Scroll slowly and quickly in both directions, use keyboard scrolling, rotate a phone, and check a short or zoomed viewport. Verify that the chapter and drawing always agree, the pinned layout falls back when needed, and reduced motion displays every chapter. Test focus order and keyboard activation of all four disclosures.
5. **Check links and surrounding behavior.** Open `/#academics`, `/#academic-wings`, and `/#academic-wing-details` directly. Test the two on-page academic links, the four enquiry links, and the campus gallery. Verify the student scenes and their existing pointer-depth effect still behave as before.
6. **Run `node --check app.js` and `git diff --check`.** Summarize the implementation, actual browser checks, and anything still unverified.
