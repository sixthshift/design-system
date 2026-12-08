# Responsive Design

How the design system handles different viewport sizes. Breakpoints, when to collapse, when to stack.

There is a small set of breakpoints, a top-level form-factor hook, and a strong preference for **layout-level adaptation** over component-level media queries.

## Breakpoints

The system recognizes three form factors, defined in `src/hooks/useDeviceFormFactor.ts`:

| Form factor | Width | Tailwind prefix |
|---|---|---|
| **Mobile** | 0–639px | (default, no prefix) |
| **Tablet** | 640–1023px | `sm:` |
| **Desktop** | 1024px+ | `lg:` |

`md:` and `xl:` exist in Tailwind but aren't part of the adaptive vocabulary. If you find yourself reaching for one, the rule is probably wrong at the form-factor level.

**The narrow layout is the app's line, not the library's.** Anything that changes between the phone and the wide layout inside a component (Modal becoming a bottom sheet, Sheet filling the screen) uses the `narrow:` variant and `not-narrow:` for the wide side, never `sm:`/`max-sm:`. `narrow` is `width < 40rem` by default, defined in `src/theming/tailwind.css`; an app whose phone layout runs wider redefines it after the theme import (`@custom-variant narrow (@media (width < 64rem));`) and every component follows.

## Layout-level vs component-level

Prefer **layout-level adaptation** — the top-level layout swaps based on form factor — over component-level media queries.

### Layout-level (preferred)

The app's top-level layout picks one of three sibling layouts at runtime:

```tsx
const formFactor = useDeviceFormFactor();
if (formFactor === "mobile") return <AppLayoutMobile />;
if (formFactor === "tablet") return <AppLayoutTablet />;
return <AppLayoutDesktop />;
```

This means **chrome** (sidebar, header, navigation) is form-factor-specific by design — not by media query.

### Component-level (sparingly)

Inside a component, media queries via Tailwind prefixes (`sm:`, `lg:`) handle small visual tweaks: hiding a secondary label, switching from horizontal to vertical layout, adjusting padding.

Rule of thumb: if the component looks meaningfully different on mobile vs desktop, it should *be* a different component (or accept a `formFactor` prop). If it's a small adjustment, use a media query.

## Mobile patterns

### Header degradation

Index page headers need to handle narrow widths gracefully. Options, in order of preference:

1. **Hide secondary actions.** "Filters" can become an icon-only button; "New item" can stay labeled (it's primary).
2. **Stack the actions.** Action buttons drop below the title.
3. **Shorten the summary line.** A long one "18 items · 8 active this week · 7 to review" can collapse to just the total on mobile.

Index headers that do *none* of these overflow on mobile — a common regression when a header grows past its original two actions.

### Row content

Rows should hide non-essential metadata on mobile. Pattern:

```tsx
{item.category && (
  <span className="hidden shrink-0 text-fg-subtle text-xs capitalize sm:inline">
    {item.category}
  </span>
)}
```

The category label disappears on mobile; title + signal remain. This is the right kind of media-query use — small visual adjustment, not a layout rebuild.

### Navigation

On a phone the app's sidebar goes: its links move behind a menu button (as the patterns' `AppFrame` does, in a `Sheet`) or into a bottom tab bar. This is layout-level — the layout renders a different navigation, rather than the sidebar squeezing itself.

## Tablet patterns

Tablet is the awkward middle. The approach:

- **Sidebar** collapses to icon-only (no labels).
- **Content** uses the full available width up to its page column (see [Composition](composition.md#the-page-column)).
- **Multi-column grids** drop one column (e.g., `sm:grid-cols-2 lg:grid-cols-4` → tablet shows 2 columns).

## Desktop patterns

- Full sidebar with labels.
- Content centered in its page column: `max-w-3xl` for reading, up to `max-w-6xl` for pages with columns of their own.
- All affordances visible (no progressive disclosure required by viewport).

## Anti-patterns

- **Reaching for `xl:` / `2xl:`** — there is no four-tier responsive system here. Pick one of mobile/tablet/desktop.
- **Hiding the primary action on mobile.** Secondary actions can collapse; the primary must remain reachable.
- **Component-level media queries that change the layout shape.** If a component fundamentally restructures by viewport, it should be split into per-form-factor components or accept the form factor as a prop.
- **Pixel-pixel breakpoints.** Don't write `min-width: 768px` directly — use the Tailwind prefix `sm:` so it maps to a known form factor.

## Open questions

- **Wide-screen utilization.** A reading column centered on a 1440px viewport leaves much of the width empty. That is deliberate for reading; whether wide screens should get more columns of content is open.
- **Print styles.** Not yet considered.
- **Foldables / aspect-ratio edge cases.** Not yet considered.

## Related

- `src/hooks/useDeviceFormFactor.ts` — the form factor hook
- [Spacing](spacing.md) — gap conventions that survive form-factor changes
