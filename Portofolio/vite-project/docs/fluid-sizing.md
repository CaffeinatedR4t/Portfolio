# Fluid sizing

`src/styles/fluidTokens.css` is loaded globally through `src/index.css`,
including inside the homepage CRT iframe. The reference is **1536 CSS
pixels**, not physical screen pixels. A 1920-wide Windows display at 150%
scaling typically has approximately 1280 CSS pixels at 100% browser zoom.

Use semantic tokens in Tailwind arbitrary values:

- Page headers: `text-[length:var(--text-page-title)]`.
- Homepage section titles: `--text-section-title`.
- Homepage roles: `--text-role`.
- About introduction: `--text-profile-intro`.
- Project title: `--text-project-title`, constrained by the existing word-fit calculation.
- Project description and metadata: `--text-project-body` and `--text-label`.
- Form labels and inputs: `--text-field-label` and `--text-input`.
- Buttons: `--btn-font`, `--btn-pad-x`, `--btn-pad-y`, and `--control-height`.
- Headers: `--header-gutter` and `--header-pad-y`.
- Content: `--page-gutter`, `--page-top`, and the `--content-*` widths.
- Certificates: `--certificate-size`, `--certificate-info`, and `--section-tail`.

The existing `--text-*`, `--space-*`, navigation tokens, and fluid root font
size remain available. Tailwind rem-based spacing inherits that root size.
Controls keep a minimum 44px height; text tokens have readable lower bounds.

Do not scale ASCII character geometry, canvas/WebGL coordinates, CRT
displacement maps, sticky stack offsets, scroll distances, or animation
timings through typography tokens. Those systems already measure the
viewport or use dedicated animation coordinates. Borders and focus rings
also retain deliberate pixel widths.

When changing a token, verify the homepage, About, Works, Contact, and a
long project title at mobile width, 1280 CSS pixels, and a larger desktop
width. Confirm that form controls remain at least 44px high and that
titles fit their containers without horizontal page overflow.
