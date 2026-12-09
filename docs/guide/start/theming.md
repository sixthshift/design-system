# Theming

## Rules

- **Restyle with tokens, never by editing or wrapping component source.**
- **Re-skin with semantic tokens**: change what "brand" or "danger" looks like
  everywhere. Write these as plain CSS after the theme import, outside any
  `@layer`.
- **Re-wire with component tokens**: change which meaning one part of one
  component uses. Write these inside `@layer overrides`.
- If you write the same component-token override in more than one place, it's
  a re-skin: move it to the semantic layer.
- Dark mode is `data-theme="dark"` on the root element, not the OS setting.

## How it fits together

Four layers, each reading the one above it. A theme sets the first; the
library maps it onto the rest. You touch the semantic and component layers
only for an exception.

| Layer | Example | What it's for | Who sets it |
| --- | --- | --- | --- |
| Ramps | `--color-brand-600` | Five colours in eleven steps each | The theme |
| Semantic | `--bg-brand` | What a colour means, per mode | The library's mapping picks a step; you re-skin here |
| Intent slots | `--intent-solid-bg` | One meaning, in the shape every component's variants read | The library, once per intent |
| Component | `--button-bg` | What one component paints, per variant and state | The library's recipes; you re-wire one component here |

| Change | Layer | Scope |
| --- | --- | --- |
| Re-skin: brand is now purple | Semantic, or the ramp | Everything that means "brand" |
| Re-wire: this part uses a different meaning | Component | One component, or one subtree |

A theme also sets what isn't colour: corners, shadows, border widths, the
focus ring's size, the blur behind floating layers, and the fonts. Those are
single tokens with no layers.

Behind the semantic layer sit five colour ramps, named by role:
`--color-neutral-*`, `--color-brand-*`, `--color-success-*`,
`--color-warning-*` and `--color-danger-*`, each from 50 (lightest) to 950
(darkest). Every semantic token points at a step on one of them, in each mode.
Set the five ramps and every semantic token follows, hover, pressed and dark
included. Your markup should never name a ramp; it names semantic tokens.

[Tokens](../reference/tokens.md) lists every semantic token.

## Using tokens

Two ways in, resolving to the same variable:

```tsx
<aside className="bg-bg-danger-subtle text-fg-on-danger-subtle border border-border-danger">
```

```css
.receipt-total { color: var(--fg-danger); }
```

The utilities exist because each token has an entry in the theme's `@theme`
block: `--color-bg-danger: var(--bg-danger)` is what makes `bg-bg-danger`
compile. The same block drops Tailwind's stock colours, which is why
`bg-red-500` stops compiling in your markup.

## Re-skinning

Override semantic tokens or ramps after the theme import, unlayered:

```css
@import "tailwindcss";
@import "@sixthshift/design-system/themes/linen.css";

:root {
  --color-brand-500: oklch(62% 0.19 300);
  --color-brand-600: oklch(55% 0.2 300);
  /* …the rest of the ramp */
}
```

The theme's own values are unlayered, so an override inside any `@layer`
silently loses to them. Keep re-skins out of layers.

A ramp that keeps Linen's lightness at each step, and changes only hue and
chroma, keeps every contrast the theme guarantees.

## Restyling one component

Every component reads its colours from its own tokens. `Button` paints
`var(--button-bg)`; the theme decides what that is for each variant and
intent. Re-point any of them from your stylesheet, in `@layer overrides`:

```css
@layer overrides {
  .checkout-confirm {
    --button-bg: var(--bg-success);
    --button-bg-hovered: var(--bg-success-hovered);
    --button-bg-pressed: var(--bg-success-pressed);
    --button-fg: var(--fg-on-success);
  }
}
```

The theme declares `overrides` as its last layer, so a plain class there beats
the theme's own rules with no `!important`. Component token names follow
`--{component}[-{part}]-{context}[-{state}]`: `--button-bg`,
`--modal-overlay-bg`, `--card-border-hovered`, `--select-option-fg`. They're
public API and change only in a major version.

## Adding an intent

`intent` isn't a closed list. Each intent is a set of colour slots, defined
once; add one with a `[data-intent="…"]` block in your stylesheet and every
component that takes `intent` picks it up. There's no `info` intent: an
informational message is `neutral`.

## More than one brand

There is one `brand` intent. A theme with several brand colours names them,
and `data-brand="<name>"` on an element re-points every brand token for it and
everything inside it. The library never learns the names; only your theme's
CSS gives one meaning, and an unknown name falls back to the surrounding
brand.

```tsx
<Button intent="brand" brand="mint">Add to cart</Button>
<article data-brand="lilac">…</article>
```

- **`brand` is a prop** on the components with an `intent` (Button, Toggle,
  ToggleGroup, Badge, Message, Toast) and on the overlays. Everything else that
  reads brand tokens (Checkbox, RadioButton, Switch, Tabs, Select) follows a
  `data-brand` ancestor.
- **Overlays carry the scope across their portal.** Popover, Tooltip,
  HoverCard, Select and the pickers take the brand around their trigger; Modal
  and Sheet take it from whatever had focus when they opened. An explicit
  `brand` on the overlay wins. A toast has no trigger, so it takes `brand` or
  nothing.
- **A brand is its ramp.** A theme declares a brand as its eleven steps; the
  library maps the rest. Storybook's Create a Theme page has the CSS.

## Dark mode

```html
<html data-theme="dark">
```

Every token switches. `dark:` utilities in your own markup follow the same
attribute, not the OS setting. A token declared for one mode only is
undefined in the other: no error, no fallback.

`/hooks` sets the attribute for you:

```tsx
import { bootstrapTheme, useTheme } from "@sixthshift/design-system/hooks";

useEffect(() => bootstrapTheme(), []); // once, when the app starts

const { theme, resolvedTheme, setTheme, toggleTheme } = useTheme();
// theme: "light" | "dark" | "system", stored and synced across tabs
// resolvedTheme: what "system" means right now
```

## What the theme changes in your app

Importing the theme adopts its opinions across your whole app, not just inside
its components:

| What | Effect |
| --- | --- |
| Tailwind's colour palette is removed | `bg-red-500`, `text-gray-700` and the rest stop compiling in your markup. Use the tokens; `white`, `black`, `transparent` and `current` remain. |
| Radius scale | `rounded-xs` to `rounded-xl` read the theme. `rounded-2xl` and larger stop compiling. |
| Shadow scale | `shadow-xs` to `shadow-lg` read the theme. `shadow-xl` and larger stop compiling. |
| Border width | Bare `border` reads the theme's default width; `border-thick` its thick one. |
| A `narrow:` variant | Below 40rem by default. `Modal` becomes a bottom sheet and `Sheet` fills the screen below it. Redefine it to match your app's phone layout: `@custom-variant narrow (@media (width < 64rem));` |
| `dark:` | Means `[data-theme="dark"]`, not the OS setting. |
| `font-sans`, `font-mono` | Resolve to the theme's fonts. `font-reading` is the face for long-form text. |
| Global rules | Bare borders take the border token colour; every focusable element gets the theme's focus ring; `prefers-reduced-motion` stops every animation. |

To get one stock colour back, re-declare it in your own `@theme` block after
the import.

The theme's ramps share 44 variable names with Tailwind's palette
(`--color-blue-*`, `--color-green-*`, `--color-amber-*`, `--color-red-*`). Don't
read them in your CSS: they're how the theme is written, not API, and can change
in any release. Use the semantic tokens.

## Making a whole theme

Storybook's Create a Theme page starts from a template filled with Linen's
values and lists every variable a theme can set. Its Theme Check page shows
the whole library on one page, fed the content that breaks themes.
