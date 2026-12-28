# Component authoring

How a component in `src/components/` is built. Every existing component
follows these rules; a new one must too.

## Rules

1. **Colour is `intent`; treatment is `variant`; height is `size`; shape is a
   boolean** (`iconOnly`, `inline`); corners are `shape`. No axis carries another's job.
2. **The `.tsx` names no colour.** Every colour is a `--{component}-*` token,
   set in the component's recipe CSS from the intent slots.
3. **Don't build on another component's look.** Duplicate its recipe, tokens
   and types instead.
4. **Style with Tailwind, `cva` and `cn` only**, on the theme's radius and
   shadow scales.
5. **Accept `className` and merge it last.**
6. **Polymorphism is `asChild` + the in-house `Slot`** for a component that
   becomes the caller's element, **or `as`** for text that picks a tag.
7. **Controllable state goes through `useControllableState`**, as
   `value`/`defaultValue`/`onValueChange` or the domain-named equivalent.
8. **A component that renders one DOM node forwards its ref** and sets
   `displayName`.
9. **Data props for uniform repeating parts; sub-components for distinct
   slots.**
10. **One subpath export per component**, declared in `package.json`.
11. **Accessibility is the component's job**, not the caller's.
12. **`"use client"` on the implementation module, only where it's needed.**
13. **Every component ships a visual test** shooting its axis matrices in both
    themes.

The [checklist](#checklist) at the end repeats these as boxes to tick.

## The axes

```ts
intent   = neutral | brand | danger | success | warning   // what it means
variant  = solid | outline | ghost | soft | …             // how it's drawn; per component
size     = xs | sm | md | lg | xl                         // how much room it takes
iconOnly?: boolean                                        // squares the box at the current size
inline?:   boolean                                        // inline text, no box (Button)
shape?:    pill                                           // fully round corners (Badge, TagChip)
```

Each axis is named for what the caller knows at the call site:

| Axis | The caller knows | From |
| --- | --- | --- |
| `intent` | What the thing means: a delete is destructive on its own | The content |
| `variant` | What the design specifies: "ghost buttons in this toolbar" | The spec |
| `size` | How much room there is | The layout |

### Rules for the axes

- **A value means one thing system-wide.** A component ships a subset of an
  axis; it never redefines a member. `neutral` is grey everywhere.
- **An intent needs a token family behind it** (`--bg-*`, `--fg-on-*`,
  `--border-*`) before it joins the list. There is no `info`, `accent`,
  `primary` or `muted`; an informational message is `neutral`.
- **Neither axis switches rendering mode.** A component with two render paths
  gets its own prop for that (`appearance="control" | "segmented" |
  "separate"` on the groups).
- **A component ships the treatments that make sense for it.** Badge has
  `soft`; Button doesn't need it.
- **The default is the value that means "unspecified"**: `neutral` for
  intent, `solid` for variant, `md` for size. `defaultVariants` sets every
  axis, and the component defaults `variant` and `intent` in its destructure,
  so a bare `<Button />` renders a real cell.
- **Type the axes as `Loose<T>`** (the shipped union plus `string`), so a
  consumer can add an intent or a treatment in CSS without a release. Export
  the closed union too (`ButtonIntentName`): code that narrows (`FormField`
  excluding `neutral`) has to build on the closed names.

### Per component

| Component | `intent` | `variant` | `size` | Flags |
| --- | --- | --- | --- | --- |
| Button | all, default `neutral` | `solid`, `outline`, `ghost`; default `solid` | `xs`–`xl`, default `md` | `inline`, `iconOnly` |
| Toggle | all, default `neutral` | `solid`, `outline`, `ghost` | `xs`–`xl` | `iconOnly`; its own `--toggle-*` tokens |
| ToggleGroup | all | `solid`, `outline`, `ghost` | `xs`–`lg` | `iconOnly`; its own `--toggle-group-item-*` tokens |
| Badge | all, default `neutral` | `solid`, `soft`, `outline`; default `solid` | `sm`, `md` | `shape` |
| TagChip | — | — | `sm`, `md` | `shape`; its own chip and `--tag-chip-*` tokens, not a Badge |
| Card | `Card.Section` only; default none, no tint | `elevated`, `placeholder`; default none | `xs`–`xl` | `hoverable`; `padding="none"` |
| ActionBar | — | `docked`, `floating`; default `docked` | — | same colours, different shape |
| Message | all, default `neutral` | — | `sm`, `md` | |
| Toast | as Message | — | — | |
| FormField feedback | `danger`, `success`, `warning` | — | — | one line of text, not a Message |
| Fields (TextInput, Textarea, Select, SearchInput, TagInput, NumberStepper, the pickers) | — | — | `sm`, `md`, `lg` | one scale in `src/internal/field.ts`, matching Button's heights |
| ProgressBar | all, default `brand` | — | — | |
| BarChart, LineChart | all, per bar or series; default a categorical order | — | — | |
| Sparkline | all, default `brand` | — | — | |
| Spinner | — | — | `sm`–`xl` | recolour with `--spinner-fg` |
| Modal | — | — | `sm`, `md`, `lg`, `full` | |
| Sheet | — | — | `sm`, `md`, `lg` | |

Two components break the "default means unspecified" rule, on purpose:

- **ProgressBar defaults to `brand`.** A grey fill on a grey track reads as
  inert, and progress isn't an outcome, so not `success` either.
- **Charts cycle through intents** (`brand → success → warning → danger →
  neutral`) for an item with no `intent`, because five grey bars can't be told
  apart. A series that means something still names its intent.

### Why these names

**`intent` names a meaning**, so `intent="danger"` stays true through a
re-skin; the colour is the theme's call. `brand` is the one member naming an
identity rather than a meaning: in practice "the main action" or "ours". The
`brand` prop scopes it to one of a theme's named brands.

**`variant` names a rendering, deliberately.** The alternatives fail:

| Naming | Example | Why not |
| --- | --- | --- |
| Effect | `emphasis="strong"` | Emphasis is a result of styling, not an input. And it can't answer what a recipe must: what does "strong" do on hover? |
| Reason | `role="primary"` | Real only where actions compete, which most call sites don't. A toast's action is its most important part and gets the quietest treatment, because of placement. Where rank does apply, primary is always `solid` anyway. |
| Rendering | `variant="ghost"` | False in a theme with no ghost; but a theme that redraws a treatment must redefine its hover, pressed and focus states in the recipe regardless, so an abstract name buys no portability. |

States belong to a treatment: `solid` moves along its fill's ramp; `outline`
keeps its border and gains a tint; `ghost` has nothing at rest and the tint on
hover. "One main action per view" is a real rule, but it's review guidance,
not something a prop name can carry.

**`size` never carries shape.** `iconOnly` squares the box at whatever size is
set, so a small square button is `size="sm" iconOnly`. Values are `md`, not
`default`: a name that says which value is the default goes stale when the
default moves.

## Colour: intent slots and recipes

Neither axis lives in `cva`. Colour is two CSS layers, both in
`@layer components`:

1. **Intent slots.** `src/theming/intents.css` defines each intent once, as a
   fixed set of slots named by treatment, on whatever element carries
   `data-intent`:

   ```css
   [data-intent="danger"] {
     --intent-solid-bg: var(--bg-danger);           /* + -hovered, -pressed */
     --intent-solid-fg: var(--fg-on-danger);
     --intent-tint-bg: var(--bg-danger-subtle);     /* + -hovered, -pressed */
     --intent-tint-fg: var(--fg-on-danger-subtle);  /* + -pressed */
     --intent-fg: var(--fg-danger);
     --intent-border: var(--border-danger);
   }
   ```

2. **Recipes.** `src/components/<Component>/<component>.recipe.css`, imported
   by `src/theming/tailwind.css`, maps each variant onto the slots. One cell
   per variant, not per variant and intent:

   ```css
   .btn[data-variant="solid"] {
     --button-bg: var(--intent-solid-bg);
     --button-bg-hovered: var(--intent-solid-bg-hovered);
     --button-bg-pressed: var(--intent-solid-bg-pressed);
     --button-fg: var(--intent-solid-fg);
   }
   ```

   ```tsx
   // Button.tsx: geometry only, no colour named
   "btn … bg-(--button-bg) text-(--button-fg) hover:bg-(--button-bg-hovered) …"
   ```

A new intent is then one block in `intents.css` that every component picks up;
a new variant is one cell per component.

- **The neutral block is also the floor**: it matches bare `[data-intent]`, so
  an intent a consumer names but hasn't defined renders as neutral, not
  unstyled.
- **Render `data-intent` on the component's own element**, always. The slots
  resolve there, which is what stops a component inheriting its parent's
  intent. Render `data-variant`, and `data-brand` when set, beside it.
- **A recipe may override one intent's slot** when its component truly
  differs, with a comment saying why. Two do: a `neutral` Message sits on
  `bg-normal` (a grey wash reads as disabled), and a `neutral` ProgressBar
  fills with `fg-subtle` (`fg-normal` barely separates from its track).
- **`cva` holds only what isn't colour**: `size`, and a plain lookup for the
  structural half of `variant` (Button's `variantStructure`: `solid` gets
  `shadow-sm`, `outline` gets `border shadow-xs`).

`bun run check:recipes` enforces it:

- No intent or variant value in a token name. `--button-bg-danger` would stop
  a consumer adding an intent, because the variable for it wouldn't exist.
- Every token a component reads is declared by a recipe. An undeclared one
  computes to its initial value (`transparent`) with no error anywhere.
- Every `--intent-*` a recipe reads is a real slot.

### Limits of the structure scales

Radius, shadow and border width are theme-wide scales
(`--border-radius-*`, `--box-shadow-*`, `--border-width-*`), not per
component. A theme changes every `rounded-md` at once; it can't give Button
different corners from TextInput. What a treatment draws (Button's
`variantStructure`, Badge's border) also lives in the `.tsx`, so a theme can
recolour `outline` but not redefine its shape. If a second theme ever needs
that, the fix is component tokens for structure in the recipe cells
(`--button-radius`, `--button-border-width`), which `check:radius` already
allows.

## Don't build on another component's look

A component must not borrow another's recipe, class hook, tokens or types.
Toggle looks like a Button but has its own classes, `.toggle` hook,
`--toggle-*` tokens and `ToggleVariant`/`ToggleIntent` types, copied rather
than imported. The same goes for ToggleGroup, TagChip (not a restyled Badge),
SearchInput (not a wrapped TextInput) and Sparkline.

**The test:** would importing only this component *semantically* need the
other? Composition passes: a DatePicker contains a Calendar, FormField renders
a Label. Specialisation passes: DateRangePicker is a DatePicker in range mode.
Resemblance fails: a toggle is not a button.

**Why:** a shared helper couples two components that only look alike.
Re-pointing `--button-bg` should restyle buttons and nothing else.

**The one shared piece is field geometry.** `src/internal/field.ts` holds the
field size scale and the reading of `aria-invalid`. That's a contract, not a
look: a field and a button of the same `size` must line up in a toolbar.
Colour stays per field; each field recipe carries the same two cells under its
own tokens, `aria-invalid="true"` for the danger border and ring, and
`data-readonly="true"` for the read-only surface.

## Styling

Tailwind classes, `cva` and `cn` (from `src/lib/utils.ts`: `twMerge(clsx(…))`)
are the only mechanism. No CSS modules, no styled-components, no inline styles
except a computed layout value (Floating UI's `floatingStyles`).

- **Colour** lives in the recipe and is read back as `bg-(--button-bg)`. A bare
  semantic class like `bg-bg-brand` in a component is a colour decision a
  consumer can't reach.
- **Corners**: `rounded-{xs|sm|md|lg|xl}`, `md` unless there's a reason, a
  container at least as round as its contents. Never bare `rounded` or an
  off-scale step; `bun run check:radius` fails on both.
- **Shadows**: `shadow-{xs|sm|md|lg}`: a control, a raised surface, a lifted
  one, a floating layer. `bun run check:shadow` keeps source on the scale.
- **Keep a base class string in one literal.** Biome's unsafe class sorter
  strips the space before a `+` in a concatenated string, welding two classes
  together.

## `className` last

Every component accepts `className` and merges it last, so a consumer override
always wins:

```tsx
// cva component: pass it into the variant call, so tailwind-merge dedupes
className={cn(variantStructure[variant], buttonVariants({ size, className }))}

// plain component: the last argument to cn
className={cn("separator shrink-0 bg-(--separator-bg)", orientationClasses, className)}
```

Never prepend it or concatenate with a template string: the override then
loses to the base classes.

## Polymorphism

- **`asChild` + `Slot`** when the consumer supplies the element: a Button
  rendering a router `<Link>`. `const Comp = asChild ? Slot : "button"`. Use the
  in-house `Slot` (`src/internal/Slot.tsx`), not Radix's: it composes handlers
  (the child's, then the component's), concatenates `className`, merges
  `style` and refs, in about seventy-five lines with no dependency.
- **`as` + a typed tag union** when the component picks from fixed tags:
  `Text`, and the typography built on it.

## Controllable state

Any state a consumer might want to own uses the triad and the one hook:

```tsx
const [open, setOpen] = useControllableState({
  value: controlledOpen,
  defaultValue: defaultOpen,
  onChange: onOpenChange,
});
```

Domain names keep the shape: `checked`/`defaultChecked`/`onCheckedChange`,
`open`/`defaultOpen`/`onOpenChange`. A component with two modes (Select's
single and multiple) runs one hook per mode and routes by the discriminant.

The hook warns in development on the three classic mistakes: switching between
controlled and uncontrolled, and a controlled `value` with no `onChange`.
Hand-rolling the handshake reintroduces those bugs without the warnings.

## Refs

A component that renders one DOM node and forwards its props uses
`forwardRef`, typed to the rendered tag, and sets `displayName`:

```tsx
const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>((props, ref) => …);
TextInput.displayName = "TextInput";
```

Context roots render a provider, not a node, so they're plain functions:
`Tabs`, `Popover`, `HoverCard`, `Tooltip`. `Modal`'s root is a node, so it
forwards.

## Prop shape

**Data props** when the children would be a uniform repeating sequence of the
same thing: each item is data, not markup (`items`, `options`, `rows`).
**Sub-components** when the children are distinct slots that each hold their
own markup (a header, a body, a footer). **Plain props** when a part is a
setting rather than content.

| Component | Shape | Because |
| --- | --- | --- |
| `Tabs` | Data: `items` | Uniform `{ value, label, content }` |
| `Select` | Data: `options` | Uniform `{ value, label }` |
| `DataTable` | Data: `rows` and `columns` | Uniform rows; each column's `cell` renders anything |
| `Modal`, `Sheet` | Sub-components: `.Header`, `.Body`, `.Footer` | Distinct slots |
| `Popover`, `Tooltip`, `HoverCard` | Sub-components: `.Trigger`, `.Body` | Distinct slots |
| `Card` | Plain props: `title`, `headerAction`; sub-component: `.Section` | A header is a setting; a full-width section is a slot with its own markup |

When unsure, ask whether a typical caller would `.map()` over data to make each
child (data props) or write different markup in each (sub-components). If both
fit, start with data props: more constrained, better typed. When callers need
per-item rendering (a tab with a badge), add a render prop or a field on the
item (`TabItem.badge`) rather than switching shape.

### Compound assembly

Attach parts to the root with `Object.assign`, and share state through a
dedicated context the parts read with a `useXContext()` hook:

```tsx
export const Tabs = Object.assign(TabsRoot, { List: TabsList, Panels: TabsPanels });
```

## Exports and files

Each component is its own subpath: `import { Button } from
"@sixthshift/design-system/button"`. There's no root barrel, so importing one
component never pulls in the rest.

A new component needs its `package.json` `exports` entry, pointing at the
built files:

```json
"./kebab-name": {
  "types": "./dist/components/PascalName/index.d.ts",
  "import": "./dist/components/PascalName/index.js"
}
```

**Without it the import fails silently**: there's no barrel to fall back to.
`bun run check:published` and `check:api` catch a missing or malformed entry.

`index.ts` re-exports the component, its `Props` type, any `*Variants`
function, and its axis types. Compound components re-export their parts.

```
Button/
  Button.tsx              the implementation
  button.recipe.css       its component tokens
  Button.test.tsx         unit tests
  Button.stories.tsx      stories, which are also the visual fixtures
  Button.visual.test.tsx  screenshot tests, both themes
  __screenshots__/        the committed baselines
  index.ts                re-exports
```

Larger components add a `components/` folder for their parts and keep their own
hooks beside the root (`Select/useSelectKeyboard.ts`). The shared `src/hooks/`
and `src/lib/` are for things several components use.

## Accessibility

The component owns its accessibility, so callers can't forget it:

- **A custom control renders a real role and `data-state`**, plus a hidden
  native input when `name` is set so it posts in a form. Checkbox is a
  `<button role="checkbox">` with `aria-checked` (`"mixed"` when
  indeterminate).
- **Interactive affordances only when interactive.** Card becomes
  `role="button"` with `tabIndex={0}` and Enter and Space handling only when
  given `onClick`.
- **Decorative SVGs are `aria-hidden`.**
- **Labels associate through `useId()`.**
- **A deliberate exception to a lint rule** gets a `biome-ignore` that says
  why it's correct, rather than restructuring to silence it.

## `"use client"`

Every module is a server component until a `"use client"` prologue says
otherwise, and the react-server build of React doesn't export `useState`,
`useRef`, `useContext`, `useReducer`, `useSyncExternalStore` or
`createContext`. Without the directive, a Next.js consumer's first import from
a server file fails their build.

**It goes on the implementation module (`Switch.tsx`), never on `index.ts`**,
so the boundary lands where the client feature is and a re-exporting barrel
stays server-renderable.

A module needs it when it:

- calls a hook (`useState`, `useEffect`, `useId`, `useControllableState`,
  `useFloating`, …),
- calls `createContext`,
- attaches an event handler it wires up itself (spreading `{...props}` doesn't
  count),
- reads a browser global (`window`, `document`, `localStorage`),
- declares a class component, or
- renders `FloatingPortal`.

Otherwise it must not have it: a spurious directive drags a pure module and
its imports into the client bundle. `forwardRef`, `memo`, `lazy` and
`cloneElement` exist in the react-server build and aren't a reason.
`withErrorBoundary` and `withSuspenseAndErrorBoundary` are the two exceptions
the rules can't see (they pass `fallback` to a client component); they're
listed by name, with the reason, in `scripts/check-use-client.ts`.

**The directive is not a shield.** A client component still renders once on
the server, so reading `document` at render scope throws there. Read browser
state in an effect or a `useSyncExternalStore` server snapshot, and let a
portal resolve its own root.

Enforced by `bun run check:use-client` (also part of `bun run build`) and the
`ssr` test project, which renders every story through `renderToString` with no
DOM.

## Visual tests

Every component carries a `*.visual.test.tsx`, except `Code/Editor` and
`Code/Workspace`, where Monaco mounts asynchronously into a browser-only
editor. Stories are the fixtures; `src/testing/visual.tsx` is the camera:

```tsx
const { VariantIntentMatrix, AllSizes } = composeStories(stories);

test.for(THEMES)("variant/intent matrix - %s", async (theme) => {
  await expectScreenshot(<VariantIntentMatrix />, "variant-intent-matrix", theme);
});
```

- **Shoot two or three stories**, the ones that put a whole axis on one
  surface (the variant and intent matrix, all sizes, the states). A single
  default instance adds a baseline and catches nothing new. Skip states that
  only exist after interaction; play functions cover those.
- **Both themes, always**: half the token surface exists in only one.
- **Portalled components use `expectViewportScreenshot`** with an `open`
  callback. Modal, Sheet, Toast, Tooltip, Popover and HoverCard render to
  `document.body`, so a framed shot would capture only the trigger.
- **Nothing reads the wall clock.** The visual setup pins the date
  (`vitest.setup.visual.ts`), because Calendar rings today. No
  `Math.random()`, no `new Date()`.
- **Record in the devcontainer, never in CI**: `bun run test:visual:update`,
  then commit the `*-chromium-linux-arm64.png` baselines. If one won't settle,
  fix the source, not the tolerance.

**Screenshots can't see a same-lightness hue change.** Pixel comparison
tolerates small colour differences, and two families at the same ramp step
can sit inside that tolerance. `src/stories/component-tokens/component-colours.visual.test.tsx`
covers it by recording every component token's computed colour as text. For a
change that must be colour-exact, record baselines at the parent commit with
the colour threshold at `0`, apply the change, and compare.

## Checklist

- [ ] Colour in `intent`, treatment in `variant`, shape in a boolean;
      `defaultVariants` sets every axis and the destructure defaults
      `variant` and `intent`.
- [ ] No colour named in the `.tsx`; every colour a `--{component}-*` token,
      set in `<component>.recipe.css` from the intent slots.
- [ ] The recipe is imported by `src/theming/tailwind.css`;
      `bun run check:recipes` and `check:classes` pass.
- [ ] Axis types are `Loose<T>`, with the closed `*Name` unions exported.
- [ ] Geometry in `cva`; the base class string is one literal.
- [ ] `className` accepted and merged last.
- [ ] Polymorphism with `asChild` + the in-house `Slot`, or `as` + a tag
      union.
- [ ] Controllable state through `useControllableState`.
- [ ] `forwardRef` + `displayName`, unless it's a context root.
- [ ] Data props for uniform parts, sub-components for slots; compound parts
      attached with `Object.assign` and a context.
- [ ] Folder, files and `index.ts` as above; the `package.json` `exports`
      entry added.
- [ ] Accessibility built in: role and state, hidden input for forms,
      decorative SVGs hidden, labels through `useId()`.
- [ ] A visual test shooting two or three matrix stories in both themes.
- [ ] `"use client"` exactly where `bun run check:use-client` says; nothing
      reads `document` at render scope.
