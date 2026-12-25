# Responsive

## Rules

- **Change the layout at the top, not inside components.** The app layout
  decides what a phone gets (where navigation goes, how many columns). A
  component that looks fundamentally different on a phone is two components,
  or takes the form factor as a prop.
- **Use `narrow:` and `not-narrow:` for the phone line**, not `sm:` and
  `max-sm:`. The library's own components switch on `narrow`, so your layout
  switches at the same width.
- **Media queries inside a component are for small adjustments**: hiding a
  secondary label, stacking two buttons.
- **Never hide the main action on a phone.** Secondary actions can collapse
  into an icon or a menu; the primary stays labelled and reachable.
- **Nothing scrolls sideways at 375px wide**, except a table inside its own
  scroller. The patterns are tested for it.
- **Write sides as start and end** (`ps-4`, `me-2`, `border-s`), not left and
  right, so your pages mirror in right-to-left languages.

## The narrow line

`narrow` is below 40rem (640px) by default. Below it, `Modal` becomes a
bottom sheet, `Sheet` fills the screen, and `Pagination` keeps only previous,
current and next. If your app's phone layout runs wider, redefine it once
after the theme import and everything follows:

```css
@custom-variant narrow (@media (width < 64rem));
```

For the bottom sheets to clear the iPhone home indicator, the page needs
`viewport-fit=cover` in its viewport meta tag.

## Form factors

`useDeviceFormFactor()` (from `/hooks`) returns `mobile`, `tablet` or
`desktop`, for a layout that renders different navigation per form factor:

```tsx
const formFactor = useDeviceFormFactor();
if (formFactor === "mobile") return <AppLayoutMobile />;
if (formFactor === "tablet") return <AppLayoutTablet />;
return <AppLayoutDesktop />;
```

| Form factor | Width | Navigation | Content |
| --- | --- | --- | --- |
| Mobile | under 640px | Behind a menu button, or a bottom tab bar | Full width, one column |
| Tablet | 640–1023px | Sidebar with icons only | The page column; grids drop a column |
| Desktop | 1024px and up | Full sidebar with labels | The page column, centred |

Use the `narrow:` variant whenever CSS can do it, and the hook only when the
layout renders different components: CSS works before
JavaScript runs and on the server.

## On a phone

- **Page headers**: first hide secondary actions behind an icon or menu, then
  stack the actions below the title, then shorten the summary line to its
  first item. A header that does none of these overflows.
- **Rows**: drop non-essential metadata with `narrow:hidden`; keep the name and
  its status.
- **Navigation**: see [Navigation](navigation.md).
- **Tables**: keep the identifying column and the one that matters most;
  merge the rest, or hide them with a `DataTable` column's `hideWhenNarrow`.
  A table may scroll inside its card, never the page.
- **Hover**: anything that appears only on hover needs another way in on touch.

## Right-to-left

**Right-to-left support is incomplete.** Some components already use start
and end and flip their chevrons (`Breadcrumb`, `Pagination`, `Slider`); others
still place things by left and right, among them `Select`, `TextInput`,
`SearchInput`, `Modal`, `Sheet`, `Tabs` and the date pickers. Test an RTL
locale before shipping one.

Your own markup can be ready now:

- Use logical properties: `ps-*`/`pe-*`, `ms-*`/`me-*`, `start-*`/`end-*`,
  `border-s`/`border-e`, `text-start`/`text-end`.
- Flip icons that point along the reading direction (chevrons, arrows) with
  `rtl:rotate-180`. Don't flip icons that depict something real (a clock).
