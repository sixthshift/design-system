# Motion

Most motion is built into the components. This is what's left for an app.

## Rules

- **Motion explains a change, or it isn't there**: something appeared,
  opened, moved or responded to a click. Never decoration.
- **Don't animate what the components already animate**: `Modal`, `Sheet`,
  `Popover`, `Tooltip`, `HoverCard`, `Toast`, `Spinner`, `Skeleton`, and hover
  and focus on every control.
- **Short**: 150ms for hover and colour, up to 300ms for anything entering or
  leaving. Longer feels slow, especially when repeated.
- **No bounce, springs, parallax, scroll-driven effects, or things fading in
  on page load.** No carousels that move on their own.
- **Never block input during an animation.** A closing dialog's buttons work
  until it's gone.
- **Reduced motion is handled for you.** The theme stops every animation and
  transition when the person asks for less motion; don't add a check of your
  own.

## Durations

| Class | For |
| --- | --- |
| `duration-150` | Hover, focus, colour changes (the default for `transition-colors`) |
| `duration-200` | Fades, small shifts, a toast arriving |
| `duration-300` | Something entering or leaving: a panel, a section expanding |

Use the default easing for most things; `ease-out` for something arriving,
`ease-in` for something leaving. Never `ease-linear` outside spinners.

## Named animations

For a panel of your own that enters and leaves like the library's:

| Class | Does |
| --- | --- |
| `animate-fade-in`, `animate-fade-out` | Fades over 200ms |
| `animate-fade-in-slow`, `animate-fade-out-slow` | Fades over 300ms, for a backdrop behind a panel |
| `animate-slide-up-in`, `animate-slide-up-out` | From and to the bottom edge |
| `animate-slide-right-in`, `animate-slide-right-out` | From and to the right edge |
| `animate-slide-left-in`, `animate-slide-left-out` | From and to the left edge |

There's no slide from the top: nothing in the system enters from there.

## Touch

Anything that appears only on hover needs another way in on a touch screen.
Gate hover-only extras with `@media (hover: hover)`.
