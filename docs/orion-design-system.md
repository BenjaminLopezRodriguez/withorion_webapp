# Orion design system

The single source of truth for Orion's visual language. Tokens live in
`src/styles/globals.css`; this document explains what they mean and when to use them.

Companion documents:

- `docs/visual-reference-study.md` — the live-site research the system is derived from.
- `docs/ui-ux-changelog.md` — what changed, and the validation record.

---

## 1. Design principles

Orion is a **soft operational workspace**: carefully placed working surfaces on a calm canvas, not a
dashboard assembled from bordered cards.

1. **Consequence before score.** Lead with what happens to the business, then the number (§68).
2. **One dominant action per screen.** One filled teal control, at most two secondary actions (§28).
3. **Typography carries hierarchy before boxes do.** Rank comes from size and weight, not outlines.
4. **Three surfaces, no more.** canvas → surface → inset. A fourth level means the page is wrong.
5. **Borders are the exception.** They clarify inputs, selection, permission boundaries, tables,
   warnings and destructive actions. They are not the grouping mechanism.
6. **Rationed teal.** Teal means action, selection, active continuity, confirmed relationship,
   protected state. It is never decoration.
7. **Evidence, never adjectives.** "Completed three supervised shifts", not "trusted" (§61).
8. **44px is the floor.** Every interactive target, on every breakpoint (§56).
9. **Serif is a spice.** One editorial serif moment on the landing hero and empty/first-run headlines.
   Never in operational interfaces, forms, tables or dense workflows.

---

## 2. Reference synthesis

Measured from live sites on 2–3 August 2026 (full detail in the reference study):

| Reference | What Orion took |
|---|---|
| Ramp | Display type at **weight 400** with `-0.01em`; one accent, used once per view; 44px nav targets |
| Uber | 44px inputs and task-first composition; plain-language, outcome-named labels |
| Blacksmith | Off-white canvas + near-black text; a deliberately tiny radius vocabulary; confident whitespace |
| PostHog | The three-tier warm neutral ramp; recognizability through palette discipline, not noise |
| Spotify | Panels-on-canvas shell; muted insets instead of nested cards; dividerless roster rows |
| Scale AI | Editorial restraint at large sizes; evidence-led, specific claims |
| Atlas Labs | Calm central composition (~80% empty hero); a restrained editorial serif used on only two elements per page; minimal three-item nav |

Explicitly rejected: acid yellow/orange/mint accents, monospace UI labels, mascots and novelty chrome,
logo walls, decorative gradients and gradient bento tiles (reviewed on Atlas Labs, rejected),
bento-grid landing pages, and a dark *default* — dark mode ships as an opt-in preference, not as
Orion's face.

---

## 3. Colour

All values were solved against WCAG 2.2 AA rather than chosen by eye. **Re-run the contrast check
before changing any of them.** The spec's originally suggested `--primary` (`#078f80`) measured
4.00:1 against white and was darkened to `#078577` (4.54:1) so white button labels pass.

### Surfaces

| Token | Value | Use |
|---|---|---|
| `--canvas` | `#f7f7f4` | Page background. Also the sidebar and top bar. |
| `--surface` | `#ffffff` | Working areas that own a task. |
| `--surface-muted` | `#f0f1ee` | Insets, secondary buttons, compact lists, filters. |
| `--surface-strong` | `#e7e9e5` | Neutral chips, inactive tracks, hover on muted. |

### Text

| Token | Value | Contrast |
|---|---|---|
| `--foreground` | `#111311` | 17.4:1 on canvas |
| `--foreground-muted` | `#646a65` | ≥4.53:1 on **every** surface incl. `surface-strong` |
| `--foreground-faint` | `#646a65` | Decorative intent — **aliased to muted, see below** |

There is deliberately no third text grey. `--foreground-faint` originally shipped as a genuinely
lighter tone for decorative glyphs and rules; within minutes of existing it was used for real text on
a new page and measured 3.43:1 in dark mode. Any value light enough to read as "faint" cannot clear
4.5:1, so the distinction was **removed rather than policed**: the token now resolves to
`--foreground-muted` in both themes. The name is kept to express intent. Do not lighten it.

### Accent and status

| Token | Value | Notes |
|---|---|---|
| `--primary` | `#078577` | 4.54:1 with white text |
| `--primary-hover` | `#067064` | |
| `--primary-soft` | `#dff4ef` | Active nav, soft chips |
| `--primary-strong` | `#067b6e` | **Teal text.** Use instead of `--primary` for any text or icon. |
| `--success` / `-soft` | `#187b57` / `#e2f3ea` | |
| `--warning` / `-soft` | `#a35c12` / `#fff0dd` | |
| `--danger` / `-soft` | `#bd3944` / `#fde8ea` | |
| `--info` / `-soft` | `#456f9d` / `#e8f0f8` | |

Each `-soft` background is paired with its own foreground at ≥4.5:1.

### Dark theme

Light remains Orion's identity; dark is an opt-in preference (`next-themes`, `class` strategy, with a
three-way Light / Dark / Match-system control in the dashboard header). The palette was **solved
independently against AA — it is not an inversion**, and the previous unreachable `.dark` block was
not restored.

| Token | Dark value | Note |
|---|---|---|
| `--canvas` → `--surface-strong` | `#131513` → `#1b1e1b` → `#242823` → `#30352f` | Surfaces get *lighter* as they come forward |
| `--foreground` | `#f2f4f1` | 11.3:1 worst case |
| `--foreground-muted` | `#999d99` | 4.56:1 worst case |
| `--primary` | `#54aba1` | **Takes a near-black label** (`--primary-foreground: #0b0f0b`, 7.1:1) |
| `--primary-strong` | `#51aaa0` | Teal *text*, 4.54:1 worst case |

Two things to know before editing the dark palette:

1. **The dark accent takes ink, not white.** White on `#54aba1` measures 4.02:1 and fails. Do not
   "fix" `--primary-foreground` back to white.
2. **Teal text needs its own token.** The fill colour alone does not clear 4.5:1 against the darkest
   surfaces, which is why `--primary-strong` exists separately in both themes.

Shadows barely register on a dark canvas, so dark surfaces separate by lightness; the shadow tokens
only deepen the edge.

---

## 4. Typography

Geist Sans for everything operational; **Source Serif 4** for the one editorial moment.

Atlas Labs pairs Libre Baskerville with Geist and uses the serif on exactly two elements across the
whole page. Orion copies that restraint but not the face — Source Serif 4 reads institutional rather
than fashionable, which suits a product an attorney or insurer may be evaluating. To remove the serif
entirely, drop `.text-editorial` from `hero.tsx` and `empty-state.tsx`; nothing else depends on it.

**Display and page titles run at weight 400–460 with negative tracking** — this is the single
strongest finding of the reference study and the main thing separating an editorial product from an
admin template. Weight 600 is retained only below 22px, where size alone cannot carry rank.

| Class | Size | Weight | Tracking | Use |
|---|---|---|---|---|
| `.text-display` | `clamp(42px, 5vw, 72px)` | 420 | `-0.022em` | Landing hero size (pair with `.text-editorial`) |
| `.text-editorial` | inherits | 400 | `-0.025em` | **Serif.** Landing hero + empty/first-run headlines only |
| `.text-title-xl` | `36px` | 440 | `-0.018em` | Page `h1` (via `SectionHeader as="h1"`) |
| `.text-title` | `28px` | 450 | `-0.015em` | The dominant statement on a workspace surface |
| `.text-title-sm` | `22px` | 460 | `-0.01em` | Sub-statements |
| `text-lg font-semibold` | `18px` | 600 | — | Section headings |
| `text-sm` / `text-base` | `14` / `16px` | 400–500 | — | Operational text |

Sentence case everywhere. Uppercase only for small field-group legends.

---

## 5. Radius

A small vocabulary applied consistently. Every reference studied concentrated on two or three values
plus a pill; none used a continuous ramp.

| Token | Value | Use |
|---|---|---|
| `rounded-chip` | `999px` | Status chips, segmented controls |
| `rounded-compact` | `10px` | Dense controls inside a row |
| `rounded-control` | `12px` | Buttons, inputs, nav items |
| `rounded-inset` | `14px` | Muted grouping areas |
| `rounded-surface` | `20px` | Standard working surface |
| `rounded-workspace` | `28px` | The one dominant surface on a page |

`rounded-sm/md/lg/xl` from shadcn derive from `--radius: 14px` and therefore land inside this scale.

**Do not put every text block in a rounded container.**

---

## 6. Spacing, controls, elevation, motion

- **Spacing**: `--space-1` … `--space-20` (4 → 80px). Use more space *between* concepts, less *within*
  a group.
- **Controls**: `--control-sm 36px` (only inside an already-44px row), `--control-md 44px` (default),
  `--control-lg 52px` (the page's one dominant action). Utilities: `h-control-md`, `size-control-md`.
- **Elevation**: `shadow-xs` for surfaces, `shadow-sm` for the workspace surface, `shadow-md` for
  overlays. Insets never carry a shadow — they recede, they do not float. No floating-card soup.
- **Motion**: `--motion-fast 140ms` (hover/press), `--motion-panel 200ms` (drawers). Utilities
  `transition-orion` / `transition-orion-panel`. Motion explains state; it never decorates.
  `prefers-reduced-motion` is honoured globally.

---

## 7. Layout widths

| Token | Value | Use |
|---|---|---|
| `max-w-reading` | `720px` | Prose |
| `max-w-form` | `860px` | Forms |
| `max-w-app` | `1320px` | Dashboard shell |
| — | full | Tables, matrices, timelines opt out locally |

> Named `--container-app`, not `--container-max`: the latter would generate `max-w-max` and silently
> shadow Tailwind's built-in max-content utility.

---

## 8. Surfaces and components

### `Surface` (`components/orion/surface.tsx`)

The three-layer model in one primitive.

```tsx
<Surface level="workspace" pad="lg">…</Surface>  // one per page at most
<Surface>…</Surface>                              // standard section surface
<Surface level="inset" />                         // or: bg-surface-muted rounded-inset
```

`Card` (shadcn) is now borderless and shares the same surface treatment; both are valid. Prefer
`Surface` in new Orion code because it names the hierarchy level explicitly.

### `ActionQueue`

A ranked ordered list, not a grid of equal-weight cards. A grid claims "these are equally
important"; the queue claims "do this one first", which is what Orion actually means. Rank is
carried by position *and* an explicit numeral so it survives screen readers.

### `StatusBadge`

Soft fill + matched foreground, no border. State is never colour-alone — the chip always contains
the status word, so it reads in greyscale (§58).

### `TrustProgress`

Names the stage first, then shows the path as supporting evidence. Never a bare row of teal
segments.

---

## 9. Correct and incorrect usage

```tsx
// ✅ Grouping by contrast and spacing.
<Surface>
  <h2 className="text-lg font-semibold">Coverage today</h2>
  <div className="bg-surface-muted rounded-inset p-4">…</div>
</Surface>

// ❌ Card inside card inside panel (§34).
<Card><Card><div className="border rounded-lg">…</div></Card></Card>
```

```tsx
// ✅ Teal text that passes AA.
<span className="text-primary-strong">Confirmed</span>

// ❌ --primary is a fill colour; as text it measures 4.00:1.
<span className="text-primary">Confirmed</span>
```

```tsx
// ✅ Selection earns a border — but Card is borderless, so add the width.
<Card className={selected && "border-2 border-primary"} />

// ❌ Sets a colour on a 0px border: invisible.
<Card className={selected && "border-primary"} />
```

```tsx
// ✅ Editorial page title.
<h1 className="text-title-xl">Operations</h1>

// ❌ Reads as an admin template.
<h1 className="text-3xl font-bold tracking-tight">Operations</h1>
```

```tsx
// ✅ Specific, checkable evidence (§61).
<p>Completed three supervised closing shifts · 96 supervised hours</p>

// ❌ An unsupported trust claim.
<p>Verified operator</p>
```

---

## 10. Responsive rules

Verified at `1440 / 1280 / 1024 / 768 / 390 / 360`.

- Zero horizontal overflow at every width. Wide content (tables, segmented controls) scrolls inside
  its own `overflow-x-auto` track — never the page.
- Mobile is composed, not merely stacked. Priority: business status → urgent action → today's
  coverage → operator contact → drill → recent changes.
- The bench row keeps the avatar beside the content at every width; only the action column drops.

---

## 11. Accessibility rules

- **WCAG 2.2 AA contrast**, verified programmatically across all routes × breakpoints **in both
  themes**, by resolving every computed colour through a canvas (handles `oklab()`/`oklch()`
  serialization correctly — a regex parser silently misreads these and produces false results).
- **44px interactive floor.** Where a control is intrinsically small (checkbox, switch, radio), the
  target is extended by a `before:size-11` pseudo-element or by an associated 44px `<label>` — both
  patterns are in use and both are acceptable.
- Visible focus on every tabbable element; one `<h1>` and one `<main>` per page; skip link first in
  tab order; state never signalled by colour alone; `prefers-reduced-motion` honoured.

Do not trade accessibility for minimalism.
