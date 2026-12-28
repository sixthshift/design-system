# Changelog

Every release of `@sixthshift/design-system`, newest first. Generated from the
commit messages by `scripts/next-version.ts --changelog` when a release is cut;
don't edit entries by hand, fix the commit convention instead.

Below 1.0, a breaking change bumps the minor version (0.12 → 0.13), so read the
**Breaking** section of every minor release before upgrading. Releases before
0.13 are recorded only in the git history between their tags.

<!-- entries -->

## 0.20.0 (2026-12-28)

### Breaking

- feat!: ActionBar replaces SaveBar
  SaveBar and its --save-bar-* tokens are gone. Use ActionBar with variant="floating" and your own Discard and Save buttons, as the forms guide shows; its tokens are --action-bar-*.
- feat(modal)!: Modal and Sheet footers set their buttons on the right
  buttons in Modal.Footer and Sheet.Footer move to the right, with a gap between them. Pass className="justify-start" to keep them on the left.

### Features

- feat: add ConfirmModal

### Fixes

- fix: buttons inside components no longer submit a form around them

### Internal

- build(deps): move lucide-react to 1.x

## 0.19.0 (2026-12-25)

### Features

- feat(data-table): hideWhenNarrow drops a column on a phone

### Fixes

- fix(data-table): a wide table scrolls its wrapper, not the page

## 0.18.0 (2026-12-25)

### Features

- feat(card): edge-to-edge content, Card.Section and a hover lift
- feat(select): showTick ticks the selected option in single mode
- feat(badge): shape="pill" on Badge and TagChip, tagShape on TagInput

## 0.17.0 (2026-12-17)

### Breaking

- perf(date-time)!: swap the Temporal polyfill for temporal-polyfill
  the Temporal exported from /date-time is now temporal-polyfill's. Temporal objects created with @js-temporal/polyfill are not recognised by it: instanceof checks and isTemporal return false for them. Create Temporal values through the Temporal this package exports, or import it from temporal-polyfill.

### Features

- feat(theme): portalled surfaces set their own text colour

### Fixes

- fix(api): snapshot every token the theme declares
- fix(date-time): always run the polyfill's own Temporal

## 0.16.0 (2026-12-14)

### Breaking

- feat(text-input)!: declare the type prop as a documented union
  TextInput's `type` is narrowed to TextInputType ("text" | "email" | "password" | "number" | "search" | "tel" | "url" | "date" | "time" | "file"). Other input types such as checkbox, hidden, month, or datetime-local no longer type-check.

## 0.15.0 (2026-12-09)

### Features

- feat: an app-wide provider, and a locale the date and time components follow

## 0.14.0 (2026-12-09)

### Features

- feat: warn in development when an icon-only control has no name

## 0.13.0 (2026-12-08)

### Breaking

- refactor(file-dropzone)!: onFilesChange is now onFilesAccepted
  rename FileDropzone's onFilesChange prop to onFilesAccepted.
- refactor(text-input)!: Input is TextInput
  `Input`, `InputProps` and `InputSize` from `@sixthshift/design-system/input` are `TextInput`, `TextInputProps` and `TextInputSize` from `@sixthshift/design-system/text-input`; the `.input` hook and `--input-*` tokens are `.text-input` and `--text-input-*`.
- refactor(theme)!: a theme is five role-named ramps; one mapping derives the rest
  --color-sand-*, --color-blue-*, --color-green-*, --color-amber-* and --color-red-* are now --color-neutral-*, --color-brand-*, --color-success-*, --color-warning-* and --color-danger-*.
- refactor!: replace Field with DataList
  the `@sixthshift/design-system/field` subpath, `Field`, `FieldProps`, the `.field` hook and `--field-fg` are removed. Use `DataList` and `DataListItem` from `@sixthshift/design-system/data-list`: `layout="stacked"` is `orientation="vertical"`, `layout="row"` is the default horizontal list, and `mono` is now opt-in.
- feat(pickers)!: FormField wires the pickers like any other field
  the pickers' isInvalid prop is removed; pass aria-invalid instead, or let FormField set it.
- feat(charts)!: BarChart, LineChart and Sparkline colour by intent
  BarChartItem.color, LineChartSeries.color and Sparkline's color prop are removed; pass intent instead.
- refactor(hover-card)!: HoverCardContent is HoverCardBody
  HoverCardContent / HoverCardContentProps are HoverCardBody / HoverCardBodyProps, and HoverCard.Content is HoverCard.Body.
- refactor(switch,file-dropzone)!: pending is loading
  Switch and FileDropzone take loading instead of pending.
- refactor(pickers)!: onChange and Calendar's onSelect are onValueChange
  DatePicker, DateRangePicker, DateTimePicker, DateTimeRangePicker and TimePicker take onValueChange instead of onChange; Calendar takes onValueChange instead of onSelect.
- feat(fields)!: one size scale and a size prop on every field
  Input and SearchInput no longer accept the native numeric `size` attribute (a width in characters); `size` is now the field size. Set width with className.
- feat(card)!: flat by default; elevated opts into the shadow
  `<Card>` no longer has a shadow. On a grey page, add `variant="elevated"` to keep the previous look.

### Features

- feat(theme): --disabled-opacity sets how far disabled controls fade
- feat(progress-bar): showLabel puts the label on screen above the bar
- feat: add DropdownMenu
- feat: add NavList and SaveBar
- feat(form-field): a horizontal orientation for settings rows
- feat: add Accordion, Avatar, Breadcrumb, Pagination, Skeleton and Slider
- feat(release): generate CHANGELOG.md from the commits in each release
- feat(theme): a brand is its ramp, with a pastel switch for light brands
- feat(data-list): add DataList for read-only label/value pairs
- feat(modal): dismissable and dismissOnOutsidePress mean what they do on Sheet
- feat(form-field): field feedback is one quiet line, not a Message panel
- feat(fields): a quiet read-only treatment, distinct from disabled
- feat(message): let title take an element, not just a string
- feat(storybook): list each component's CSS variables on its Docs page
- feat(storybook): kitchen sink split into screens, with a cross-theme test
- feat(overlays): the app decides where phone sheets start; sheets rise and clear the home bar
- feat(components): every component paints through its own tokens
- feat(theme): a reading font, separate from the interface font
- feat(theme): containers sit on --bg-surface, apart from the page
- feat(theme): focus indicator geometry and second tone are theme tokens
- feat(theme): border width is a theme token
- feat(components): recipes for Calendar, Popover, HoverCard and Tooltip
- feat(checks): hold every theme to the contract, not only Linen

### Fixes

- fix(button): a disabled solid button turns grey instead of fading
- fix(toggle-group): in solid, only the selected item is filled
- fix(toggle-group): the selected outline or ghost item takes the solid fill
- fix(date-picker): a range wraps instead of running off a narrow screen
- fix(form-field): feedback and required accept undefined
- fix(modal,sheet): the close button takes the theme's focus ring
- fix(fields): one weight, shadow, padding and placeholder colour
- fix(fields): danger border and focus ring on every invalid field
- fix(fields): className lands on the outermost element
- fix(progress-bar): draw the empty track as a faint slot, not a heavy fill
- fix(components): TagInput takes its accessible name; Select matches field height
- fix(hooks): bootstrapTheme survives blocked storage

### Internal

- refactor(storybook): group components by what they are for
- refactor(line-chart): use the named Tooltip part exports
