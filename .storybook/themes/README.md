# Review themes

Themes for stress-testing the design system, not for shipping. Each one is a
reference to a well-known visual style. Pick one from the **Theme** menu in the
Storybook toolbar, and every story re-renders in it, in light and dark. The
Kitchen Sink story (Design System → Kitchen Sink) shows the most at once.

Every theme here is an approximation of its source, built from this system's
own tokens. The colours are not copied from the original; each scale is
generated at a hue and saturation close to the original's. Each scale reuses
Linen's lightness per step, so text contrast stays comparable to Linen's.
Every theme is held to the same checks as Linen (see "Adding one").

The header comment of each file records two things:

- **Departs from Linen's mapping:** where the theme points a token at a
  different step than Linen does.
- **Known gaps:** what the real style does that the theme contract cannot
  express. These gaps are the main output of the exercise.

## The set

| Theme | Reference | Stress axis | Main gap it exposes |
| --- | --- | --- | --- |
| `bramble` | Fictional | Every axis moved a little: cool neutral, plum brand, rounder, softer | None by design; a control case |
| `shadcn` | shadcn/ui, Vercel Geist | The brand is near-black, not a hue | `brand` and `strong` collide (see `plans/10`) |
| `linear` | Linear | Dark-first, translucent hairline borders, panels lighter than the page | Grey text louder than the original (AA) |
| `material` | Material 3 | One seed hue tints the page; white surfaces; pill-shaped controls | One surface level, not five; one radius scale |
| `carbon` | IBM Carbon | Zero radius, no elevation | Underline-only inputs are drawn by the recipe |
| `fluent` | Microsoft Fluent 2 (and Atlassian, Ant Design) | Layered two-part shadows, 4px corners | Segoe UI only on Windows |
| `apple` | macOS / iOS | Translucent surfaces, blurred floating layers, large corners | Cards are translucent but never blur |
| `stripe` | Stripe | High-chroma blurple, navy-tinted stacked shadows | Gradients aren't tokens |
| `primer` | GitHub Primer | Brand and success are the same green | One `brand` can't also be the blue link/focus colour |
| `bootstrap` | Bootstrap 5 | Literal saturated semantics; warning is a light solid with dark text | No `info` or `secondary` intent |
| `duolingo` | Duolingo | Playful: bright brand, big corners, a hard "lip" shadow, 2px borders | Lip is one colour for all intents |
| `claude` | Claude | Cream ground, sans chrome with serif reading text, brand hue near danger | Only Markdown reads the reading font |
| `gov-uk` | GOV.UK Design System | Accessibility-first: square, two-tone yellow and black focus | Focus repaints the element in the original; here it's a ring |
| `gumroad` | Neo-brutalism (Gumroad) | Thick black outlines, hard offset shadows, pink solid with dark text | Widths are theme-wide: cards thicken with buttons |

## The gaps, grouped

The same few limits recur across the set. Each would need a new theme token,
not just a new value.

These themes are deliberately incomplete. The plan is to land them as they
are, then add the missing tokens one at a time, then revisit each theme that
hit a gap so it matches its reference more closely. The aim is a system
versatile enough to wear any of these styles. When a token lands, use this
table to find the themes to update, and remove the gap from their header
comments.

| Missing token | Themes that hit it |
| --- | --- |
| Per-component border width (theme-wide steps landed in plans/11 step 4) | `gumroad` |
| More than one surface level (Material's five) | `material` |
| A second accent (links and focus separate from the primary action) | `primer`, `gov-uk` |
| Backdrop blur on cards, not just floating layers | `apple` |
| Per-component radius (pill buttons, rounded-rect cards) | `material` |
| Repainting the element on focus (a `-focused` component state) | `gov-uk` |
| Per-intent shadow colour | `duolingo` |
| Extra intents (`info`, `secondary`) | `bootstrap` |

## Considered and left out

These styles are close enough to one already in the set that they would test
nothing new:

- **Atlassian, Ant Design, Salesforce Lightning:** corporate blue with small
  corners; covered by `fluent`.
- **Shopify Polaris:** near-black primary with neutral surfaces; covered by
  `shadcn`.
- **Radix Themes, Tailwind UI, Chakra:** neutral defaults with a single accent;
  covered by Linen and `bramble`.
- **Adobe Spectrum:** blue, medium corners; between `fluent` and `material`.
- **Notion:** warm minimal; between Linen and `claude`.

## Adding one

Copy `bramble.css` to `<id>.css` and replace its `data-theme-name` value
everywhere with `<id>`. Set `--theme-name` to the label you want in the menu.
Then change the five ramps, the shape and the fonts. Every semantic colour
token comes from `src/theming/mapping.css`, so add a light or dark block only
for a token you want on a different step than the mapping gives it.

Give it a colours page too: copy any file in `src/stories/themes/` to
`<id>.stories.tsx`, and change its title and its `themeName`. It shows up as
Themes → <name> → Colors, with the theme's ramps (each
ramp's roles read from its tokens), every semantic token in both modes,
and the interactive states.

The checks find it automatically. `check:themes` fails if it leaves out a
ramp step or any mode-free token Linen declares. `check:contrast` holds its text to 4.5:1 and its focus
ring to 3:1, and reports default borders under 3:1. `check:radius` and
`check:shadow` confirm the scales. All of them run in CI.

The Kitchen Sink picks it up too: `src/stories/kitchen-sink/kitchen-sink.visual.test.tsx`
renders every screen under every theme and mode, and fails on content spilling
out of its card, render errors, and colour contrast in the real render.
