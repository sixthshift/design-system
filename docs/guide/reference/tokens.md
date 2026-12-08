# Tokens

Every token an app uses, as lookup tables. What they're for is in
[Theming](../start/theming.md) and [Hierarchy](../layout/hierarchy.md).

Each colour token is a CSS variable (`--bg-subtle`) and a Tailwind utility
for its property (`bg-bg-subtle`, `text-fg-subtle`, `border-border-subtle`).

## Neutral

| Token | For |
| --- | --- |
| `bg-normal` | The page; what controls fill with |
| `bg-surface` | Containers on the page: cards, dialogs, popovers, menus, tables |
| `bg-subtle` | A quieter area: a grey page, a code background, a hover |
| `bg-strong` | A heavy neutral fill |
| `bg-overlay` | The dimmed backdrop behind a dialog |
| `fg-strong` | The most important text |
| `fg-normal` | Body text |
| `fg-subtle` | Secondary text, metadata |
| `border-strong`, `border-normal`, `border-subtle` | Lines, by weight |

## Meaning

| Token | `brand` | `success` | `warning` | `danger` |
| --- | --- | --- | --- | --- |
| Fill | `bg-brand` | `bg-success` | `bg-warning` | `bg-danger` |
| Soft fill | `bg-brand-subtle` | `bg-success-subtle` | `bg-warning-subtle` | `bg-danger-subtle` |
| Heavy fill | `bg-brand-strong` | `bg-success-strong` | `bg-warning-strong` | `bg-danger-strong` |
| Text on the page | `fg-brand` | `fg-success` | `fg-warning` | `fg-danger` |
| Border | `border-brand` | `border-success` | `border-warning` | `border-danger` |

`brand` also has `border-brand-subtle` and `border-brand-strong`.

## Text on a fill

Text on a coloured fill uses the fill's `fg-on-*` partner, so it keeps its
contrast in every theme and mode:

| Fill | Text |
| --- | --- |
| `bg-brand` | `fg-on-brand` |
| `bg-brand-subtle` | `fg-on-brand-subtle` |
| `bg-brand-strong` | `fg-on-brand-strong` |
| `bg-strong` | `fg-on-strong` |

The same pattern holds for `success`, `warning` and `danger`. `bg-normal`,
`bg-surface` and `bg-subtle` take the plain `fg-*` tokens.

## States

Interactive tokens have `-hovered`, `-pressed` and `-disabled` versions:
`bg-brand-hovered`, `fg-strong-pressed`, `border-normal-disabled`.

## Tokens that don't exist

These look plausible and silently produce nothing:

| Wrote | Meant |
| --- | --- |
| `*-emphasis` | `*-strong` |
| `fg-muted` | `fg-subtle` |
| `fg-info`, `fg-accent` | `fg-brand`; there's no info or accent |
| `bg-white`, `text-gray-500`, `border-red-200` | A token above; the theme removes Tailwind's palette |

## Radius

| Class | Linen | For |
| --- | --- | --- |
| `rounded-xs` | 0.125rem | Checkboxes, menu items |
| `rounded-sm` | 0.25rem | Chips, inline code, small cells |
| `rounded-md` | 0.375rem | The default: buttons, fields, badges |
| `rounded-lg` | 0.5rem | Popovers, tooltips, messages, small cards |
| `rounded-xl` | 0.75rem | Dialogs, pickers, cards |

A container is at least as round as what's inside it. `rounded-full` and
`rounded-none` are always available.

## Shadow

| Class | For |
| --- | --- |
| `shadow-xs` | Controls on the page: fields, toggles |
| `shadow-sm` | Raised surfaces: elevated cards, solid buttons |
| `shadow-md` | A surface lifted above its neighbours |
| `shadow-lg` | Layers floating over the page: popovers, menus, toasts, sheets |

## Stacking

| Class | Layer |
| --- | --- |
| `z-content-sticky` | Sticky headers inside content |
| `z-app-bar` | The app's top bar |
| `z-sheet` | Side panels |
| `z-popover` | Popovers, menus, hover cards, select lists |
| `z-modal` | Dialogs |
| `z-toast` | Toasts, above everything |

Use these names, never a number: a popover opened from a dialog must sit above
it, and only the names guarantee the order.

## Focus

| Class | Draws |
| --- | --- |
| `focus-visible:focus-ring` | The focus ring outside the element |
| `focus-visible:focus-ring-flush` | On its edge, for fields |
| `focus-visible:focus-ring-inset` | Inside it, for cells in a scrolling container |

The theme puts `focus-ring` on every focusable element already, so most
markup needs nothing. Never draw focus with `ring-2` and a border colour.

## Borders and type

| Class | Is |
| --- | --- |
| `border` | The theme's default border width and colour |
| `border-thick` | The theme's thick width |
| `font-sans` | The interface font (Inter in Linen) |
| `font-mono` | Code and figures (JetBrains Mono in Linen) |
| `font-reading` | Long-form text |

Text sizes are Tailwind's own, `text-xs` to `text-5xl`; spacing is
Tailwind's 4px scale (see [Spacing](../layout/spacing.md)).
