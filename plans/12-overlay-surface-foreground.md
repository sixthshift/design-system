# 12 — Overlay surfaces set their background but not their text colour

**Effort:** S · **Risk:** low (additive tokens; one decision on the theme)

## Problem

Modal, Sheet, Popover and HoverCard paint their own surface but leave its text
colour to inheritance. They render in a portal, by default on `document.body`
(the `overlay` setting in [setup](../docs/guide/start/setup.md#the-app-provider)),
which sits outside any wrapper a page puts `text-fg-normal` on. Nothing in the
theme colours `body` either. So plain text inside one of these panels (an
`<ol>`, a `<strong>`, a `<span>`: anything that isn't a library component with
a colour of its own) takes the browser's default, black.

In light mode that happens to look right. In dark mode it is black text on
`--bg-surface`. An app that follows the setup guide exactly gets this, as soon
as it puts its own markup in a dialog.

### Evidence

Component tokens: the recipes give the surface a background and nothing for its
text:

| Component | Surface | Text colour on the surface |
| --- | --- | --- |
| Modal | `--modal-bg` (`modal.recipe.css`) | none; only `--modal-close-fg` for the close button |
| Sheet | `--sheet-bg` (`sheet.recipe.css`) | none; only `--sheet-close-fg` |
| Popover | `--popover-bg` | none |
| HoverCard | `--hover-card-bg` | none |

The rest already do it right, which is the precedent to follow:

- `Card`: `--card-fg: var(--fg-normal)`, applied with `text-(--card-fg)` in `Card.tsx`
- `Tooltip`: `--tooltip-fg`
- `DropdownMenu`: colours every item itself (`--dropdown-menu-item-fg`)
- `Toast`: renders `Message`, which sets `--message-fg`

Theme: nothing in `src/theme/linen/` styles `body`.

### Why the tests don't catch it

`.storybook/styles.css` sets `body { @apply bg-bg-normal text-fg-normal; }`.
Every story, every pattern and both visual-test projects run with that rule, so
overlay content inherits the right colour there, in both themes. Consumers don't
have that rule unless they write it themselves, and nothing tells them to. The
test environment is more forgiving than the setup the guide describes.

## Scope

**In:**
- the four surfaces above
- a check that would have caught this
- the docs

**Out:**
- re-auditing components that already colour their own content: Card, Tooltip, DropdownMenu, Toast/Message, Select's options
- the pickers, unless the audit in step 1 finds one that paints a surface without a text colour

## Approach

1. **Audit.** List every component that sets a `--*-bg` on a surface it renders, and check each sets a matching text colour. The table above is the result for the overlays; the pickers' panels may be the same gap.
2. **A surface sets its own text colour, like Card.** Add a component token per surface, each pointing at `--fg-normal` in the recipe:
   - `--modal-fg`
   - `--sheet-fg`
   - `--popover-fg`
   - `--hover-card-fg`

   Apply each one with `text-(--…-fg)` on the panel element. This fixes the panel wherever it renders: on `body`, in a custom `OverlayProvider` root, or in an iframe. The new tokens are public API, so `bun run api:update` and a `feat:` commit (additive, minor).
3. **Decide whether the theme also colours `body`.** Setting `bg-bg-normal text-fg-normal` on `body` in Linen would cover anything else rendered there, from any library. But it changes consumers' pages globally, so it belongs in the theming guide's [what the theme changes in your app](../docs/guide/start/theming.md#what-the-theme-changes-in-your-app) table if adopted. The alternative is a line in the setup guide telling apps to do it. Step 2 is the fix either way; this is the backstop.
4. **A check without Storybook's rule.** Add a test that mounts each overlay with plain text inside, under `data-theme="dark"`, with no `body` styling, and asserts the text's computed colour equals `--fg-normal`. The colour snapshot (`component-colours.visual.test.tsx`) is the natural home: add the new `-fg` tokens to it. Then reconsider whether `.storybook/styles.css` should keep colouring `body`. As long as it does, the stories can't show this class of bug.
5. **Docs.** The [hierarchy guide](../docs/guide/layout/hierarchy.md#surfaces) says overlays "bring their own surface". Make that "their own surface and text colour", so consumers know they don't need to colour content inside them.

## Acceptance criteria

- [x] Modal, Sheet, Popover and HoverCard each have a `--…-fg` component token, applied to the panel, in both modes.
- [x] Plain text inside each of them, in dark mode, with no `body` styling, renders in `--fg-normal`, checked by a test that fails without step 2.
- [x] The step 1 audit's result is recorded in this file: any further surfaces it found, and whether they were fixed.
- [x] The step 3 decision is made and written down: a theme rule plus its row in the theming guide, or a setup-guide line.
- [x] `check:api`, `check:contrast` and the visual suites pass, and the API snapshot shows only the added tokens. (The snapshot also grew to cover every token the theme declares; see Outcome.)

## Outcome

Done 2026-12-17.

**Step 1, the audit.** Four more portalled surfaces painted `--bg-surface` with
no text colour: the panels of DatePicker, TimePicker, DateTimePicker and
DateTimeRangePicker. They were worse than the overlays. Calendar days, time
options and presets rest on `currentColor`, so the pickers' own content went
black in dark mode, not only an app's markup. SearchInput's dropdown, SaveBar,
Select, DropdownMenu, Tooltip and Toast already set their text colour.

**Step 2, the fix.** Each surface has an `-fg` token pointing at `--fg-normal`,
applied to its panel: `--modal-fg`, `--sheet-fg`, `--popover-fg`,
`--hover-card-fg`, `--date-picker-panel-fg`, `--time-picker-panel-fg`.
DateTimePicker and DateTimeRangePicker had no recipe at all; their panels,
column labels, range dash and presets named semantic classes directly
(`bg-bg-surface`, `text-fg-subtle`). Each now has its own recipe
(`date-time-picker.recipe.css`, `date-time-range-picker.recipe.css`) and token
story. Same colours as before.

**Step 3, the decision.** No theme rule. `src/theming/tailwind.css` already
records that a library does not restyle its consumer's page, and the per-surface
tokens are the fix. The setup guide gained a "Page colours" section and a rule
telling apps to colour `body`.

**Step 4, the check.** `src/testing/overlayForeground.visual.test.tsx` paints
`body` black inline, opens each of the eight surfaces in dark mode, and asserts
`--fg-normal`. All eight fail without step 2. `.storybook/styles.css` keeps
colouring `body`: Storybook models an app that follows the setup guide, and
this test covers the one that doesn't.

**Step 5, the docs.** The hierarchy guide says overlays bring their own surface
and text colour.

**Gaps found along the way, also fixed:**

- `api/public-api.txt` listed only the theme's palette, shape and `@theme`
  aliases (270 names). It missed the semantic tokens themselves
  (`--fg-normal`, declared in `mapping.css`), the intent slots and every
  component token, so a rename of any of them would have shipped as a patch.
  `scripts/api-snapshot.ts` now follows the theme's `@import` graph from
  `linen/index.css` (765 names); a new recipe is covered as soon as the theme
  imports it.
- FormField's required asterisk named `text-fg-danger` directly. It now reads
  `--form-field-required-fg`.
- `check:recipes` warned that `--button-bg-disabled` and `--button-fg-disabled`
  were dead API. They are read inside Button's recipe, which the check didn't
  count; it does now.
