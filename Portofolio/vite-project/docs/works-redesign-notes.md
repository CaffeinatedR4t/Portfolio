# Works redesign: agreed direction and inspected references

Recorded 2026-11-14. The homepage redesign is implemented with sticky project
panels, progressive scaling, a sticky centered heading, and All Works.
The previous directory component is retained as `ProjectDirectory.jsx`, with
its styling migrated to Tailwind in `src/styles/componentUtilities.js`; the full archive is in
`src/data/projects.js`.

## Homepage selection

Show these four projects, in this order:

1. Gridism (rename the existing Gridism.co Portfolio display title).
2. Sonority Music Studio.
3. Persil (the existing Persil AI record, renamed for display).
4. EcoSort (the existing EcoSort System record, renamed for display).

Keep all other project records and assets available for reuse. Do not delete
them when limiting the homepage selection. Individual projects will eventually
open their own portfolio pages; the user will supply those page designs later.

The centered WORKS heading is sticky with a transparent background and sits
behind the project panels so pictures can overlap the text as they stack.
The hovered project name follows the pointer in a white pill, including EcoSort
when All Works is visible. Mobile names appear on the cards. Panels show no descriptions,
tags, dates, numbering, card buttons, or red accents. Desktop media uses 16:9
proportions at up to 1352px wide, capped to fit the inset stack in the viewport; mobile uses the portrait proportions measured
from the live reference. Retain the portfolio's
Akira Expanded section heading, JetBrains Mono project text, and existing brand
colors. These styles are not taken from the reference site's typography.

## Current viewport containment

Sticky slots use 0/20/40/60px top steps and one viewport of height, plus the
measured 140px desktop / 240px mobile gaps. Cards use center-origin scale and
upward translation with the reference's spring settings. A 517px trailing
grid child holds the final card before the entire stack exits upward together.
EcoSort is centered with object-contain and padding; other previews retain
cover cropping. Desktop names appear in a pointer-following white pill using
JetBrains Mono; mobile names remain on each card. See the implemented
[reference plan](2026-11-18-works-reference-plan.md) for targets and verification.

## Scroll reference

Reference: https://www.turugshan.com/ (the section with `id="work"`).
Inspected live in agent-browser on desktop and at 375px mobile width.

- The heading wrapper uses `position: sticky; top: 0`.
- The project presentation uses large image/video panels, not table rows.
- Project wrappers are sticky with successive top offsets of 0, 20, 40, 60,
  and 80px in the inspected reference.
- Incoming panels rise over previous panels as the visitor scrolls.
- Previous panels scale down and translate upward progressively. This is
  scroll-driven: inspecting different scroll positions showed the first panel
  change from about 0.95 scale to 0.83 and then about 0.73 as later panels rose.
- Project panels link to separate project pages.
- The reference's sticky behavior is also present on mobile.

Adapt that movement to the four selected portfolio projects. The user's
requested centered sticky heading takes precedence over the reference's
large left-aligned heading. Exact project page designs are still pending.

## All Works button (implemented)

An All Works link sits beneath the four-panel stack and uses React Router
to navigate to `/work`. It uses JetBrains Mono and a square-corner button style.
The `/work` route remains the existing Coming soon placeholder pending its
design. Actual browser navigation to `/work` was checked. Each project links to
its own `/work/:projectSlug` Coming soon route until the user provides the page
design. Reduced-motion users see the projects in normal document flow; short
mobile landscape screens also use natural scrolling to keep captions reachable.

## Sonority Music Studio

Live URL supplied by the user: https://sonoritymusic.net/
(redirects to https://www.sonoritymusic.net/).

Local source root supplied by the user:
`C:\Users\Jeremy yosep pohar\Downloads\Folders\sonority-music-studio`.
Inspected the canonical frontend/backend folders, not the PENTEST duplicates.

### Frontend

`sonority-music-studio-fe`: Next.js 16, React 19, TypeScript, Tailwind CSS,
Framer Motion, and Lenis. Public pages include Home, About, Programs, Blog,
Contact, and Enroll. The homepage includes programs, testimonials, and recent
blog posts. Next.js route handlers cover contact/subscription and CMS proxies;
the contact route integrates Resend.

### CMS

The CMS is part of the Next.js frontend under `/cms`, rather than a third
standalone application. Source includes login/recovery, dashboard, blog
editing/publishing, testimonial editing, media library, and account settings.
It uses Supabase authentication and server-side authenticated proxy routes.
The media library is derived from blog posts with featured images.

### Backend

`sonority-music-studio-be`: Go with Chi, pgx/PostgreSQL, and Supabase Storage.
Verified public blog reads, authenticated blog CRUD, and image uploads in the
Go router. CMS requests pass through Next.js server routes, which validate
the session and attach the backend admin credential server-side.

The Next.js source contains testimonial proxy routes, but the inspected Go
entry point mounts blog routes only. Do not claim the local testimonial flow
is verified end to end. No CMS login, data mutation, deployment, or security
testing was performed during this inspection.

Sonority's portfolio date and exact contribution/role wording have not been
provided and are omitted. The initial showcase image is a real 1600x1000
browser capture of the live site, stored in
`public/images/sonority-music-studio.png`; the user can revise the media later.
