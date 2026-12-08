# 11 — Theme versatility: close the gaps the reference themes expose

**Effort:** L, in eight independent steps · **Risk:** medium (steps 4–6 touch
many components)

> **Status (2026-12-06):** steps 1–6 and 8 done (steps 4 and 5 at theme level only,
> by decision). Step 7 waits on the approach from another project. The focus-gap halo from step 1
> moved to step 5, which can fix it properly. One decision is open: Linen's
> `--border-normal` is about 1.7:1 against the page, under WCAG 1.4.11's 3:1
> for a border that identifies a control. `check:contrast` reports it and
> doesn't fail on it.

## Problem

The goal is a system versatile enough to wear any common industry style
through its theme surface alone. To measure that, `.storybook/themes/` holds 13
reference themes (shadcn/ui, Linear, Material 3, IBM Carbon, Fluent 2, Apple,
Stripe, Primer, Bootstrap, Duolingo, Claude, GOV.UK, Gumroad) plus a fictional
control theme, Bramble. All of them are switchable from the Storybook toolbar.

Ten of the 13 hit at least one thing the theme contract cannot express. The
gaps are recorded in each theme's header comment and grouped in
`.storybook/themes/README.md`. In short, a theme today controls colour, the
radius scale, the shadow scale and two font families. It does not control:

- border width;
- the focus indicator's shape (only its colour);
- per-component radius, border or shadow;
- a surface distinct from the page (`--bg-normal` is both);
- a second accent colour;
- a reading font separate from the interface font.

The tooling also cannot confirm that a theme works: every check reads
`src/theme/linen/` directly. The review themes were contrast-checked by
running copies of the script.

## Scope

**In:** the steps below, and updating the reference themes after each one.

**Out:** a theme generator. Authoring stays manual until the token set is
settled. Granularity comes first; a generator gets built only if it is still
needed after that.

## Steps

Each step ends by updating the themes it names and removing the gap from
their headers and from the README's gap table.

### 1. Quick fixes

- The focus ring's 2px gap is painted `bg-normal`
  (`ring-offset-bg-normal`, in `src/theming/tailwind.css` and component call
  sites). On any other surface, such as a `bg-subtle` popover or a tinted card,
  focused controls show a page-coloured halo. The gap should be transparent.
  **Moved to step 5:** a box-shadow ring cannot have a transparent gap. The
  ring is a larger shadow drawn beneath the gap's shadow, so a transparent gap
  shows the ring colour, not the surface. The `outline` switch in step 5 fixes
  it, since `outline-offset` leaves a real gap.
- Toast's outer wrapper doesn't follow the theme's radius. Under large
  corners or offset shadows (Gumroad, Material, Duolingo), a square rectangle
  shows behind the rounded toast.
- The Kitchen Sink renders `variant="soft"` on Button, which has no `soft`
  variant. The loose variant type accepts it silently.
- The axes doc listed shadows as unthemeable after the `--box-shadow-*` scale
  and `check:shadow` landed. Fixed: `docs/maintainers/component-authoring.md`
  covers the scale.

### 2. Theme-aware checks

- `check:contrast`, `check:radius`, `check:shadow` and `check:recipes` take a
  theme to check instead of hard-coding Linen, and CI runs them over Linen and
  every file in `.storybook/themes/`.
- `check:contrast` adds non-text contrast (WCAG 1.4.11, 3:1): borders against
  the surfaces they sit on, and the focus ring against the page.
- A completeness check: a theme must declare every token Linen declares, in
  both modes. Today a missing token silently falls back to Linen in Storybook,
  and is undefined in a real consumer that doesn't load Linen.

Done first, so every later token is verified across all 14 themes.

**As built:** `scripts/themes.ts` finds every theme and reduces each one to
mode-free, light and dark declarations. `check:contrast`, `check:radius` and
`check:shadow` loop over all of them. The new `check:themes` (in CI) checks
completeness. `check:recipes` still reads Linen alone. That is enough, because
`check:themes` guarantees every theme declares the same tokens. Focus ring at
3:1 is enforced. It caught Primer's dark ring (2.95:1) and GOV.UK's yellow on
white (1.3:1); GOV.UK uses near-black in light mode until step 5. Border
contrast is reported only, per the open decision above.

### 3. Recipes for the components without one

Calendar, Popover, HoverCard and Tooltip use semantic utilities
(`bg-bg-subtle`, `border-fg-subtle`) directly in their `.tsx`, so they can't
be re-wired per component. Give each a `*.recipe.css`, and check Toast for the
same. Composites (pickers, groups, text) inherit from the components they're
built on and don't need one.

**As built:** recipes for Popover (`.popover`), HoverCard (`.hover-card`),
Tooltip (`.tooltip`) and Calendar (`.calendar`, `.calendar-preset`,
`.calendar-day`). Calendar's selected and active states moved from class names
to the `data-range` and `data-active` attributes the recipe selects on, and its
tests assert those attributes now. Toast needed nothing: it renders a Message,
so Message's tokens already reach it.

Extended later the same day to every component that still painted theme
colours directly: TimePicker, DatePicker, TagInput, CheckboxGroup and
RadioButtonGroup (button appearances), Markdown, BarChart, LineChart,
Separator and the Code workspace. The shared picker fields in `src/internal/`
got recipes too (`picker-field`, `segmented-field`), and `check:recipes`
now reads `src/internal/`. That makes 41 recipes. The new `check:classes`
fails on named colour classes the theme doesn't register: Markdown had two,
`text-fg-default` and `text-fg-emphasis`, which Tailwind had been dropping
silently. Left on theme colours directly: Text, whose `tone` prop is a
direct mapping by design, plus DateTimePicker and DateTimeRangePicker's
panel and labels, and FormField's error text.

### 4. Shape tokens

Build the design already sketched in `docs/maintainers/component-authoring.md` ("Limits
of the structure scales"):

- border width: a theme-level default, overridable per component;
- per-component radius, read as `rounded-(--button-radius)`;
- what a variant draws: per-variant `--button-border-width` and
  `--button-shadow` in the recipe, for Button, Toggle and Badge.

Themes: Gumroad, Duolingo, Material.

**As built (theme level only, by decision 2026-12-06):** two mode-free steps,
`--border-width-default` and `--border-width-thick` (1px and 2px in Linen).
Tailwind's `--default-border-width` reads the first, so every bare `border`,
`border-b`, `border-x` follows it with no class change. `border-thick` reads
the second; the four 2px sites (Steps, FileDropzone, ImageGallery thumbnails)
use it. Switch's transparent 2px border was spacing, not a line, so it became
`p-0.5` (geometry measured identical). The new `check:border` (in CI) fails on
numeric or arbitrary widths. Gumroad and Duolingo now use 2px/3px, GOV.UK
2px/3px. Per-component widths, per-component radius and per-variant structure
are deferred: the decision was to keep the contract theme-wide for now. Two
steps, not a scale, because only two widths exist in source; extra steps would
be values nothing reads.

### 5. Focus tokens

- Semantic tokens for `--focus-ring-width`, `--focus-ring-offset` and
  `--focus-ring-inner`. The inner colour is a second tone, transparent by
  default.
- Drawn with `outline` rather than Tailwind's box-shadow ring. An outline
  follows the corners. A negative offset puts it inside, which could replace
  the separate `ring-inset` cases. It also doesn't collide with the shadow
  tokens.
- One shared focus utility replaces the ~34 `focus-visible:ring-*` call sites.
- A `-focused` state in the component-token grammar, for styles that repaint
  the element itself on focus (GOV.UK's yellow fill).

A two-tone ring also satisfies WCAG 2.2's focus appearance on any background.

Themes: GOV.UK, Carbon, Fluent, Material.

**As built (theme level):** `--focus-ring-width` and `--focus-ring-offset`
(mode-free, 2px/2px in Linen) and `--focus-ring-inner` (per mode,
transparent in Linen). Three utilities in `src/theming/tailwind.css`:
`focus-ring` (outside), `focus-ring-flush` (fields) and `focus-ring-inset`
(cells in clipped scrollers). They replace every `ring-2 ring-offset-2` call
site, and the global `:focus-visible` rule uses `focus-ring` too. A
component's own ring token still sets the outer colour via
`ring-(color:--x-ring)`. The gap is now transparent, which fixes the
page-coloured halo from step 1. Two-tone themes: Fluent, Carbon and GOV.UK
(yellow with a black band, so GOV.UK's light ring is yellow again).
`check:contrast` passes a two-tone ring if either tone reaches 3:1.

Two things this surfaced, both fixed:

- `transition-colors` animates `outline-color`, so the ring faded in from the
  text colour. Every element now rests on `outline-color: var(--focus-ring)`.
- A `none` shadow step (Carbon, Material, GOV.UK) invalidates the whole
  composed `box-shadow`, dropping the inner tone. Those themes now write
  `0 0 #0000`, and `check:shadow` fails on `none`.

Deferred with the per-component work: the `-focused` component state for
styles that repaint the element itself (GOV.UK's yellow fill).

### 6. Surface distinct from page

Add a `--bg-surface` family for cards and overlays, separate from the page's
`--bg-normal`, and consider a backdrop-blur token. This has the largest blast
radius (Card, Modal, Sheet, Popover, HoverCard, Tooltip, Select), which is why
it comes after the checks.

Themes: Linear, Apple, Material.

**As built:** `--bg-surface` (per mode, equal to `--bg-normal` in Linen) for
containers only, by decision: Card, Modal, Sheet, Popover, HoverCard,
Tooltip, the Select and SearchInput dropdowns, DataTable, the four picker
panels and Code Workspace. Controls and the page keep `--bg-normal`, so a
field inside a lighter card reads as recessed. `--surface-blur` (mode-free,
0px in Linen) is read by the eleven floating layers only. Cards never blur,
because a backdrop filter makes its element the containing block for
fixed-position children; floating layers are portalled, and a Select opened
inside a blurred Modal was measured in the right place. `check:contrast`
checks text and the focus ring on `--bg-surface` too, compositing a
translucent surface over the page. `check:recipes` now reads the reference
theme through `scripts/themes.ts`. It used to read only the first `:root`
block, and so rejected mode-free tokens read directly.

### 7. Second accent colour

Separate links, selection and focus from the primary action, using the
approach from the user's other project.

Themes: Primer, GOV.UK.

### 8. Reading font

Add a reading-text font token separate from `--font-sans`.

Theme: Claude.

**As built:** `--font-reading` (mode-free, in the palette next to the other
fonts; `var(--font-sans)` in Linen) and a `font-reading` utility. Markdown
renders in it. Claude now has a sans interface and serif reading text. Only
Markdown reads the token: a Body paragraph elsewhere stays in the interface
face. Widen that only if a theme needs it.

## Acceptance

- Every check in step 2 passes for Linen and all review themes, in CI.
- Each gap in `.storybook/themes/README.md` is either closed, with its themes
  updated, or recorded as deliberately out of scope with a reason.
