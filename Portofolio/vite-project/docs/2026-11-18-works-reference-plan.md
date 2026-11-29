# Works motion and hover project names

Status: IMPLEMENTED on 2026-11-18 after the user's instruction to implement.

## Implementation and verification

- Full-viewport slots now use the measured 140px desktop / 240px mobile gaps.
- Motion interpolates over incoming target bounds at the reference's half-
  viewport threshold, with its scale/y targets, center origin, mobile first-card
  overrides, and damping-60 / stiffness-236 / mass-1 springs.
- The measured 517px trailing hold is a real grid child, plus one row gap.
  Padding alone does not extend the sticky constraint area correctly. The
  shared exit carries all four cards upward with their 20px steps intact.
- All four links have a pointer-following white project-name pill, styled in
  JetBrains Mono at 12px. Hit testing updates under a stationary pointer while
  scrolling, including as cards animate. EcoSort's pill remains available with
  All Works visible. Pointer exit and route unmount remove the label.
- Keyboard focus shows the corresponding label. Mobile/touch layouts retain
  visible JetBrains Mono names directly on the cards; no extra tap is required.
  Akira Expanded remains the section heading font. ASCII fonts are untouched.
- All 14 focused Works/layout tests and focused ESLint pass. Production build
  passes with the existing bundle-size warning. Full-project lint retains the
  previously documented PageTransition export warning.
- Browser checks passed for all four hover names, stationary-pointer scrolling,
  EcoSort with All Works visible, desktop/mobile spacing, keyboard focus,
  reduced motion, and project navigation to `/work/ecosort`.

The following analysis records the pre-implementation comparison.

## Scope

Match Turugshan's per-card travel, shrink/translation, and hover project-name
behavior for Gridism, Sonority Music Studio, Persil, and EcoSort. Include a
working name for the final project. Keep the accepted card dimensions,
project images, typography, links, and EcoSort image treatment.

The separately authorized final exit is already implemented: the whole stack
rises with EcoSort, retaining the 20px steps. Forward/reverse desktop and mobile
browser checks passed. Incorporate this requirement when matching the complete
reference timeline; do not regress to independently collapsing sticky offsets.

## Evidence from agent-browser

Reference: https://www.turugshan.com/, inspected 2026-11-18.
Compared with http://localhost:5173/ at 1536x714 and 375x812.

| Behavior | Turugshan | Current portfolio |
| --- | --- | --- |
| Sticky slot height | One viewport | One viewport |
| Desktop row gap | 140px | 0px |
| Desktop stride at 714px height | 854px | 714px |
| Mobile row gap | 240px | 0px |
| Sticky top increments | 20px | 20px |
| Receding cards | Scale and upward translation, center origin, spring smoothing | Linear scale of 0.08 per panel, top origin, no translation |
| Project name | Pointer-following white pill on the actual hovered project | Fixed bottom name selected from scroll progress |
| Final project hover | `HABITAT EXPLORER / GO TO PROJECT` visible on the last card | No hover-name UI; the bottom label clears when All Works enters |

The reference's spring configuration is damping 60, stiffness 236, mass 1.
Its scroll-target threshold is half the viewport. Desktop transform targets
for an earlier card are scale/y pairs `(1, 0)`, `(0.85, -60)`, `(0.8, -70)`,
`(0.75, -90)`, `(0.7, -100)`, truncated by the number of subsequent projects.
Mobile has breakpoint-specific targets; extract and verify those separately.
These are published motion settings, not estimates derived from one screenshot.

The observed hover pill has a white background, black uppercase monospace
text, about 29px height, 16px horizontal padding, a fully rounded outline,
fixed positioning, and `pointer-events: none`. It follows the pointer rather
than occupying one fixed position above/below the cards. Portfolio text must
use the existing JetBrains Mono font rather than importing the reference font.

## Why the final name can disappear

`getWorkScene` uses All Works entering the viewport to hide the fixed bottom
name and WORKS heading. The actual project headings are screen-reader-only.
Consequently EcoSort can still occupy the viewport while its only visible name
has already cleared. The hover label needs its own hovered/focused project
state; it must not depend on the active scroll index or heading visibility.

## Implementation sequence

1. Record reference snapshots at card entry, half overlap, full overlap, and
   final exit on desktop and mobile. Measure the target reference boxes and
   breakpoint overrides, not only transformed image rectangles. Preserve the
   accepted portfolio card sizing while matching the scroll distances.
2. Add the measured desktop/mobile gaps to the full-viewport slots. Derive
   stride and target offsets from DOM measurements, including responsive gaps.
   Keep measurements valid after fonts load or About's tech stack expands.
3. Replace the approximate linear per-panel scale with the reference's
   target-based interpolation, upward translation, center transform origin,
   and spring settings. Adjust center-origin placement together with the
   translation so the stacked tops stay readable in the viewport. Account for
   four portfolio projects versus five reference projects.
4. Match the final hold and exit phase against the reference's trailing spacer
   and sticky containing block. Retain the confirmed behavior that the entire
   stack travels upward with EcoSort. Avoid applying both native release and
   an additional translation to the same motion.
5. Add a pointer-following project-name pill for all four project links:
   `GRIDISM / GO TO PROJECT`, `SONORITY MUSIC STUDIO / GO TO PROJECT`,
   `PERSIL / GO TO PROJECT`, and `ECOSORT / GO TO PROJECT`. Use the actual link
   under the pointer and ensure covered cards cannot replace the visible
   card's name. Refresh hit testing while scrolling under a stationary pointer.
6. Hide the desktop fixed bottom name when hover labels are enabled, avoiding
   duplicate labels. Show the final project's pill whenever EcoSort is hovered
   even if All Works is also visible. Clear hover state on pointer leave,
   route changes, unmount, or when scrolling removes the hovered card.
7. Provide keyboard-focus naming without moving focus or intercepting clicks.
   On touch devices retain a visible project-name fallback; a tap continues to
   open the project page without an extra confirmation tap. Keep the WORKS
   heading's separate All Works clearing behavior.

## Acceptance checks

- Compare reference and portfolio at equal viewport sizes and equal normalized
  scroll positions; inspect slow scroll, rapid scroll, and reverse scroll.
- Verify measured slot gaps, transform targets, settling, and the final shared
  exit rather than relying on an animation-duration guess.
- Hover all four links, including EcoSort, and check label text, positioning,
  appearance/disappearance, clipping near viewport edges, and pointer tracking.
- Scroll with a stationary pointer so a newly exposed card updates the name.
- Verify last-project hover while All Works is visible and click-through to
  each existing project route; the label must never intercept pointer events.
- Check keyboard navigation, touch fallback, reduced motion, and short landscape.
- Recheck About expansion, font/viewport changes, bottom dock clearance,
  All Works navigation, and footer matrix reveal.
- Run focused motion/visibility tests, relevant lint, and production build.
- Close the agent-browser sessions after verification.

## Current validation note

The final-exit patch passes 12 focused Works/layout tests, focused ESLint, and
the production build (existing bundle-size warning).
Full-project lint currently reports an existing export warning in
`src/components/PageTransition.jsx` (`react-refresh/only-export-components`),
outside this revision's scope.
