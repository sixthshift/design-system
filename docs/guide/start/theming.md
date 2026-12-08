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

## Two layers

| Layer | Example | Use it to | Scope |
| --- | --- | --- | --- |
| Semantic | `--bg-brand` | Re-skin: brand is now purple | Everything that means "brand" |
| Component | `--button-bg` | Re-wire: this part uses a different meaning | One component, or one subtree |

Behind the semantic layer sit five colour ramps, named by role:
`--color-neutral-*`, `--color-brand-*`, `--color-success-*`,
`--color-warning-*` and `--color-danger-*`, each from 50 (lightest) to 950
(darkest). Every semantic token points at a step on one of them, in each mode.
Set the five ramps and every semantic token follows, hover, pressed and dark
included. Your markup should never name a ramp; it names semantic tokens.

[Tokens](../reference/tokens.md) lists every semantic token.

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

A theme can name several brand colours. `brand="mint"` on a component, or
`data-brand="mint"` on any element, re-points every brand token for it and
everything inside it. Overlays carry the scope across their portal.

```tsx
<Button intent="brand" brand="mint">Add to Cart</Button>
<article data-brand="lilac">…</article>
```

## Dark mode

```html
<html data-theme="dark">
```

Every token switches. `dark:` utilities in your own markup follow the same
attribute. `useTheme` (from `/hooks`) reads and sets it, and remembers the
choice.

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

## Making a whole theme

Storybook's Create a Theme page starts from a template filled with Linen's
values and lists every variable a theme can set. Its Theme Check page shows
the whole library on one page, fed the content that breaks themes.
