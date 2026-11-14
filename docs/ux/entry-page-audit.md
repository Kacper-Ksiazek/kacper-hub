# Entry page UI/UX audit and plan

Audited page: `/react-native/low-level-cpp/cpp-for-js-developers/` (dev server, 2026-11-14).
Checked at 1440×900 light, 375×812 dark, plus DOM measurements. Scope is the entry view
(`src/components/entry-view/`, the content blocks in `src/components/content/`, and the
related rules in `src/styles/global.css`). The Astro dev toolbar pill at the bottom is
dev-only and ignored.

## What already works

- Calm palette, good body contrast (≈6.5:1 for `--ink` on the page background), Geist at a
  generous 20px / 36px line height.
- Breadcrumbs, lede, accent rule, "Updated today" stamp, scroll progress bar, back-to-top.
- Copy button on code, wiki-link hover popovers, `Reveal` self-check, collapsed sources
  with favicons. No horizontal scroll at 375px.

## Findings

Severity: **P1** hurts reading every visit · **P2** noticeable friction · **P3** polish.

### Reading and layout

| # | Sev | Finding | Evidence |
|---|-----|---------|----------|
| 1 | P1 | **Line length is far too long on desktop.** `.entry .prose { max-width: none }` inside a 1080px column gives ~98 characters per line at 20px. Comfortable reading is 60–75. Eyes lose the next line, which matters most in a dense technical note. | `global.css:388`, measured `<p>` width 984px |
| 2 | P1 | **No table of contents / section navigation.** The note has 10 H2s and ~5 screens of text, but there is no "on this page" rail, no current-section highlight, and no way to jump. At 1440px the right side is wasted space that a rail could use once the measure is capped. | `headings` list, `toc: false` |
| 3 | P2 | **Headings have no permalink anchors.** IDs exist (`#reading-a-jsi-signature`) but there is no hover `#` / copy-link affordance, so sharing or citing a section requires devtools. | `headerAnchors: 0` |
| 4 | P2 | **Weak heading hierarchy.** H2 is 23px against 20px body (1.16×) with 32px top margin, so sections blur together while scrolling. | computed `h2` styles |
| 5 | P3 | Long 3-column `Compare` cards at 20px body text give ~25 characters per line and 450px-tall cards; text reads as a narrow ragged column. | screenshot "Values copy, references alias…" |

### Diagrams and code

| # | Sev | Finding | Evidence |
|---|-----|---------|----------|
| 6 | P1 | **Mermaid diagram is unreadable on a phone.** The wide `flowchart LR` is scaled to fit 330px, so labels shrink to ~4px. There is no zoom, pan, horizontal scroll, or "open full size". On desktop labels are 15px in a 956px SVG, which is fine. | 375px screenshot of "From .cpp files to one library" |
| 7 | P2 | **Code blocks have no file / language label.** The header + source example puts two files in one fence separated only by comments; a filename tab (or `Tabs` with `JsiInstaller.hpp` / `JsiInstaller.cpp`) would make the split instantly visible. Language (`cpp`) is in `data-language` but never shown. | `pre[data-language="cpp"]` |
| 8 | P3 | Code font is 14px against 20px prose; the jump is large. Inline code in paragraphs is fine. ~15px block code would balance. | `--code-font: 0.88rem` |

### Header and metadata

| # | Sev | Finding | Evidence |
|---|-----|---------|----------|
| 9 | P2 | **Tags are not shown on the entry.** Frontmatter has `cpp, react-native, jsi, native` and `/tags/` pages exist, but the entry offers no path to them. | `tags: []` in rendered DOM |
| 10 | P2 | **The "Updated" pill competes with the title.** On phone it sits beside a three-line H1 and squeezes it; on desktop it floats far right, detached. Created date and reading time are absent. | 375px screenshot |
| 11 | P3 | The type icon tile beside the H1 adds width but little meaning on an entry page (the sidebar already shows the type). On phone it pushes the title into three lines. | 375px screenshot |

### Navigation and end of page

| # | Sev | Finding | Evidence |
|---|-----|---------|----------|
| 12 | P2 | **No previous / next within the folder.** The folder is a learning sequence ("later notes cover…"), yet the page ends at See also / Sources with no "next note" step. | end-of-page screenshot |
| 13 | P3 | "See also" and "Sources" look like the same card style as body blocks; the end-matter does not read as a separate zone. Sources only shows URLs as the second line; a `kind` badge (`docs`) exists in data but is unused. | `sources.astro` |
| 14 | P3 | `Check yourself` has a single question and the `Reveal` gives no "show answer" cue beyond a chevron. | `Reveal.astro` |

### Mobile specifics

| # | Sev | Finding | Evidence |
|---|-----|---------|----------|
| 15 | P2 | The floating hamburger chip overlaps H2 text while scrolling (sits on top of "From .cpp files…", "Values copy…"). No solid backdrop / compact header on scroll. | 375px screenshots |
| 16 | P3 | Breadcrumbs wrap to two lines; on phone only the parent folder is needed (or truncate the middle). | 375px screenshot |
| 17 | P3 | 20px body + 36px leading on 375px gives ~30 characters per line; 18px would be closer to the 45–55 target on phones. | 375px screenshot |

### Accessibility

| # | Sev | Finding | Evidence |
|---|-----|---------|----------|
| 18 | P2 | Wiki-link popover is hover/focus only and has `role="tooltip"` without `aria-describedby` linking it to the anchor; screen readers will not announce it. | `entry-client.ts`, `entry-view.astro` |
| 19 | P3 | Check that `prefers-reduced-motion` covers the scroll progress bar and sidebar motion (`sidebar-motion.css`). | not verified |

## Plan

Each phase is small and shippable on its own. All changes stay inside the entry view,
content blocks, and `global.css`, keep the single 760px phone breakpoint
(`docs/ai-rules/styling/phone-reading.md`), and follow `docs/ai-rules/astro/*` (component
folder, domain logic in tested `.ts`).

### Phase 1 – Reading comfort (P1, CSS only)

1. Cap prose measure: `.entry .prose { max-width: 68ch }` and the same cap for the lede.
   Let wide blocks (`.diagram`, `.figure`, `Compare`, code) break out to the full column
   width so diagrams keep their size. Fixes #1, softens #5.
2. Strengthen H2: ~1.6rem, `margin-top: 2.75rem`, optional hairline above. Fixes #4.
3. Phone body: 18px / 1.7 under 760px. Fixes #17.
4. Block code 0.94rem. Fixes #8.

Verify: measured `<p>` width ≈ 650–700px at 1440px; screenshots at 1440 and 393.

### Phase 2 – Section navigation (P1/P2)

1. New `entry-view/components/toc.astro` fed by `headings` from `render(entry.entry)` (Astro
   already returns them). Pure logic (filter H2/H3, skip "See also") in `toc.ts` with a
   colocated Vitest test.
2. Desktop ≥1200px: sticky right rail next to the capped prose, active section via
   `IntersectionObserver` in `entry-client.ts`. Below that: a collapsible "On this page"
   `<details>` under the lede. Fixes #2.
3. Heading permalinks: a hover `#` button on `.prose h2, h3` that copies the URL (reuse the
   copy-code button pattern). Fixes #3.

### Phase 3 – Diagrams and code (P1/P2)

1. Mobile diagrams: wrap the rendered SVG in a horizontally scrollable container with a
   minimum width (e.g. `min-width: 640px` for `LR` flowcharts) and a fade edge hint, plus an
   "Expand" button that opens the SVG in a full-screen `<dialog>` with pinch-zoom. Logic in
   `src/scripts/diagrams.ts`. Fixes #6.
2. Code block header: show language and an optional `title="JsiInstaller.hpp"` meta from the
   fence (Shiki/Sätteri meta string) in a slim bar above the code, next to the copy button.
   Fixes #7. Content follow-up (via content-author, not part of this phase): split the
   header/source example into `Tabs`.

### Phase 4 – Header and end matter (P2)

1. Meta row under the H1: `Note · 6 min read · Updated today · #cpp #jsi …` (tags link to
   `/tags/<tag>/`). Reading time computed in `src/lib/content/` with a test. Move the
   Updated pill into this row. Fixes #9, #10.
2. Drop or shrink the type tile on phone. Fixes #11.
3. Prev / next cards from folder order (sidebar tree already has the order) above See also.
   Logic in `entry-view/related.ts` or a new `sequence.ts`, tested. Fixes #12.
4. End-matter zone: section label styling, `kind` badge on sources. Fixes #13.
5. `Reveal`: "Show answer" / "Hide answer" label on the summary. Fixes #14.

### Phase 5 – Mobile chrome and a11y (P2/P3)

1. On scroll down, the floating chip becomes a compact translucent top bar with the note
   title; hides on scroll down, shows on scroll up. Fixes #15.
2. Breadcrumbs on phone: collapse middle crumbs to `…`. Fixes #16.
3. Popover: set `aria-describedby` on the active link, keep tooltip semantics; add
   tap-to-preview on touch (first tap previews, second navigates) or leave touch as plain
   links. Fixes #18.
4. Audit `prefers-reduced-motion`. Fixes #19.

### Suggested order

Phase 1 → 2 → 3 give the largest reading gain for the least risk. Phases 4 and 5 are
independent and can follow in any order.

### Done check per phase

`bun run validate`, `bun test`, `bun run check`, `bun run build`, then screenshots at
1440×900 and 393×852 in light and dark (`docs/ai-rules/tooling/verify-before-done.md`).
