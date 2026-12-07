# Design Tokens

Design tokens, component patterns, and styling architecture for the design system.

## Overview

The design system is built on:

- **`src/theme/linen/`** (`palette.css`: the five colour ramps; `theme.css`: shape, focus, shadows): the theme
- **`src/theming/mapping.css`**: every semantic colour token, per mode, as a step on the ramps. Shared by every theme; `linen/index.css` imports it before the theme
- **CSS Variables**: Runtime theming with light/dark modes
- **Tailwind CSS**: Utilities declared by the same file, via `@theme`
- **CVA**: Type-safe component variants

```mermaid
---
config:
  layout: elk
---
flowchart TB
    Tokens["<b>Tokens</b> (src/theme/linen/, theming/mapping.css, theming/tailwind.css)<br/>Ramps, then semantic tokens per mode mapped from them, and the @theme block"]
    Recipes["<b>Recipes</b> (components/*/*.recipe.css, imported by theming/tailwind.css)<br/>Component tokens: which meaning each part uses, per variant and state"]
    CSS["<b>themes/linen.css</b><br/>Tokens and recipes, published as-is for consumers"]
    Utilities["<b>Utilities</b><br/>Compiled by the consuming app's Tailwind build from @theme"]
    Components["<b>Components</b> (src/components/*)<br/>Geometry in CVA; every colour reads a component token"]

    Tokens -->|referenced by| Recipes
    Tokens -->|published as| CSS
    Recipes -->|imported into| CSS
    Tokens -->|compiled into| Utilities
    Utilities -->|used in| Components
    Recipes -->|resolve the colours of| Components

    classDef engine fill:#dbeafe,stroke:#1d4ed8,color:#1e3a8a
    class Tokens,Recipes,CSS,Utilities,Components engine
```

---

## Token Architecture

### The Three Contexts

Tokens are organized by what CSS property they affect:

| Context  | Prefix    | Usage                    |
|----------|-----------|--------------------------|
| `bg`     | `bg-`     | Background colors        |
| `fg`     | `fg-`     | Foreground/text colors   |
| `border` | `border-` | Border colors            |

### Hierarchy Tokens (Neutral)

The neutral half of the semantic layer — visual weight rather than meaning:

| Token      | Usage                              |
|------------|------------------------------------|
| `strong`   | High emphasis, primary actions     |
| `normal`   | Default, body content              |
| `subtle`   | Low emphasis, secondary content    |

Example classes:
- `bg-bg-normal` - Default background
- `text-fg-subtle` - Muted text
- `border-border-strong` - Emphasized border

**Page and surface.** `bg-normal` is the page, and what controls (inputs,
outline buttons, toggles) fill with. `bg-surface` is what containers sit on:
cards, dialogs, sheets, popovers, tooltips, dropdowns, tables, picker panels.
A theme can set them apart, with panels lighter than the page or translucent
over it; Linen sets them equal. `bg-surface` has no state variants and no
`fg-on` partner: like `bg-normal`, it carries plain `fg-*` text.
`--surface-blur` (mode-free) is the backdrop blur behind floating layers only.

### Feedback Tokens

The other half of the semantic layer — colours that carry meaning:

| Token     | Color   | Usage                        |
|-----------|---------|------------------------------|
| `brand`   | Blue    | Primary actions, brand color |
| `success` | Green   | Positive states, completed   |
| `warning` | Amber   | Caution, attention needed    |
| `danger`  | Red     | Destructive, errors          |

Each feedback token has three intensities:
- `{token}-subtle` - Soft background (e.g., `bg-brand-subtle`)
- `{token}` - Default (e.g., `bg-brand`)
- `{token}-strong` - High emphasis (e.g., `bg-brand-strong`)

### Component Tokens (Layer 2)

Hierarchy and feedback tokens say what a colour *means*. They do not say which
meaning a given component part uses — that mapping used to live in each
component's `compoundVariants`, compiled into class names and unreachable from
outside. It now lives beside each component as `src/components/<Component>/<component>.recipe.css` — imported into the theme by `src/theming/tailwind.css` — as **component tokens**.

```css
/* src/components/Button/button.recipe.css, in @layer components */
.btn { --button-bg: transparent; --button-fg: var(--fg-normal); }

.btn[data-variant="solid"][data-intent="danger"] {
  --button-bg: var(--bg-danger);
  --button-fg: var(--fg-on-danger);
}
```

```tsx
// Button.tsx names no colour at all
"btn bg-(--button-bg) text-(--button-fg) hover:bg-(--button-bg-hovered)"
```

Naming grammar — the same `context` and `state` vocabulary as the semantic layer, plus a
`part` axis for multi-element components:

```
--{component}[-{part}]-{context}[-{state}]

--button-bg              --modal-overlay-bg        --card-border-hovered
--text-input-placeholder-fg   --switch-thumb-bg         --select-option-fg
```

**Intent and variant never appear in a token name.** They select the cell via
`data-*` attributes. `--badge-bg-danger` would restore the combinatorial
explosion this layer removes, and would leave a consumer unable to add an intent,
because the variable for it would not exist. `bun run check:recipes` fails the
build on it.

Which layer to edit depends on the change:

| Change | Layer | Blast radius |
|--------|-------|--------------|
| Brand is now purple | The brand ramp | every "brand" surface |
| Neutral buttons should be grey, not brand | Component | Button only |
| Buttons in checkout are green | Component, scoped selector | one subtree |

The semantic layer is edited to **re-skin**; the component layer to **re-wire**.
Collapsing them would make every re-skin risk changing semantics.

Consumers override the component layer from their own stylesheet — see
[Restyling a component](../README.md#restyling-a-component). Component-token
overrides belong in **`@layer overrides`**, a layer the theme declares after
`components` and `utilities`, so a plain class outranks the recipes with no
`!important` and no selector mimicry. (Unlayered CSS also still wins.) Semantic
re-skins are the one exception: the theme's `:root` blocks are unlayered, so a
re-skin must stay unlayered too — a semantic override inside any `@layer`
silently loses.

### Interactive States

Every token has state variants:

| State      | Suffix      | Usage                |
|------------|-------------|----------------------|
| Default    | (none)      | Resting state        |
| Hovered    | `-hovered`  | Mouse over           |
| Pressed    | `-pressed`  | Active/clicking      |
| Disabled   | `-disabled` | Non-interactive      |

Example: `bg-brand`, `bg-brand-hovered`, `bg-brand-pressed`, `bg-brand-disabled`

### Foreground "On" Tokens

For text on colored backgrounds:

```tsx
// Text that appears ON a brand background
<div className="bg-bg-brand text-fg-on-brand">
  White text on blue
</div>

// Text that appears ON a subtle brand background
<div className="bg-bg-brand-subtle text-fg-on-brand-subtle">
  Dark blue text on light blue
</div>
```

---

## Color Palette

A theme's colours are five ramps, named by role, each eleven steps from 50
(lightest) to 950 (darkest): `--color-neutral-*`, `--color-brand-*`,
`--color-success-*`, `--color-warning-*`, `--color-danger-*`.
`src/theming/mapping.css` points every semantic token at a step — `--bg-brand`
is brand 600 in light mode and 500 in dark, its hover the next step darker —
so a theme that sets the ramps gets the whole colour system, and one that
wants a token elsewhere re-declares just that token. Components never name a
ramp; they read semantic and component tokens.

Linen's ramps, and the hues behind them:

| Ramp    | Linen's hue | Usage          |
|---------|-------------|----------------|
| neutral | Sand, a warm grey | Every surface, border and text |
| brand   | Blue        | Brand color    |
| success | Green       | Success states |
| warning | Amber       | Warning states |
| danger  | Red         | Danger states  |

The mapping's contrast holds for any ramp that keeps Linen's lightness at each
step and changes only hue and chroma; every review theme is built that way.

Each scale has values from 50 (lightest) to 950 (darkest), and all five run on one
shared OKLCH spine so a given stop carries the same visual weight in every hue. How
that spine is constructed, and how to regenerate it without breaking contrast, is on
the palette page in Storybook (`Themes/Linen/Colors`), next to the swatches
it describes.

---

## Z-Index Scale

Stacking is a named token scale (the `--z-index-*` entries in `src/theming/tailwind.css`), not ad-hoc `z-[n]`. Use the token; never a raw value. Tailwind v4 accepts bare values like `z-10` whatever the theme says, so this one is convention rather than a compile error.

| Token              | Value | Layer                          |
|--------------------|-------|--------------------------------|
| `z-content-sticky` | 10    | Sticky headers within content  |
| `z-app-bar`        | 30    | The global app header / nav    |
| `z-sheet`          | 50    | Slide-in sheets                |
| `z-popover`        | 60    | Popovers, hover-cards, selects |
| `z-modal`          | 70    | Modal dialogs                  |
| `z-toast`          | 9999  | Toasts (always on top)         |

The order encodes the rule: a popover opened from a modal sits above it; toasts sit above everything.

---

## Radius Scale

Five steps, defined by the theme as `--border-radius-*` (mode-free, in `src/theme/<name>/theme.css`) and handed to Tailwind in `src/theming/tailwind.css`, so every `rounded-*` class reads the theme. `md` is the middle and the default.

| Class        | Token                 | Linen    | Used for                                        |
|--------------|-----------------------|----------|-------------------------------------------------|
| `rounded-xs` | `--border-radius-xs`  | 0.125rem | Checkbox, dropdown items                        |
| `rounded-sm` | `--border-radius-sm`  | 0.25rem  | Chips, inline code, small cells                 |
| `rounded-md` | `--border-radius-md`  | 0.375rem | **Default** — buttons, inputs, badges, selects  |
| `rounded-lg` | `--border-radius-lg`  | 0.5rem   | Popovers, tooltips, messages, small cards       |
| `rounded-xl` | `--border-radius-xl`  | 0.75rem  | Modals, pickers, cards                          |

A container's step is at least its contents' — a button inside a card must not have rounder corners than the card. `rounded-none` and `rounded-full` are geometry and not themed. Bare `rounded` (a fixed 0.25rem no theme can reach) and anything off the scale fail `bun run check:radius`; Tailwind's own larger steps are reset, so `rounded-2xl` generates nothing.

---

## Shadow Scale

Four elevation steps, defined by the theme as `--box-shadow-*` (mode-free, in `src/theme/<name>/theme.css`) and handed to Tailwind in `src/theming/tailwind.css`, so every `shadow-*` class reads the theme. Each step is a kind of element, not a point on an even ramp.

| Class       | Token              | Used for                                                                 |
|-------------|--------------------|--------------------------------------------------------------------------|
| `shadow-xs` | `--box-shadow-xs`  | Controls on the page — inputs, textareas, toggles, steppers, switch track |
| `shadow-sm` | `--box-shadow-sm`  | Raised surfaces — cards, solid buttons and badges, checkboxes, radios     |
| `shadow-md` | `--box-shadow-md`  | A surface lifted above its neighbours. No component uses it yet          |
| `shadow-lg` | `--box-shadow-lg`  | Layers floating over the page — popovers, menus, tooltips, toasts, sheets |

Linen's values are Tailwind's own. A theme that wants heavier shadows in dark mode redefines the steps under `:root[data-theme="dark"]`. `shadow-none` is not themed. Bare `shadow` (Tailwind's alias for the `sm` value, which no theme can reach) and anything off the scale fail `bun run check:shadow`; Tailwind's own other steps are reset, so `shadow-xl` generates nothing.

---

## Token discipline

The token vocabulary above is the *whole* vocabulary. Two failure modes recur, and both render as nothing or as off-system color — treat them as bugs, not style choices.

**No phantom tokens.** Only the families listed here exist. These look plausible but are NOT defined, and silently produce no style:

| Wrote (invalid)        | Meant                                       |
|------------------------|---------------------------------------------|
| `*-emphasis`           | `*-strong` (e.g. `bg-bg-strong`)            |
| `fg-muted`             | `fg-subtle`                                 |
| `fg-info`, `fg-accent` | `fg-brand` (there is no info/accent intent) |
| `fg-on-emphasis`       | `fg-on-strong`                              |

**No raw palette.** Never use Tailwind scale colors (`bg-white`, `border-gray-300`, `text-red-600`, `text-blue-500`). They bypass theming and break dark mode. Reach for the semantic token: `bg-bg-normal`, `border-border-normal`, `text-fg-danger`, `text-fg-brand`.

**Every fill has an `fg-on-*` pair.** Text placed on a colored fill uses the matching `fg-on-*` token for legible contrast — `bg-bg-brand` → `text-fg-on-brand`, `bg-bg-strong` → `text-fg-on-strong`, `bg-bg-success-subtle` → `text-fg-on-success-subtle`. Reaching for a plain `fg-*` on a colored fill is the most-missed half of the palette.

**Focus indicators use the focus utilities.** Keyboard focus is `focus-visible:focus-ring` (outside the element), `focus-visible:focus-ring-flush` (on the edge, for fields) or `focus-visible:focus-ring-inset` (inside, for cells in a clipped scroller), defined in `src/theming/tailwind.css`. They draw an outline from four theme tokens: `--focus-ring` and `--focus-ring-inner` (the colours, per mode), `--focus-ring-width` and `--focus-ring-offset` (mode-free). A component with its own ring token adds `focus-visible:ring-(color:--button-ring)`, which the utilities read as the outer colour. Never `ring-2` with `ring-border-brand` or `ring-border-strong`. The global `:focus-visible` rule applies `focus-ring` by default, so most elements need nothing at all.

**`font-sans` is not Inter.** The config defines no `fontFamily` key; Inter / JetBrains Mono apply only through the `body { font-family: var(--font-sans) }` cascade. The `font-sans` / `font-mono` utilities resolve to Tailwind's *default* stacks — avoid them and inherit the body font instead.

---

## Component API

### Core Props: `variant` + `intent`

Components use two orthogonal props:

```tsx
// variant: visual treatment (how it looks)
// intent: semantic meaning (what it means)

<Button variant="solid" intent="danger">Delete</Button>
<Button variant="outline" intent="success">Approve</Button>
<Badge variant="soft" intent="warning">Pending</Badge>
```

### Variant (Visual Treatment)

Values are component-specific:

| Component                    | Variants                   |
|------------------------------|----------------------------|
| Button, Toggle, ToggleGroup  | `solid`, `outline`, `ghost` |
| Badge                        | `solid`, `soft`, `outline` |

A link-styled action is not a variant: `<Button inline>` drops the box and takes
`intent` for its text colour.

### Intent (Semantic Meaning)

Consistent across all components:

| Intent    | Usage                              | Color   |
|-----------|------------------------------------|---------|
| `neutral` | Default, no special meaning        | Grey    |
| `brand`   | The primary action, or ours        | Brand   |
| `danger`  | Destructive actions, errors        | Red     |
| `success` | Positive states, confirmations     | Green   |
| `warning` | Caution, needs attention           | Amber   |

Each intent is defined once, as a set of colour slots in
`src/theming/intents.css`; every component's variants paint with those slots.
Adding an intent is one `[data-intent="…"]` block there (or in your own
stylesheet), and every component picks it up. There is no `info`: an
informational message is `neutral`.

### Brand scope: `brand`

A theme with several brand colours names them; `brand` picks one for the
`brand` intent, rendered as `data-brand`. It is a scope, not an intent or a
token axis: it re-points every `bg/fg/border-brand*` token on the element and
everything inside it, and `--focus-ring` stays global.

```tsx
<Button intent="brand" brand="mint">Add to cart</Button>
<article data-brand="lilac">…</article>
```

Overlays copy the scope across their portal. The theme-side CSS and its rules
are on the Theming page in Storybook, under *More than one brand*.

### Size Scale

```tsx
size: 'xs' | 'sm' | 'default' | 'lg' | 'xl' | 'icon'
```

| Size      | Button Height | Usage                      |
|-----------|---------------|----------------------------|
| `xs`      | 28px (h-7)    | Inline actions, tight UIs  |
| `sm`      | 32px (h-8)    | Compact UIs, table actions |
| `default` | 36px (h-9)    | Standard buttons           |
| `lg`      | 40px (h-10)   | Emphasized actions         |
| `xl`      | 48px (h-12)   | Hero CTAs                  |
| `icon`    | 36px × 36px   | Icon-only buttons          |

### State Props

```tsx
<Button disabled>Can't click</Button>
<Button loading>Saving...</Button>
```

### Polymorphism: `asChild`

Render component styles on a different element:

```tsx
<Button asChild>
  <Link to="/dashboard">Dashboard</Link>
</Button>
```

---

## Usage Examples

### Buttons

```tsx
// Primary action (default)
<Button>Save Changes</Button>

// Secondary action
<Button variant="outline">Cancel</Button>

// Destructive action
<Button intent="danger">Delete Account</Button>

// Ghost button for icons
<Button variant="ghost" size="icon">
  <Icon />
</Button>
```

### Badges

```tsx
// Status indicators
<Badge intent="success">Completed</Badge>
<Badge intent="warning">Pending</Badge>
<Badge intent="danger">Overdue</Badge>

// Soft variant for subtle labels
<Badge variant="soft">Category</Badge>
<Badge variant="soft" intent="success">Paid</Badge>
```

### Direct Token Usage

```tsx
// Using tokens directly in custom components
<div className="bg-bg-subtle border border-border-normal rounded-lg p-4">
  <h3 className="text-fg-strong font-semibold">Title</h3>
  <p className="text-fg-normal">Body text</p>
  <span className="text-fg-subtle text-sm">Caption</span>
</div>
```

---

## File Structure

```
src/
├── theme/
│   └── linen/             # The theme: palette.css (ramps) + theme.css (shape) + index.css manifest
├── theming/
│   ├── mapping.css        # Every semantic colour token as a step on the ramps, both modes
│   ├── tailwind.css       # Imports every component's *.recipe.css; @theme block, base layer, dark variant
│   └── vocabulary.ts      # The token naming vocabulary, as types and data
├── styles/
│   └── base.css           # Tailwind imports + base styles
├── components/
│   ├── Button/
│   ├── Badge/
│   ├── TextInput/
│   └── ...
└── lib/
    └── utils.ts           # cn() helper
```

### Import Order

```css
/* In your CSS entry point: */
@import "tailwindcss";
@import "@sixthshift/design-system/themes/linen.css";
```

---

## Dark Mode

Dark mode is enabled via a data attribute:

```html
<html data-theme="dark">
```

All tokens automatically switch values. No additional classes needed.

---

## Typography

### Font Families

| Token         | Value          | Usage              |
|---------------|----------------|--------------------|
| `--font-sans` | System/Inter   | UI text, body copy |
| `--font-mono` | JetBrains Mono | Code, numbers      |

### Type Scale

Standard Tailwind type scale (`text-xs` through `text-5xl`).

---

## Spacing & Layout

Uses standard Tailwind spacing based on 4px (0.25rem) increments.

### Content Widths

| Token     | Width  | Tailwind     | Use Case                    |
|-----------|--------|--------------|----------------------------|
| Narrow    | 640px  | `max-w-xl`   | Forms, settings            |
| Default   | 768px  | `max-w-3xl`  | Lists, reading content     |
| Wide      | 1024px | `max-w-5xl`  | Data tables, grids         |
| Full      | 100%   | `max-w-full` | Dashboard layouts          |

---

## Resources

- [Tailwind CSS](https://tailwindcss.com)
- [CVA (Class Variance Authority)](https://cva.style)
- [Radix UI](https://radix-ui.com) - Primitives foundation
