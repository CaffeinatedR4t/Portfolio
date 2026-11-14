# Queued update: section visibility, Works spacing, and Tailwind migration

Status: QUEUED by user on 2026-11-14. Diagnosis completed; implementation has
not started. No production styles or component code were changed during the
diagnostic experiment.

## Confirmed cause of the disappearing Works section

Reproduced on the user's local URL, http://localhost:5173/, with a 1536x714
CSS-pixel viewport at device pixel ratio 1.25.

- `Home.jsx` keeps `.home-backdrop` visible while scroll is below `2 * innerHeight`.
- The backdrop is fixed across the entire viewport, opaque black, with z-index 9.
- About uses z-index 20, so it remains visible above the backdrop.
- Works uses z-index 5, so the backdrop covers Works even when its heading and
  first image are already inside the viewport.
- At scroll 1388, the hide threshold was 1428. The Works heading was present at
  viewport y=468.4 with opacity 1, but was covered by the backdrop.
- Setting only the backdrop's display to none in the test browser made Works
  visible at the exact same scroll position, without moving or modifying it.

This explains the apparent sudden reappearance after a small additional scroll.
The reproduction is a layer-order defect, not missing project data, routing,
loading, or a need to increase the reveal opacity.

## Section-by-section implications

- Hero: fixed full-viewport section plus a separate fixed black backdrop;
  visibility is controlled by hard-coded viewport multiples rather than the
  real bounds of the hero's scene. The intentional 70% ASCII display scale stays.
- About: its higher z-index protects it from the backdrop, masking the defect.
  Its expandable tech stack also changes later sections' actual positions.
- Works: confirmed victim of the hero backdrop. It also uses full-viewport
  sticky wrappers plus 120-220px row gaps, making the distance between images
  unnecessarily large. Panel names are inside transformed cards and currently
  have no reserved clearance from the fixed bottom dock.
- Certifications: also z-index 5 and therefore vulnerable if the backdrop is
  active over its position; not reproduced as missing during this experiment.
  Its active-card expansion intentionally hides inactive card details and is
  separate from whole-section occlusion.
- Footer: z-index 10 is above the backdrop. Its viewport-triggered text reveals
  are independent animations and must be checked after the structural change.
- Matrix: intentionally behind content at z-index 1. Mobile currently hides the
  matrix but retains the 30vh reveal spacer, so a blank mobile tail is a separate
  issue to handle during the migration.

## User-requested implementation queue

1. Migrate component styling from standalone CSS to Tailwind utilities and remove
   normal component CSS files. Keep only the minimal Tailwind entry/theme/font
   declarations required to load Tailwind and the two self-hosted fonts.
2. Make the migration structural: isolate the hero/background effect from the
   normal content and give subsequent sections a predictable foreground layer.
   Remove the global viewport-covering backdrop that survives into later
   sections, or constrain it to the hero scene. Do not patch this with an
   ever-increasing series of section z-index values.
3. Preserve the hero font, its 70% centered size, ASCII entrance/reverse/name
   sequence, red grid and moving background, and existing scroll animation.
4. Reduce Works travel distance by sizing sticky slots around the actual media
   and using a smaller inter-panel gap; recompute scroll progress from the new
   measured stride. Preserve the stacking/scale effect and the transparent
   sticky WORKS title that sits behind the pictures.
5. Keep each project name centered at the bottom but above the fixed navbar,
   including its bottom offset, actual height, and an explicit clearance gap.
   Use the same layout tokens for the dock and labels so desktop/mobile agree.
   Account for transforms so shrinking a card cannot push its label under the
   dock. Keep only the names on cards, with no numbers, dates, tags, descriptions,
   red accents, or card buttons.
6. Preserve order: Gridism, Sonority Music Studio, Persil, EcoSort. Retain all
   archive records and the reusable hidden sections. Keep the All Works link and
   project routes; detailed project page designs remain pending from the user.

## Verification required

- Regression at the reproduced scroll position before and after the old 2vh
  threshold; sections must remain visible in both cases.
- Slow forward/reverse scrolling through every section boundary, then fast
  scrolling and route back-navigation.
- Desktop, mobile portrait/landscape, browser zoom, and dynamic font loading.
- Tech-stack expand/collapse must not invalidate measured sticky positions.
- Visible name placement above the dock throughout the overlap sequence.
- Reduced-motion behavior, footer reveal, and mobile matrix/spacer behavior.
- Existing data/timing tests, focused lint, and production build.

All diagnostic browser sessions were closed after inspection.
