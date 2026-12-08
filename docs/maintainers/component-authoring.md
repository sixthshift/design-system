# Component Authoring

Construction conventions for authoring a primitive in `@sixthshift/design-system` — the "house style" you'd otherwise only learn by reading source. These are the rules every primitive in `src/components/` already follows; new ones must too.

This is the **construction-side** reference. Its companions:

- [Component API Design](../guide/component-api-design.md) — decides prop *shape* (array prop vs compound children).

Each rule below is stated as an imperative, backed by current code, with the rationale where it isn't obvious.

---

## Color goes in `intent`, never in `variant`

A primitive's appearance is factored into **independent axes**, each named for what the caller knows at the call site ([component-axes.md](component-axes.md) has the reasoning):

- **`intent`** — what the thing *means*: `neutral`, `brand`, `danger`, `success`, `warning`. Shape-free. `neutral` (the grey family) is the default everywhere; a brand-coloured primary action says `intent="brand"`.
- **`variant`** — the treatment, copied from the design: `solid`, `outline`, `ghost` (Button, Toggle, ToggleGroup), `solid`, `soft`, `outline` (Badge). Colour-free. A component ships the treatments that make sense for it.
- **`size`** — `xs`–`xl`, subset per component, default `md`.
- **Shape flags** — `iconOnly` squares the box; `inline` (Button) drops it for inline text. Shape never rides on an axis.

Pick from the menu; don't invent a parallel name. There is no `info`, `muted` or `primary`, and a new intent needs a token family behind it first.

Neither axis lives in cva. Colour is two CSS layers, both in `@layer components`:

1. **Intent slots** — `src/theming/intents.css` defines each intent **once**, as a fixed set of slots named by treatment (`--intent-solid-bg[-hovered|-pressed]`, `--intent-solid-fg`, `--intent-tint-bg[-…]`, `--intent-tint-fg[-pressed]`, `--intent-fg`, `--intent-border`), declared on whatever element carries `data-intent`.
2. **Recipes** — `src/components/<Component>/<component>.recipe.css`, beside the component and imported by `src/theming/tailwind.css`, map each **variant** onto those slots. One cell per variant, not per `(variant, intent)` pair:

```css
/* button.recipe.css — works in every intent, including one a consumer adds */
.btn[data-variant="solid"] {
  --button-bg: var(--intent-solid-bg);
  --button-bg-hovered: var(--intent-solid-bg-hovered);
  --button-bg-pressed: var(--intent-solid-bg-pressed);
  --button-fg: var(--intent-solid-fg);
}
```

```tsx
// Button.tsx — geometry only; not one colour is named here (excerpt;
// the real string is a single sorted literal)
"btn … bg-(--button-bg) … text-(--button-fg) … hover:bg-(--button-bg-hovered) …"
```

A new intent is then one block in `intents.css` that every component picks up; a new variant is one cell per component. A recipe may still override a slot for one intent when its component genuinely differs (`.message[data-intent="neutral"]` sits on the resting surface rather than the grey tint) — say why in a comment, because it is the exception.

So a component's cva holds only axis-orthogonal, non-colour styling — `size`, and a plain lookup for the structural half of `variant` (`solid: "shadow"`, `outline: "border shadow-xs"`). `intent` is not a cva variant at all: it was never anything but colour.

Render the attributes the recipe selects on — `data-variant`, `data-intent`, and `data-brand` when set — directly in the component, next to its classes. There is no shared helper to call: each component owns its own. Always render `data-intent` on the component's own element: the slots resolve there, which is what stops a component inheriting its parent's intent.

Rules the validator enforces (`bun run check:recipes`):

- **Never put an intent or variant value in a token name.** `--button-bg-danger` is wrong; a cell reading `var(--intent-solid-bg)` is right. The name enumerating the values is exactly what stops a consumer adding one.
- **Every token a component reads must be declared by a recipe.** An undeclared token computes to its initial value — `transparent` for a background — with no error anywhere.
- **Every `--intent-*` a recipe reads must be a slot**, and every intent block may only re-point slots the `[data-intent]` floor declares.

Type the axes as the shipped union *plus* `string` (`Loose<T>`), so a consumer can add an intent in CSS with no release. Export the closed union too (`ButtonIntentName`): once `string` is in a union you can no longer `Exclude` from it, and downstream code that needs to narrow — `FormField` excluding `neutral`, `ValidationStatus` keying a map by intent — has to build on the closed names.

`defaultVariants` **must set every axis**, and the component must default `variant`/`intent` in its destructure, so a bare `<Button />` renders a real cell rather than the floor.

**Why this is rule #1:** it's the convention most often violated. The reflex is to add a `variant="danger"`, which collapses the two axes and makes "outline danger" unexpressible. Keeping color in `intent` means every treatment works in every colour for free, and a new colour is one new block — not a new variant per colour.

---

## Never build a component on another's look — duplicate it

A component must not borrow another component's internals: its recipe function, class hook, component tokens or types. Toggle looks like a Button, but it has its own classes, `.toggle` hook, `--toggle-*` tokens and `ToggleVariant`/`ToggleIntent` types — copied from Button, not imported. The same for ToggleGroup (`--toggle-group-item-*`), TagChip (its own chip, not a restyled Badge), SearchInput (its own field, not a wrapped TextInput) and Sparkline (its own `SparklineInterpolation`).

**The test:** would importing only this component *semantically* need the other? Composition passes — a DatePicker contains a Calendar and Buttons, FormField contains a Label and a Message, so rendering those is right. So does specialisation of a semantically related component: DateRangePicker *is* a DatePicker in range mode, with presets, so building it on DatePicker is right. Resemblance fails — a toggle is not a button, so importing Toggle must not pull in Button.

**Why duplicate rather than share:** a shared helper couples two components that only happen to look alike. Re-pointing `--button-bg` should restyle buttons and nothing else, and a change to Button's recipe should never reach a toggle unasked. The copies start identical and are free to drift.

**The one shared piece across the form fields is geometry.** `src/internal/field.ts` holds the field size scale (`sm`/`md`/`lg` heights and type sizes, matching Button's) and the reading of `aria-invalid`. That is a contract, not a look: a field and a button of the same `size` must line up in a toolbar row, and the scale had drifted while it was eight copies of `h-9`. Colour stays per field. Each field recipe carries the same two cells under its own tokens — `aria-invalid="true"` (or `data-invalid="true"` on a composite's root) for the danger border and ring, and `data-readonly="true"` for the read-only surface.

---

## Style with Tailwind + cva + `cn()` only

Tokens and utility classes are the only styling mechanism. No CSS modules, no styled-components, no inline style objects except where layout demands a computed value (e.g. floating-ui's `floatingStyles`).

`cn` is the single merge helper (`lib/utils.ts:8-10`):

```tsx
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

`clsx` resolves conditionals; `twMerge` dedupes conflicting Tailwind classes so the last one wins. Never reference raw palette values. Colour belongs in the component's recipe, read back as `bg-(--button-bg)`; a bare semantic class like `bg-bg-brand` in component source is a colour decision a consumer cannot reach. See [design-tokens.md](../guide/design-tokens.md).

Corners come from the theme's scale: `rounded-{xs|sm|md|lg|xl}`, `md` unless the component has a reason, and a container at least as round as what it holds. Never bare `rounded` (a fixed 0.25rem no theme can reach) or a step off the scale — `bun run check:radius` fails on both. `rounded-none` and `rounded-full` are fine; they are geometry, not a theme choice.

Shadows work the same way: `shadow-{xs|sm|md|lg}` — `xs` for a control, `sm` for a raised surface, `md` for a lifted one, `lg` for a layer floating over the page. Never bare `shadow` or a step off the scale — `bun run check:shadow` fails on both. `shadow-none` is fine.

One more trap: keep a base class string in a **single** literal. Biome's `useSortedClasses` unsafe fix strips the trailing space before a `+` in a concatenated string, welding the last class of one fragment to the first of the next.

---

## `className` is the universal override, merged last

Every primitive accepts `className` and merges it **last** so a consumer can always override. There are two correct placements:

- **cva components** — pass `className` *into* the variant call so tailwind-merge dedupes against the generated classes:

  ```tsx
  // Button.tsx — alongside the `data-variant`/`data-intent` the recipe selects on
  className={cn(variantStructure[variant], buttonVariants({ size, className }))}
  ```

- **plain components** — `className` is the last argument to `cn()`:

  ```tsx
  // Separator.tsx:24
  className={cn("shrink-0 bg-border-normal", orientation === "horizontal" ? "h-px w-full" : "h-full w-px", className)}
  ```

Both put consumer classes last in the merge order. Don't prepend `className` or concatenate with a template string — that defeats `twMerge` and a consumer override silently loses to the base classes.

---

## Polymorphism: `asChild` + `Slot` for wrappers, `as` for text

Two idioms, chosen by what the primitive is:

**`asChild?: boolean` + the in-house `Slot`** — for interactive/structural primitives that need to *become* the consumer's element while keeping all behavior (a Button rendering as a router `<Link>`, a HoverCard trigger wrapping an existing inline element):

```tsx
// Button.tsx:101
const Comp = asChild ? Slot : "button";
```

`Slot` (`internal/Slot.tsx`) clones the single child and merges props onto it — composing event handlers (`childValue` then `parentValue`), concatenating `className`, shallow-merging `style`, and merging refs (`Slot.tsx:21-50`).

**Use the in-house `Slot`, not Radix's.** It's ~75 lines with no dependency, and the in-house merge semantics are deliberate (handler order, className concat). Pulling in `@radix-ui/react-slot` would add a dependency for behavior already owned here, and would couple the override semantics to an external package's choices.

**`as?` + a typed element union** — for text/display primitives where polymorphism means "render a different tag," not "become the child":

```tsx
// Text.tsx:19-25
export type TextElement = "span" | "p" | "div" | "label" | "code" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
const Text = React.forwardRef<HTMLElement, TextProps>(({ as: Comp = "span", ... }, ref) => <Comp ... />);
```

Rule of thumb: if the consumer supplies the element (`<Button asChild><Link/></Button>`), use `asChild` + `Slot`. If the primitive picks from a fixed set of tags, use `as`.

---

## Controlled/uncontrolled via `useControllableState` — never hand-rolled

Any primitive with internal state a consumer might want to control exposes the triad and delegates to the one hook:

- `value` (controlled) / `defaultValue` (uncontrolled seed) / `onValueChange`
- domain-named variants follow the same shape: `checked`/`defaultChecked`/`onCheckedChange` (Checkbox), `open`/`defaultOpen`/`onOpenChange` (HoverCard).

```tsx
// HoverCard.tsx:37-41
const [open, setOpen] = useControllableState({
  value: controlledOpen,
  defaultValue: defaultOpen,
  onChange: onOpenChange,
});
```

The hook (`hooks/useControllableState.ts`) returns `[value, setValue]`, mirrors writes to `onChange`, and only mutates internal state when uncontrolled. In dev it emits `console.warn` for the three classic mistakes (`useControllableState.ts:26-40`): switching controlled↔uncontrolled mid-life, and a controlled `value` with no `onChange` (read-only). Multi-mode primitives run one hook per mode and route by a discriminant — see `Select.tsx:57-68` (single vs multiple).

**Why one hook:** the controlled/uncontrolled handshake (when to read the prop, when to call back, how to detect the switch) is subtle and identical everywhere. Hand-rolling it per component reintroduces the same off-by-one bugs and drops the dev warnings.

---

## `forwardRef` + `displayName` for single-node wrappers

A primitive that renders **one DOM node and forwards its props** must use `forwardRef` with the ref typed to the rendered tag, and set `displayName`:

```tsx
// TextInput.tsx:14, 46
const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>((props, ref) => ...);
TextInput.displayName = "TextInput";
```

The ref element type matches the tag: `HTMLButtonElement` for Button, `HTMLSpanElement` for TextInline, `HTMLInputElement` for TextInput. For polymorphic text the ref is `HTMLElement` and cast at the spread (`Text.tsx:25-28`).

**Carve-out — plain function components (no `forwardRef`):**

- **Context roots** — `Tabs`, `Popover`, `HoverCard`, `Tooltip`. They render a `Context.Provider`, not a DOM node, so there's nothing to forward a ref to (`Tabs.tsx:21`, `HoverCard.tsx:27`). `Modal` is the exception among the roots: its root *is* a DOM node, so it forwards (`Modal.tsx:50`).

If a primitive is neither a context root nor a pure config-leaf, it forwards a ref.

---

## One subpath export per component — no barrel

Components are consumed by kebab-case subpath, declared in `package.json` `exports`:

```tsx
import { Button } from "@sixthshift/design-system/button";
```

There is **no aggregate `@sixthshift/design-system` barrel** — every component is its own entry (`package.json:15-93`). The folder is PascalCase (`components/Button/`); the export subpath is kebab-case (`./button`).

Each `index.ts` re-exports the component, its `Props` type, and any `*Variants` cva function:

```tsx
// Button/index.ts
export { Button, type ButtonProps, buttonVariants } from "./Button";
```

Compound primitives also re-export their parts (`Tabs/index.ts` exports `TabsList`, `TabsListProps`, etc.).

**Why subpaths, not a barrel:** per-subpath imports keep the dependency graph precise — importing `@sixthshift/design-system/button` doesn't pull every other component into the consumer's bundle, and Storybook/test builds stay scoped.

**Flag:** adding the folder + `index.ts` is not enough. **Forgetting the `package.json` exports entry breaks the import silently** — TypeScript can't resolve `@sixthshift/design-system/your-component` and there's no aggregate to fall back to. Every new primitive needs its `"./kebab-name": "./src/components/PascalName/index.ts"` line.

---

## Fixed per-component file layout

Every primitive folder follows the same shape:

```
Button/
  Button.tsx              # implementation
  Button.test.tsx         # Vitest unit tests
  Button.stories.tsx      # Storybook stories
  Button.visual.test.tsx  # screenshot baselines, both themes
  __screenshots__/        # the committed baselines themselves
  index.ts                # re-exports
```

Complex primitives add a `components/` subdir for sub-parts and colocate `useX*.ts` hooks beside the root:

```
Select/
  Select.tsx  SelectDropdown.tsx  SelectTrigger.tsx
  useSelectKeyboard.ts            # colocated hook
  Select.test.tsx  Select.stories.tsx  index.ts
HoverCard/
  HoverCard.tsx
  components/                      # HoverCardTrigger, HoverCardBody, HoverCardContext
  index.ts
```

Sub-parts and component-specific hooks live with their owner, not in the shared `hooks/` or `lib/` dirs — those are for primitives shared *across* components (`useControllableState`, `cn`).

---

## Compound assembly: `Object.assign` + a dedicated context

A compound primitive attaches its parts to the root with `Object.assign`, and shares state through a dedicated `*Context`:

```tsx
// Tabs.tsx:44-47
export const Tabs = Object.assign(TabsRoot, {
  List: TabsList,
  Panels: TabsPanels,
});
```

The root renders only `<XContext.Provider>`; parts consume it via a `useXContext()` hook (`HoverCard.tsx:72`, `HoverCardTrigger.tsx:11`). Type the assembled value explicitly where the parts' types matter (`HoverCard.tsx:75-83`).

---

## A new component ships with a visual test

Every component in `src/components/` carries a `*.visual.test.tsx` — the two
exceptions are `Code/Editor` and `Code/Workspace`, where Monaco mounts
asynchronously into a browser-only editor. A new one is expected to arrive with
its own.

The file is short by design. Stories are the fixtures and
`src/testing/visual.tsx` is the camera:

```tsx
const { VariantIntentMatrix, AllSizes } = composeStories(stories);

test.for(THEMES)("variant/intent matrix - %s", async (theme) => {
  await expectScreenshot(<VariantIntentMatrix />, "variant-intent-matrix", theme);
});
```

Shoot **two or three stories, not all of them** — the ones that put a whole axis
on one surface (the variant × intent matrix, all sizes, the states). A story
showing a single default instance adds a baseline to maintain and catches nothing
the matrix does not. Skip stories whose interesting state is post-interaction;
their play functions already assert the behaviour.

Both themes, always, via `test.for(THEMES)`. Half the token surface only exists
in one of them.

**Portalled components use `expectViewportScreenshot`** with an `open` callback
(`openByClick` / `openByHover`). Modal, Sheet, Toast, Tooltip, Popover and
HoverCard render to `document.body`, so the framed shot would capture the trigger
button and pass forever. The reasoning behind that choice is in
`src/testing/visual.tsx`.

**Nothing may read the wall clock.** The visual setup pins it to
2026-03-12T10:30:00Z (`vitest.setup.visual.ts`) precisely because Calendar draws
a ring on today; a baseline recorded against the real clock expires overnight.
Pin data the same way — no `Math.random()`, no `new Date()`.

Record in the devcontainer, never in CI:

```bash
bun run test:visual:update    # records
bun run test:visual           # verifies
```

Commit the `__screenshots__/**/*-chromium-linux-arm64.png` files. If a baseline
will not settle, fix the source rather than the tolerance — the
`allowedMismatchedPixelRatio: 0` reasoning in `vitest.config.ts` explains why
loosening it turns the suite into a blind spot.

---

## `"use client"` on the implementation module, and only where it's needed

Every module is a Server Component until a `"use client"` prologue says
otherwise, and the react-server build of React does not export `useState`,
`useRef`, `useContext`, `useReducer`, `useSyncExternalStore` or `createContext`
at all. Without the directive, a Next.js App Router consumer's first
`import { Button } from "@sixthshift/design-system/button"` from a server file
fails the build, and there is nothing they can do about it except wrap every
import in a local shim.

**The directive goes on the implementation module (`Switch.tsx`), never on the
subpath entry (`index.ts`).** The boundary then lands where the client-only
feature actually is. A barrel that only re-exports stays server-renderable, and
so does every module that genuinely needs nothing from the client — those ship
no JS to the browser when a server page renders them.

A module needs it when it does any of:

- calls a React hook — `useState`, `useEffect`, `useRef`, `useId`,
  `useSyncExternalStore`, `useControllableState`, `useFloating`, …
- calls `createContext`
- attaches a JSX event handler it wires up itself (`onClick={handleClick}`) —
  spreading `{...props}` is not that, the consumer owns those
- reads `window` / `document` / `localStorage` / `navigator` / … 
- declares a class component
- renders `FloatingPortal`

A module must **not** have it otherwise. A spurious directive silently drags a
pure module — and everything it imports — into the client bundle. That is why
`src/lib/utils.ts`, `src/theming/vocabulary.ts`, `src/internal/Slot.tsx`,
`src/lib/EmptyBoundary.tsx`, `withSuspense.tsx`, `withEmpty.tsx` and the whole of
`src/typography/` deliberately do not carry it: they call no hook, attach no
handler, and touch no browser global. `forwardRef`, `memo`, `lazy` and
`cloneElement` are all available in the react-server build, so using them is not
a reason on its own.

`withErrorBoundary.tsx` and `withSuspenseAndErrorBoundary.tsx` are the two
exceptions the rules above cannot see: they hand `fallback` straight to
`ErrorBoundary`, a client component, and a *function* fallback authored in a
server module cannot cross that boundary. They are listed by name, with that
reason, in `scripts/check-use-client.ts`.

Two things enforce this, and both run in CI:

- **`bun run check:use-client`** (also part of `bun run build`) parses every
  module and fails on a directive that is missing, spurious, or sitting below an
  import where it is inert.
- **`bun run test`'s `ssr` project** renders every component story through
  `renderToString` in a DOM-less Node process — the only suite that does, since
  `unit` runs happy-dom and `visual`/`storybook` run a real browser.

The dynamic half is not redundant. `"use client"` is not a shield: a Client
Component is still rendered once on the server, so reading `document` at *render*
scope throws on the first request even with the directive in place. Read browser
state in an effect, or in the `getServerSnapshot` of a `useSyncExternalStore`,
and let a portal resolve its own root — `OverlayProvider` used to default
`root` to `document.body` at render scope and crashed every App Router page that
mounted it.

---

## Bake accessibility into the primitive

The primitive owns its a11y so consumers can't forget it:

- **Custom form controls render a real semantic role + `data-state`, plus a hidden native input for form submission.** Checkbox is a `<button role="checkbox">` with `aria-checked` (`"mixed"` when indeterminate) and `data-state`, and emits a visually-hidden `<input type="checkbox">` only when `name` is set, so it posts in a form (`Checkbox.tsx:86-126`).
- **Interactivity affordances are added only when interactive.** Card attaches `role="button"`, `tabIndex={0}`, and Enter/Space key handling **only when `onClick` is present** (`Card.tsx:12, 34`) — a static card stays a plain `<div>`.
- **Decorative SVGs are `aria-hidden`.** The Button spinner and Checkbox icons carry `aria-hidden="true"` (`Button.tsx:106`, `Checkbox.tsx:33`).
- **Label association uses `useId()`.** Checkbox generates an id only when it renders its own `<label>`, and wires `htmlFor`/`id` (`Checkbox.tsx:71-72, 135`).

When the lint rule for a deliberate a11y choice fires, suppress it with a `biome-ignore` that explains *why* it's correct (e.g. `Checkbox.tsx:85` documents the WAI-ARIA styled-checkbox pattern) — don't restructure to silence the linter.

---

## Authoring checklist

Before opening a PR for a new primitive:

- [ ] Color lives in `intent`, fill/shape in `variant`; `defaultVariants` sets every axis, and the component defaults `variant`/`intent` in its destructure.
- [ ] **No colour named in the `.tsx`.** Every colour reads a `--{component}-*` token; the mapping lives in `src/components/<Component>/<component>.recipe.css` (imported by `src/theming/tailwind.css`), inside `@layer components`, selected by `data-variant`/`data-intent`.
- [ ] Recipe file created **and** imported by `src/theming/tailwind.css`; `bun run check:recipes` passes.
- [ ] A shared piece several components render (like the picker fields in `src/internal/`) gets its recipe beside it, in `src/internal/<name>.recipe.css`, documented on one owning component's stories.
- [ ] `bun run check:classes` passes: every named colour class (`text-fg-…`) is a colour the theme registers.
- [ ] Axis types widened with `Loose<T>`, and the closed `*Name` unions exported too so downstream code can still narrow.
- [ ] Geometry stays in cva; base class string is a **single** literal (a `+` concatenation gets welded by biome's unsafe class sorter).
- [ ] Styled with Tailwind + cva + `cn()` — no CSS modules / styled-components / raw palette.
- [ ] `className` accepted and merged **last** (into the variant call for cva; last `cn()` arg otherwise).
- [ ] Polymorphism uses `asChild`+`Slot` (wrapper) or `as`+typed union (text) — not Radix Slot.
- [ ] Any controllable state goes through `useControllableState` with the `value`/`defaultValue`/`on*Change` triad.
- [ ] `forwardRef` + `displayName`, ref typed to the rendered tag — unless it's a context root or config-leaf.
- [ ] Folder is `PascalCase/`; files are `X.tsx` + `X.test.tsx` + `X.stories.tsx` + `index.ts`; sub-parts in `components/`, hooks colocated.
- [ ] `index.ts` re-exports component + `Props` + any `*Variants` + the `*Recipe` helper and axis types.
- [ ] **`package.json` `exports` has the `"./kebab-name"` entry** (the silent-failure step).
- [ ] Compound parts attached via `Object.assign` + a dedicated `*Context`.
- [ ] A11y baked in: semantic role + `data-state` + hidden native input for custom controls; interactive affordances only when interactive; decorative SVGs `aria-hidden`; `useId()` for labels.
- [ ] A `*.visual.test.tsx` shooting two or three matrix stories in both themes, with baselines recorded in the devcontainer; `expectViewportScreenshot` if the component portals.
- [ ] `"use client"` on the implementation module if it uses a hook, a handler, a browser global, `createContext` or `FloatingPortal` — and *not* on the `index.ts` or on anything pure. `bun run check:use-client` decides.
- [ ] Nothing reads `window`/`document` at render scope — the `ssr` test project renders every story through `renderToString` with no DOM.

---

## Related

- [Component API Design](../guide/component-api-design.md) — prop shape (array vs compound).
- [Design tokens](../guide/design-tokens.md) — the token vocabulary referenced by every primitive.
