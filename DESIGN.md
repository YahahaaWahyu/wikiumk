# Wiki UMK Design System and Architecture

## Phase 0 Brief

Wiki UMK serves students, lecturers, and campus administrators of Universitas Muria Kudus as the central archive for academic announcements, organizational activities, and university guides. Visitors arrive wanting immediate access to relevant notices without hunting through nested menus or unclickable marketing screens. The site supports Indonesian throughout, handles light and dark system appearances seamlessly, and preserves every existing database, authentication, API, and markdown publishing capability.

## Phase 1 Concept Selection

Three distinct concept territories were evaluated before selecting the direction.

1. **Territory A (Process Metaphor, Campus Dispatch Window).** Borrowing from WeTransfer's signature full-bleed artwork canvas and immediate floating action card, the homepage opens onto a sunlit or twilight campus pavilion illustration while a single floating Liquid Glass dispatch card sits in the calm left space. Visitors search, filter by category, or jump straight into trending campus notices in under three seconds, then scroll into a structured editorial showcase and directory. Anchor is Wiki UMK as the university's instant announcement window rather than a static archive. Scores are originality 4, fit 5, feasibility 5, portability 2.
2. **Territory B (Material of the Institution, Academic Ledger Sheet).** An editorial index patterned after university course catalogs and registration sheets, relying purely on monochrome rules, tabular columns, and monospace dates. Anchor is academic bureaucracy and timetabling. Scores are originality 3, fit 4, feasibility 5, portability 3.
3. **Territory C (Place and Culture, Pavilion Shadow Dial).** A scroll-scrubbed daylight cycle shifting typography and ink across the Muria Kudus campus day from morning lectures to evening study. Anchor is daily campus rhythm. Scores are originality 4, fit 4, feasibility 3, portability 2.

Concept A wins because it resolves the core usability defect of the old hero (unclickable decorative marquee cards) while directly embodying WeTransfer's high-utility floating-card-over-art structure and Apple HIG's clear hierarchy, direct manipulation, and floating translucent chrome. A detail from Concept C enriches it cleanly by pairing the daylight pavilion artwork with light mode and the twilight reading pavilion artwork with dark mode, with a discreet canvas switcher in the hero corner.

## Concept Card

```
Idea         A full-bleed campus pavilion canvas with one floating Liquid Glass dispatch card that opens Wiki UMK's archive immediately
Metaphor     WeTransfer's gallery wallpaper plus floating transfer panel adapted to Apple HIG layered glass chrome
Signature    Full-bleed 100svh campus artwork paired with a translucent floating search-and-dispatch panel and continuous route transitions
Emotion      Calm morning clarity and instant orientation within three seconds
Motion verb  Float and settle like heavy stationery resting onto glass
Screenshot   First screen at 1440px showing the floating toolbar, calm left typography, elevated dispatch card, and illuminated campus pavilion on the right
```

## Phase 2 Art Direction System

### Palette and Contrast

Every surface, border, and ink value comes from a single slate-tinted neutral ramp anchored by UMK Cobalt, eliminating harsh saturated headers and glowing category pills.

| Role | Light Value | Dark Value | Usage |
|---|---|---|---|
| Ground (`--paper`) | `#f7f7f5` | `#0c0e13` | Main page backdrop and edge-bleed canvas |
| Surface (`--surface`) | `#ffffff` | `#141821` | Content cards, split-view reading panes, modals |
| Chrome (`--chrome`) | `#efefe9` | `#1b202b` | Inset controls, secondary fills, code frames |
| Fill (`--fill`) | `#e5e6e0` | `#242a38` | Hover and active list item backgrounds |
| Ink (`--ink`) | `#111318` | `#f2f4f8` | Primary headlines, body copy, primary icons |
| Muted (`--muted`) | `#565b66` | `#9ca4b4` | Secondary descriptions, metadata, timestamps |
| Line (`--line`) | `rgba(17, 19, 24, 0.10)` | `rgba(242, 244, 248, 0.11)` | Subtle hairline dividers and card outlines |
| Brand (`--brand`) | `#0f49bd` | `#255be3` | Primary buttons, focus accents, active links |
| Brand Ink (`--brand-ink`) | `#0f49bd` | `#6ea0ff` | Text links and subtle inline accent indicators |
| Accent Warm (`--warm`) | `#b87d00` | `#ebb134` | Organization category dot and warm highlights |
| Curtain (`--curtain`) | `#0f172a` | `#28344a` | Continuous page transition wipe |

### Typography

Self-hosted via `next/font/local` inside `src/fonts/` with zero external font network requests at build or runtime.

| Role | Family | Weights | Tracking and Leading |
|---|---|---|---|
| Display | Zodiak | 400 regular, 400 italic | `-0.025em` tracking, `0.98` to `1.06` leading on hero and editorial titles |
| Interface and Body | Switzer | 400, 500, 600 | `0em` tracking on UI and `16px` to `17px` reading copy at `1.55` to `1.65` leading |
| Data and Code | Azeret Mono | 400, 500 | `tabular-nums` for dates, read counts, pagination, and character counters |

### Grid, Radius, and Apple HIG Layout Rules

Desktop layouts follow a 12-column fluid rhythm capped at `1440px` (`--gutter` scaling smoothly from `16px` on `390px` phones to `48px` on desktop) while mobile views adapt into single-column stacks with at least `44px` hit areas on primary controls and `24px` minimum targets elsewhere. All spacing stays strictly on the `4px` grid. Radius follows concentric nesting where inner radius equals outer radius minus padding (`24px` panels hold `14px` cards and `10px` controls, `16px` cards hold `8px` controls). Floating chrome (top toolbar and hero dispatch panel) uses Liquid Glass translucency (`backdrop-filter blur(24px) saturate(180%)`), while content-layer cards and reading surfaces remain crisp opaque planes in accordance with Apple HIG Materials guidance.

### Motion Language

One shared ease vocabulary (`expo.out` for reveals and GSAP ticker smoothness, `cubic-bezier(0.22, 1, 0.36, 1)` for CSS UI transitions). Onboarding may take over as a full-screen layer but has to finish within 2 seconds and stop blocking interaction once it is done. Primary targets respond with deliberate physical elevation, underline draws, or side-origin fills; utility footer links change opacity or color cleanly. Under `prefers-reduced-motion`, smooth scroll, curtain wipes, split masks, and ambient canvas motion turn off while every text block stays fully visible.

### Genericness Check

Generic templates stack centered cards over gradient blobs or force users through dead marketing heroes. Replacing the old marquee with a WeTransfer-inspired full-bleed bespoke architectural canvas and an immediate live-search Dispatch Card, backed by an Apple HIG split-view directory on `/beranda`, ensures both instant recognition and genuine daily utility for UMK students.

## Route Composition Plan

1. **`/` (Home Dispatch and Editorial Showcase).** Floating translucent toolbar above a `100svh` canvas featuring the left-anchored Liquid Glass Dispatch Card (live search input, instant matching dropdown or quick category pills, featured notice switcher) and the architectural campus pavilion on the right. Scrolling reveals a Bento highlight grid of flagship categories and top notices, followed by an interactive index of latest dispatches and a composed editorial footer.
2. **`/beranda` (Apple HIG Split-View Archive).** Leading `272px` sticky sidebar holding inline search, category navigation rows with tabular counts, year/sort controls, and popular top five list; fluid main pane offering Segmented View Toggle (Editorial Grid vs Compact Transfers-Style Index List), featured lead card, paginated grid, and crisp empty states. Mobile collapses filters into a horizontally scrollable category strip plus an Apple-style Filter Sheet modal.
3. **`/artikel/[slug]` (Editorial Story Reader).** Floating back/category breadcrumb, high-contrast Zodiak title, structured author/date/read telemetry bar, `68ch` MDX reading column with upgraded code/mermaid/math styling, automatic desktop sticky outline rail, and next-article handoff card.
4. **`/tentang` (About Wiki UMK).** Manifesto statement, real-time archive telemetry strip, asymmetric Bento overview of Akademik, Organisasi, Lainnya scopes, and markdown publishing workflow.
5. **`/login` and `/register` (Split Auth Stage).** Calm atmospheric campus artwork panel beside a `440px` Apple HIG form sheet with `44px` inputs, show/hide password toggle, inline validation feedback, and single-tap mode switch.
6. **`/admin`, `/admin/artikel/baru`, `/admin/artikel/[slug]/ubah` (Workspace Shell).** Responsive Transfers-style article management list (fluid table on desktop, stacked cards on mobile with zero horizontal overflow), quick stat strip, split editor with preserved Markdown toolbar and live MDX preview, and translucent Apple HIG confirmation sheets for saving and destructive deletion.
7. **`/docs` and `404`.** Integrated Wiki UMK header framing Swagger UI on `/docs`, and a calm typographic `404` stage with search and return actions.
