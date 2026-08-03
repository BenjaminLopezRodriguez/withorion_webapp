# Visual reference study

Research conducted for the Orion minimal-rounded design system.

**All sites were inspected live in a real browser (Playwright, Chrome 150, 1440×900 viewport)**, not from
memory, screenshots, or third-party galleries. For each site the page was rendered, screenshotted, and
its computed styles sampled directly from the DOM (`getComputedStyle` over the first 3000 elements) to
recover real type scales, radii, control heights and surface colours rather than estimating them by eye.

**Dates inspected: 2 August 2026; Atlas Labs re-inspected at its correct domain on 3 August 2026.**

A note on method: an initial pass used text-only page fetches. Those proved actively misleading — the
text extraction of blacksmith.sh described "a light theme with dark text on white backgrounds" when the
live page is a full-bleed acid-yellow hero, and it returned nothing at all for ramp.com. Every
observation below comes from the rendered page.

---

## 1. Ramp

- **URL inspected:** `https://ramp.com`
- **Sections reviewed:** top nav, hero, email-capture CTA, product-preview surface, running metrics ticker.

### Observed visual patterns

| Property | Measured value |
|---|---|
| Typeface | Lausanne (custom grotesque) |
| H1 | `64px` / line-height `64px` / **weight 400** / letter-spacing `-0.01px` |
| H2 | `28px` / line-height `32px` / weight 400 |
| Body | `16px` / line-height `24px` |
| Canvas | pure white |
| Text | near-black (`lab(2.8 …)`, effectively `#050505`) |
| Nav control height | `44px` |
| Radius histogram | `12px` ×26 (dominant), `6px` ×13, `4px` ×9, pill ×3 |
| Accent | acid yellow `#d4f000`-family, used **once** above the fold |

### Observed interaction patterns

- The entire hero is: eyebrow label → headline → one sentence → **one input paired with one button**.
  Nothing else competes.
- The accent colour appears exactly once in the first viewport, on the single primary action.
- A live metrics ticker pinned to the bottom edge carries proof ("expenses reviewed: 24,293") without
  occupying hero real estate.
- Nav items are text-only with no container until hover, but still occupy full `44px` hit targets.

### Appropriate for Orion

- **Display type at weight 400 with slight negative tracking.** This is the single strongest finding of
  the study and it is what separates an editorial product from an admin template.
- One accent colour, used once per view, reserved for the primary action.
- Evidence rendered as a quiet ticker/footnote rather than as hero-weight content.
- 44px nav targets even when the control has no visible container.

### Inappropriate for Orion

- The neon yellow accent (explicitly excluded, and wrong for a continuity product).
- Business-card/product photography.
- Lausanne — a licensed brand typeface.

### Implementation implications

- Orion's page headlines move from `font-semibold`/`font-bold` to **weight 400–450 with `-0.01em`
  tracking** at `28px`+ sizes.
- Teal is rationed: one filled teal control per screen.

---

## 2. Uber

- **URL inspected:** `https://www.uber.com`
- **Sections reviewed:** global nav, hero with pickup/dropoff task form, section CTAs.

### Observed visual patterns

| Property | Measured value |
|---|---|
| Typeface | UberMove / UberMoveText |
| H1 | `52px` / line-height `64px` / **weight 700** |
| Input height | **`44px`**, padding `10px 14px 10px 48px` (leading icon inset) |
| Nav chips | `36–38px`, pill radius `999px`, weight 500, `14px` |
| Radius histogram | `8px` ×58 (dominant), pill ×31, `4px` ×20, `12px` ×11 |
| Palette | pure black on white, essentially no chroma |

### Observed interaction patterns

- The hero *is* the task. Two inputs and one button ("See prices") sit directly under the headline;
  the secondary path ("Log in to see your recent activity") is plain text at much lower weight.
- Labels are conversational and outcome-named, never abstract ("Go anywhere with Uber", not "Mobility").
- Uber is the one reference that uses a **bold** headline — appropriate because it addresses a consumer
  mid-task rather than an executive evaluating a vendor.

### Appropriate for Orion

- `44px` as the literal control height for inputs and primary buttons (Fitts's Law, ruleset §1/§56).
- Task-first composition: the dominant action sits inside the primary surface, not in a toolbar.
- Plain-language, outcome-named labels.

### Inappropriate for Orion

- The black-and-white identity as a whole.
- Bold display headlines at every level — Orion is closer to Ramp/Scale in register.

### Implementation implications

- `--control-md: 44px` becomes the default button/input height across Orion, not `36px`.

---

## 3. Blacksmith

- **URL inspected:** `https://www.blacksmith.sh`
- **Sections reviewed:** hero, value proposition, CTA pair, customer logo wall.

### Observed visual patterns

| Property | Measured value |
|---|---|
| Typeface | IBM Plex Sans (headings/body), IBM Plex Mono (all button labels) |
| Display | `64px` / line-height `72px` / weight 500 / **letter-spacing `-4px`** (≈ `-0.06em`) |
| Canvas | `#f5f5f5` — a true off-white canvas, not white |
| Text | `#202020` — near-black, deliberately not `#000` |
| Buttons | pill (`100px` radius), **`80–82px` tall**, label `14px` |
| Radius histogram | pill ×32, `2px` ×30 — a deliberate two-value system |
| Accent | `#f0fb29` acid yellow, used as a full-bleed hero field |

### Observed interaction patterns

- The hero is a single enormous pixel wordmark occupying ~25% of page height, with the entire left half
  of the content row left **intentionally empty**.
- Exactly two CTAs, both oversized pills, positioned after the value claim.
- Total distinct interactive choices above the fold: six (four nav + two CTA).

### Appropriate for Orion

- **Off-white canvas + near-black text** (`#f5f5f5` / `#202020`) rather than white-on-white.
- A deliberately *small* radius vocabulary — two or three values, applied consistently, beats a
  continuous scale.
- Confidence to leave large regions empty; whitespace as composition, not as leftover.
- Oversized primary controls.

### Inappropriate for Orion

- The triangle/pixel wordmark (explicitly excluded).
- Acid yellow and monospace UI labels — both read as developer-tooling, wrong for a continuity product
  aimed at coffee-shop owners.
- `-0.06em` tracking is too aggressive for operational text.

### Implementation implications

- Orion's canvas becomes `#f7f7f4` with `#111311` text — same relationship, warmer hue.
- Radius vocabulary is capped at six named steps and most surfaces use only two of them.

---

## 4. PostHog

- **URL inspected:** `https://posthog.com`
- **Sections reviewed:** nav, hero, tabbed product demo.

### Observed visual patterns

| Property | Measured value |
|---|---|
| Typeface | RoundHog (custom rounded grotesque) |
| Canvas | **`rgb(238, 239, 233)`** — warm, slightly green off-white |
| Surface | **`rgb(253, 253, 248)`** — warm near-white |
| Secondary surface | `rgb(229, 231, 224)` |
| Accent | `#f54e00` orange; secondary `#53ffcb` mint |
| Radius | `4px` ×40, `6px` ×24 — small and consistent |
| Tab buttons | `40px`, radius `6px 6px 0 0` (top-only, physically "tabbed") |

### Observed interaction patterns

- Identity is carried by the **typeface and the canvas tint**, not by decoration. Strip the illustrations
  and the page is still unmistakably PostHog.
- Content is transparent to the point of bluntness (16+ features listed literally, self-deprecating
  social-proof copy) — the honesty itself is the differentiator.

### Appropriate for Orion

- The **three-tier warm neutral ramp** (`#eeefe9` canvas → `#fdfdf8` surface → `#e5e7e0` inset) is almost
  exactly the model Orion needs, and it validates the warm-canvas direction empirically.
- Recognizability can come from a disciplined palette plus one consistent geometric motif — it does not
  require visual noise.

### Inappropriate for Orion

- Retro-computer styling, novelty windows, hedgehog mascots, ironic urgency.
- Orange/mint accents.

### Implementation implications

- Confirms canvas ≠ surface. Orion's `--background` moves off near-white (`oklch(0.985 …)`, currently
  indistinguishable from `--card`) to a genuinely warmer, darker canvas.

---

## 5. Spotify

- **URLs inspected:** `https://open.spotify.com` (primary), `https://www.spotify.com`
- **Sections reviewed:** application shell, left library rail, main content panel, roster/list rows,
  section headers.

### Observed visual patterns

| Property | Measured value |
|---|---|
| Canvas | `rgb(0, 0, 0)` — pure black, visible **only as the gap between panels** |
| Panels | `rgb(18, 18, 18)`, radius `8px` |
| Sidebar panel | `348px` wide × `754px` tall |
| Main panel | `1068px` wide × `754px` tall |
| Panel separation | ~`8px` gutter of exposed canvas — **no borders anywhere** |
| Radius histogram | `6px` ×147 (rows), pill ×135+55 (controls), `50%` ×37 (avatars) |
| Secondary text | `rgb(179, 179, 179)` |

### Observed interaction patterns

- The shell is **two independent rounded surfaces floating on a canvas**, each scrolling separately, with
  navigation permanently stable in the left panel.
- Inside the sidebar, promotional/secondary content sits in **muted insets** — a nested surface one step
  down in contrast, with no border. This is the single most reusable pattern for Orion.
- Section headers are a consistent pair: bold title on the left, quiet "Show all" affordance right-aligned.
- Repeated rows carry **zero dividers**. Grouping comes from spacing and a hover background only.
- Row anatomy is fixed: artwork → primary text → secondary text, identical across every section.

### Appropriate for Orion

- Panels-on-canvas shell instead of a bordered sidebar abutting a bordered content area.
- Muted insets for secondary content instead of a second bordered card.
- Dividerless repeated rows with hover-only backgrounds — directly applicable to the partner roster.
- Stable left navigation, stable section-header grammar.

### Inappropriate for Orion

- The dark theme (explicitly excluded).
- Album-grid/entertainment visual language, media-player chrome.

### Implementation implications

- Orion's dashboard shell is rebuilt as sidebar-surface + content-surface separated by exposed canvas.
- `OrionSurface` / `OrionInset` primitives encode the two-step contrast relationship.
- The partner bench loses its per-row card borders and becomes a dividerless roster.

---

## 6. Scale AI

- **URL inspected:** `https://scale.com`
- **Sections reviewed:** nav, hero, domain sections (Data / Applications / Research), customer proof.

### Observed visual patterns

| Property | Measured value |
|---|---|
| Typeface | Aeonik |
| H1 | **`116px`** / line-height `116px` / **weight 400** / letter-spacing `-1.16px` (= `-0.01em`) |
| H2 | `64px` / weight 400 / `-0.64px` (= `-0.01em`) |
| Canvas | white; large full-bleed black and photographic sections |
| Radius histogram | `8px` ×65, `16px` ×61, `4px` ×51, `6px` ×25 |
| Nav | `14px`, weight 400, `40px` tall, no containers |

### Observed interaction patterns

- Credibility is asserted through **specificity**: "90% of the world's leading generative AI model
  builders", "25% have advanced degrees". Numbers always arrive attached to a claim.
- Technical depth is deferred behind "Learn more" rather than flattened onto the landing page —
  progressive disclosure at the marketing layer.
- Section transitions are uniform, generous, and rhythmically identical.

### Appropriate for Orion

- **Enormous display type at weight 400 with `-0.01em` tracking** — independently confirms Ramp.
- Two-value surface radius system (`8px` / `16px`) scaled up for larger surfaces.
- Evidence-led communication: every trust claim carries a checkable number.
- Executive-readable structure: consistent section rhythm, depth behind links.

### Inappropriate for Orion

- Defense/intelligence imagery, customer logo walls, dark institutional motifs.
- `116px` display type — Orion's landing page is calmer and its app never goes above `36px`.

### Implementation implications

- Confirms `--text-display: clamp(42px, 5vw, 72px)` at weight 400 with `-0.02em`.
- Orion's trust-through-evidence rule (§61) gets visual reinforcement: evidence lines render as
  tabular/specific text, never as adjectives.

---

## 7. Atlas Labs

- **URL inspected:** `https://atlaslabs.id` (redirects to `https://www.atlaslabs.id/`)
- **Date inspected:** 3 August 2026
- **Sections reviewed:** hero, prompt surface, nav, "An agentic coding workspace" section, feature tiles.

> **Correction.** An earlier pass inspected `atlaslabs.co`, which is a **parked GoDaddy placeholder**
> and yielded nothing. The product owner supplied the correct domain — `.id`, not `.co` — and this
> section replaces the previous "reference unavailable" entry. The parked-domain screenshot is kept at
> `.playwright-mcp/ref-atlas.jpeg`; the real site is `.playwright-mcp/ref-atlaslabs-id.jpeg`.

### Observed visual patterns

| Property | Measured value |
|---|---|
| Body / UI typeface | **Geist** (465 elements) + Geist Mono (65) |
| Display typeface | **Libre Baskerville** — used on exactly **2 elements on the whole page** |
| Hero headline | `36px` / line-height `40px` / **weight 400** / letter-spacing `-0.9px` (≈ `-0.025em`) |
| Canvas | `oklch(1 0 0)` — pure white |
| Text | `oklch(0.145 0 0)` — near-black |
| Prompt surface | radius **`22px`**, `512 × 102px`, white on white, `1px` hairline `oklch(0.922)`, near-invisible shadow |
| Buttons | pill radius; primary fill `oklch(0.205 0 0)` near-black, `42px` tall |
| Radius histogram | pill ×10, `10px` ×6, `8px` ×5, `22px` ×1 |
| Hero section | `h-svh` (900px) with content occupying only y=176→350 — **~80% deliberately empty** |
| Nav | three items total: wordmark, "Sign in", one filled CTA |

### Observed interaction patterns

- The hero is a **question** — "What are we building today?" — not a claim. Invitational rather than
  declarative, and it doubles as the label for the single interaction beneath it.
- One dominant interaction: a soft rounded prompt surface with its controls tucked inside its lower
  edge, so the composition reads as one object rather than a form plus a toolbar.
- Lower sections lead with a left-aligned title and a three-line explanation, then a generous gap
  before content.

### Appropriate for Orion

- **A restrained editorial serif for one or two moments only**, paired with Geist for everything else.
  This is the clearest transferable signature, and Orion already uses Geist as its UI face.
- **Display serif at weight 400 with ~`-0.025em`** — consistent with the Ramp/Scale finding.
- **Calm central composition with ~80% empty hero space** — directly applicable to first-run and
  empty states.
- Minimal three-item navigation with exactly one filled CTA.

### Inappropriate for Orion

- **The gradient bento tiles** in the lower sections. The runbook excludes both decorative gradients
  and bento-grid landing pages, so these were reviewed and rejected rather than adopted.
- Pure white canvas — Orion keeps its warm canvas (PostHog/Blacksmith).
- Libre Baskerville itself, the wordmark, the name, and the exact prompt-box composition.

### Implementation implications

- Orion adds `.text-editorial` (**Source Serif 4**, weight 400, `-0.025em`), scoped to the landing hero
  and empty/first-run headlines. A different serif is used deliberately: Atlas's face is part of its
  identity, and Source Serif 4 reads institutional rather than fashionable, which suits a product an
  attorney or insurer may be evaluating.
- `EmptyState` was recomposed as a calm centred column with `py-16`, a serif headline and one action.
- The landing hero gained vertical breathing room (`pt-28 → pt-40` at `sm`).

---

## Synthesis

### Shared patterns across the references

1. **Canvas ≠ surface.** Four of six live references put working surfaces on a distinctly different
   canvas (Blacksmith `#f5f5f5`, PostHog `#eeefe9`, Spotify black-behind-`#121212`, Scale white-behind-
   sections). None of them use Orion's current arrangement, where an almost-white canvas sits behind
   almost-white cards and the separation is carried entirely by a `1px` border.
2. **Borders are the exception, not the grouping mechanism.** Spotify uses none at all in its shell.
   Grouping comes from background contrast, spacing and typography.
3. **Small radius vocabularies.** Every reference concentrates on two or three values plus a pill.
   Nobody uses a continuous ramp.
4. **44px is the real control floor** (Ramp nav, Uber inputs), and primary CTAs frequently go well above it.
5. **Display type at weight 400 with `-0.01em` to `-0.025em` tracking** (Ramp 64px, Scale 116px, Atlas
   Labs 36px). Only Uber goes bold, and only because it is addressing a consumer mid-task.
6. **One accent, used once per view.**
7. **Serif is a spice, not a system.** Atlas Labs uses its serif on exactly two elements per page and
   sets everything else in Geist.

### Conflicts among the references

| Conflict | Resolution for Orion |
|---|---|
| Uber's bold `700` display vs Ramp/Scale's `400` | **Weight 400–450 for display and page titles**; weight 600 retained for small operational labels where size alone cannot carry hierarchy. Orion's reader is an owner under pressure, closer to Scale's evaluator than Uber's rider. |
| Blacksmith's `-0.06em` vs Scale's `-0.01em` tracking | `-0.02em` on display, `-0.01em` at `22px`+, `0` below. Tight tracking hurts legibility in operational text. |
| Spotify's dividerless rows vs table-based comparison (ruleset §35) | Dividerless for **identity** rosters (people). Retain rules/borders for **comparison** surfaces (permission matrix, coverage table) where alignment is the point. |
| Blacksmith's 80px pills vs a dense operational UI | `52px` for the one page-level primary action, `44px` standard, `36px` only for controls inside dense rows that already sit in a `44px` row. |
| PostHog's identity-through-personality vs Orion's need for calm | Take the *mechanism* (recognizability via disciplined palette + one motif), reject the *expression* (noise, novelty, irony). |
| Atlas Labs' serif hero vs Orion's operational density | Serif is confined to the landing hero and empty/first-run headlines. Operational screens, forms and tables stay entirely in Geist. |
| Atlas Labs' pure-white canvas vs Blacksmith/PostHog's warm off-white | Orion keeps the warm canvas: two references support it and it suits a calmer, less clinical product. |

### Principles selected for Orion

1. **Three-layer surface model** — warm canvas `#f7f7f4`, white primary surface, muted inset
   `#f0f1ee`. Contrast and spacing group content; borders only clarify inputs, selection, permission
   boundaries, tables and destructive actions.
2. **Panels on canvas** — the dashboard shell is separate rounded surfaces with exposed canvas between
   them (Spotify), replacing the current bordered-sidebar-abutting-bordered-content arrangement.
3. **Editorial type, operational body** — weight 400–450 and negative tracking above `22px`; plain,
   near-black, sentence-case text below it.
4. **Rationed teal** — one filled teal control per screen; teal otherwise reserved for active nav,
   selection, confirmed relationships and protected state.
5. **Two-step radius discipline** — `20px`/`28px` for major surfaces, `12px`/`14px` for controls,
   `10px` for compact items, pill for status chips. Not every text block gets a container.
6. **44px floor, 52px for the page's dominant action.**
7. **Evidence is specific** — checkable facts and numbers, never adjectives (§61).
8. **Insets, not nested cards** — secondary content steps *down* in contrast instead of gaining another
   border (Spotify sidebar).
9. **One serif moment** — an editorial serif for the landing hero and empty/first-run headlines only
   (Atlas Labs), never for operational interfaces.

### Principles rejected

- Acid yellow, orange or mint accents; monospace UI labels; mascots, novelty chrome and retro styling;
  logo walls and defense imagery; decorative gradients and gradient bento tiles (reviewed on Atlas Labs
  and rejected); bento-grid landing pages; brand typefaces belonging to the references; Blacksmith's
  triangle; Spotify's media-player chrome.
- **A dark *default*.** The runbook excludes a dark dashboard theme as Orion's identity, and the light
  warm canvas remains the product's face. Dark mode ships as an opt-in preference with an independently
  solved palette — see `docs/orion-design-system.md` §3.

### How the system supports Orion's category

Orion asks an owner to confront an uncomfortable question — *what happens to my business if I disappear?*
— and then act on it, often under stress. The synthesis serves that directly:

- The **warm canvas and rounded surfaces** keep a fundamentally anxious subject calm and approachable
  for a non-technical owner, which a dark or high-contrast enterprise theme would not.
- **Scale's editorial restraint and evidence-led claims** keep the same screens credible to the
  attorney, accountant or insurer evaluating whether the continuity controls are real.
- **Ramp's single-action hierarchy and Uber's 44px task-first controls** mean the next step is obvious
  and physically easy to hit when the owner is reading this on a phone during a shift.
- **Spotify's roster grammar** lets internal employees and external partners be compared in one
  scannable list, which is what §66 requires.
- **Rationed teal** means the one thing highlighted on a screen is the one thing that matters — the
  exposed shift, the critical risk, the primary action.

The result should read as a calm operational workspace: recognizably Orion, credible to a professional,
and legible to an owner who is tired.
