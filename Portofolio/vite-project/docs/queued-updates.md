# Queued updates

## Binary ASCII footer hands — IMPLEMENTED (2026-11-21)

Replaced the falling matrix rain with two animated hand silhouettes formed
only from 0/1 glyphs. Latest user revisions take precedence over the original
30vh direction: the reveal is now 40vh, with hands extending in from both
viewport edges, vertically centered, and deliberately cropped. Each hand is
56% of the viewport width; there is no height-fitting scale cap that could
shrink the wrists inward on short, wide displays.

The artwork uses self-hosted IBM Plex Mono Regular 400 (OFL license retained),
black, #F22613, and #EC243C. Body text stays JetBrains Mono, section headings
stay Akira Expanded, and the hero ASCII font/animation are untouched.

The renderer uploads the hand-mask sheet and binary glyph atlas once, then
uses high-performance WebGL2 for reaching, breathing, pose blending, subtle
row glitches, and a cursor lens. NVIDIA MX350 rendering was verified. Drawing
pauses when the reveal is offscreen or the tab is hidden. Reduced motion uses
a still pose. A canvas fallback renders the same binary composition when
WebGL is unavailable; source pixels are read once, not every animation frame.

The reveal observation controls visibility above the hero layer and below
the footer, so the decoration cannot cover the hero. Existing mobile hiding
is retained with no empty mobile reveal spacer. WebGL context loss/recovery,
offscreen pausing, cursor response, fallback pixels, responsive 40vh sizing,
and the font load were checked in agent-browser. All 36 project tests passed;
focused hand tests and lint were rechecked after the full-bleed sizing fix.

The hand-mask asset's source is recorded beside it in
`public/images/binary-hands/SOURCE.txt`.

## Works reference motion and hover names — IMPLEMENTED (2026-11-18)

User approved implementation after analysis and planning.
Match Turugshan's per-card scroll distances, target-based scale/translation,
and pointer-following hover project names, including EcoSort. Confirmed gaps:
140px desktop / 240px mobile on the reference versus 0px locally. The current
fixed project name hides when All Works enters and is not a hover label.

Full analysis, measured differences, implementation sequence, and acceptance
checks: [Works reference plan](2026-11-18-works-reference-plan.md).

The shared stack exit, measured slot gaps, reference target/spring motion, and
hover names for all four projects are implemented. Labels use JetBrains Mono;
headings retain Akira Expanded. Mobile names remain visible on the cards.

## Hero → About overlapping animation — IMPLEMENTED (2026-11-14)

### Behavior
1. Hero shrinks on a solid black backdrop (backdrop does not scale).
2. **About (`z-20`) slides up over the hero (`z-10`)** — About overlaps/covers the hero.
3. Hero card finishes sliding up underneath as About takes the viewport.
4. Backdrop fades after About has overlapped so the matrix/footer are not blocked.

### Layers
- Backdrop `z-9` → Hero `z-10` → About / Works / Certs / Footer `z-20`
