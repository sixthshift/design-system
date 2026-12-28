# Components

Every component's own props: what each accepts, its default, and what it's
for. Inherited HTML attributes (`id`, `onClick`, `aria-*`), `children` and
`className` aren't listed; every component accepts `className` and merges it
last.

Generated from the source by `scripts/component-reference.ts`; don't edit it
by hand. Full descriptions are in each prop's doc comment, which editors show
on hover.

## `@sixthshift/design-system/accordion`

### Accordion

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `exclusive` | boolean | `false` | Only one item open at a time: opening one closes the others. |

**Keyboard**

- Each item's title is a native `<summary>`: Enter or Space opens and closes it.

### AccordionItem

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `title` | `React.ReactNode` | — | What the section is called: the always-visible line you click to open it. |
| `defaultOpen` | boolean | — | Open when first shown. |
| `open` | boolean | — | Set to control whether it is open; pair with `onOpenChange`. |
| `onOpenChange` | function | — | Called with the new state when the user opens or closes it. |

## `@sixthshift/design-system/avatar`

### Avatar

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `name` | string | — | Who this is. |
| `src` | string | — | The picture. |
| `size` | `"sm"`, `"md"`, `"lg"` | `"md"` | `sm` 24px, `md` 32px (default), `lg` 40px. |

## `@sixthshift/design-system/badge`

### Badge

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `size` | `"sm"`, `"md"` | `"md"` | Height and type size. |
| `variant` | `"solid"`, `"outline"`, `"soft"`, or any a theme defines | `"solid"` | How it's drawn: `solid` filled, `soft` a tint, `outline` a border. |
| `intent` | `"neutral"`, `"brand"`, `"danger"`, `"success"`, `"warning"`, or any a theme defines | `"neutral"` | What it means. |
| `shape` | `"pill"` | — | `pill` makes it fully round. |
| `brand` | string | — | Name of a brand the theme defines, rendered as `data-brand`. |

## `@sixthshift/design-system/bar-chart`

### BarChart

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `data` | `BarChartItem[]` | — | One bar per item: a label, a value, and optionally an `intent` for its colour. |
| `showValues` | boolean | `true` | Show each bar's value beside it. |
| `maxValue` | number | — | The value a full-width bar stands for. |
| `formatValue` | function | — | Formats each value for display. |
| `barHeight` | number | `24` | Height of each bar, in pixels. |

## `@sixthshift/design-system/breadcrumb`

### Breadcrumb

No props of its own.

### BreadcrumbLink

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `asChild` | boolean | `false` | Render the child (a router's `Link`) with the link's styling, instead of an `<a>`. |

### BreadcrumbPage

No props of its own.

## `@sixthshift/design-system/button`

### Button

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `size` | `"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"` | `"md"` | Height, matching the field sizes of the same name. |
| `variant` | `"solid"`, `"outline"`, `"ghost"`, or any a theme defines | `"solid"` | How it's drawn: `solid` filled, `outline` a border, `ghost` nothing until hovered. |
| `intent` | `"neutral"`, `"brand"`, `"danger"`, `"success"`, `"warning"`, or any a theme defines | `"neutral"` | What the action means. |
| `brand` | string | — | Name of a brand the theme defines, rendered as `data-brand`. |
| `iconOnly` | boolean | `false` | Square the button at its current size, for an icon with no label. |
| `inline` | boolean | `false` | Render as inline text with no button box — a link-styled action. |
| `asChild` | boolean | `false` | Put the button's styling on its only child instead, such as a router link. |
| `loading` | boolean | `false` | Show a spinner and block clicks while an action runs. |

**Keyboard**

- Enter or Space: activate.

## `@sixthshift/design-system/calendar`

### Calendar

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `month` | `ISODate` | — | Month being displayed. |
| `onMonthChange` | function | — | Called when the displayed month should change. |
| `minDate` | `ISODate` | — | Earliest selectable date, inclusive. |
| `maxDate` | `ISODate` | — | Latest selectable date, inclusive. |
| `disabled` | `DisabledDates \| DisabledDates[]` | — | Which dates to refuse. |
| `weekStartsOn` | `0`, `1`, `2`, `3`, `4`, `5`, `6` | — | First day of the week (0 is Sunday, 1 Monday), by default the locale's: Sunday under `en-US`. |
| `showFooter` | boolean | `false` | Show footer with Today/Cancel/Apply buttons |
| `showToday` | boolean | `true` | Show Today button (only if showFooter=true) |
| `onApply` | function | — | Called when Apply is clicked |
| `onCancel` | function | — | Called when Cancel is clicked |
| `mode` | `"multiple"`, `"single"`, `"range"` | — | Pick one date. |
| `value` | `ISODate` | — | The selected date. |
| `onValueChange` | function, function, function | — | Called with the picked date. |
| `presets` | `PresetOption<ISODate>[]` | — | Shortcuts shown beside the grid, such as Today. |

**Keyboard**

- One tab stop in the grid: the selected day, else today.
- ArrowLeft / ArrowRight: a day. ArrowUp / ArrowDown: a week.
- Home / End: start / end of the week. PageUp / PageDown: previous / next month.
- Enter or Space: select the focused day.

## `@sixthshift/design-system/card`

### Card

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `size` | `"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"` | `"md"` | Padding, header spacing and corner radius: `sm` 12px, `md` 16px, `lg` 24px. |
| `variant` | `"placeholder"`, `"elevated"` | — | `elevated` adds a shadow, for a card on a grey page; `placeholder` is a dashed empty slot. |
| `hoverable` | boolean | `false` | Lift the card on hover: a stronger border and a larger shadow. |
| `padding` | `"none"` | — | `none` lets contents run edge to edge, clipped to the corners, which keep the `size`'s radius. |
| `title` | `React.ReactNode` | — | Optional header title - string or ReactNode |
| `headerAction` | `React.ReactNode` | — | Optional action element displayed on the right side of the header |

**Keyboard**

- With `onClick`: a tab stop, and Enter or Space activates it.

### CardSection

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `intent` | `"neutral"`, `"brand"`, `"danger"`, `"success"`, `"warning"`, or any a theme defines | — | Tint the section to say what it means, such as `warning` for "this is out of date". |

## `@sixthshift/design-system/checkbox`

### Checkbox

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `checked` | `"indeterminate"`, boolean | — | Controlled checked state |
| `onCheckedChange` | function | — | Called when checked state changes |
| `value` | string | `"on"` | Value submitted with form (defaults to "on") |
| `label` | `React.ReactNode` | — | Label rendered next to the checkbox. |
| `labelClassName` | string | — | Classes applied to the wrapping label element when `label` is provided |

**Keyboard**

- Space: check or uncheck.

## `@sixthshift/design-system/checkbox-group`

### CheckboxGroup

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `value` | `string[]` | — | Controlled selected values |
| `options` | `readonly CheckboxGroupOption[]` | — | Available options |
| `onValueChange` | function | — | Called when selection changes |
| `orientation` | `"vertical"`, `"horizontal"` | `"vertical"` | Layout orientation |
| `appearance` | `"control"`, `"segmented"`, `"separate"` | `"control"` | How the options render: `control` (the default) is one `Checkbox` per option; `segmented` and `separate` are a row or column of buttons, joined or apart. |
| `name` | string | — | Input name for form submission |
| `disabled` | boolean | — | Disable all options |
| `onBlur` | function | — | Called when focus leaves the group entirely |

**Keyboard**

- Tab: move between the checkboxes.
- Space: check or uncheck the focused one.

## `@sixthshift/design-system/code-editor`

### Editor

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `value` | string | — | The code. |
| `onChange` | function | — | Called with the code as it's edited. |
| `onValidate` | function | — | Called with the type errors found in the code. |
| `readOnly` | boolean | `false` | Show the code without allowing edits. |
| `typeDefinitions` | string | — | Custom type definitions to add to Monaco for IntelliSense Example: "declare const myApi: { method(): void };" |
| `compilerOptions` | `Record<string, unknown>` | — | Custom TypeScript compiler options to merge with defaults |

## `@sixthshift/design-system/code-editor-workspace`

### StatusBar

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `items` | `StatusBarItem[]` | — | Items shown along the bar. |
| `leftContent` | `ReactNode` | — | Content at the start of the bar. |
| `rightContent` | `ReactNode` | — | Content at the end of the bar. |

### Toolbar

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `actions` | `Action[]` | — | Secondary actions, shown as buttons. |
| `primaryAction` | `Action` | — | The main action, shown last and emphasised. |
| `leftContent` | `ReactNode` | — | Content at the start of the toolbar. |
| `rightContent` | `ReactNode` | — | Content at the end of the toolbar. |

### Workspace

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `value` | string | — | The code. |
| `onChange` | function | — | Called with the code as it's edited. |
| `readOnly` | boolean | `false` | Show the code without allowing edits. |
| `typeDefinitions` | string | — | TypeScript declarations the editor checks the code against. |
| `compilerOptions` | `Record<string, unknown>` | — | TypeScript compiler options for the editor. |
| `toolbar` | `{ actions?: Action[]; primaryAction?: Action; leftContent?: ReactNode; rightContent?: ReactNode; }` | — | The toolbar above the editor; omit for none. |
| `onValidate` | function | — | Called with the type errors found in the code. |
| `statusBar` | `{ items?: StatusBarItem[]; leftContent?: ReactNode; rightContent?: ReactNode; }` | — | The status bar below the editor; omit for none. |

## `@sixthshift/design-system/confirm-modal`

### ConfirmModal

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `title` | `React.ReactNode` | — | The question, naming the thing: "Delete acme-website?" |
| `description` | `React.ReactNode` | — | What will be lost, in plain words. |
| `confirmLabel` | string | — | The action, as a verb and noun: "Delete project". |
| `cancelLabel` | string | `"Cancel"` | Say what backing out means when "Cancel" is ambiguous: "Keep order". |
| `onConfirm` | function | — | Do it. |
| `onClose` | function | — | Stop rendering the dialog: it was cancelled, dismissed, or the action finished. |

**Keyboard**

- Tab stays inside the dialog while it's open.
- Escape: cancel, unless the action is running. Focus returns to what opened it.

## `@sixthshift/design-system/data-list`

### DataList

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `orientation` | `"vertical"`, `"horizontal"` | `"horizontal"` | `horizontal` (default): labels in one column sized to the longest label, values beside them. |
| `size` | `"sm"`, `"md"` | `"md"` | Type size and row spacing: `md` (default) for Read density, `sm` for Scan and Browse. |
| `dividers` | boolean | `false` | Draw a faint rule between rows. |

### DataListItem

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `label` | `React.ReactNode` | — | What the value is ("Email", "Region"). |
| `mono` | boolean | `false` | Monospace the value and let it break anywhere: for IDs, hashes and keys. |
| `copyable` | boolean | `false` | Add a button that copies the value's text. |
| `action` | `React.ReactNode` | — | A per-row action ("Change"), placed in the action column at the right. |

## `@sixthshift/design-system/data-table`

### DataTable

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `size` | `"sm"`, `"md"` | `"md"` | Row height and cell padding. |
| `columns` | `readonly DataTableColumn<Row>[]` | — | The columns, in order: each has an `id`, a `header`, and a `cell` that renders one row. |
| `rows` | `readonly Row[]` | — | The rows. |
| `getRowId` | function | — | Stable id per row, used as the React key. |
| `sort` | `DataTableSort \| null` | — | Controlled sort. |
| `defaultSort` | `DataTableSort \| null` | — | Initial sort in uncontrolled mode. |
| `onSortChange` | function | — | Called when a header is clicked: ascending, then descending, then unsorted. |
| `manualSorting` | boolean | `false` | Report sort changes without reordering `rows`, for data sorted where it is fetched. |
| `onRowClick` | function | — | Makes every row activatable by pointer, `Enter` or `Space`. |
| `empty` | `ReactNode` | — | Shown in place of the body when `rows` is empty. |
| `caption` | `ReactNode` | — | Names the table for assistive tech. |
| `showCaption` | boolean | `false` | Show the caption above the table. |
| `stickyHeader` | boolean | `false` | Keep the header row visible while the wrapper scrolls vertically. |

**Keyboard**

- With `onRowClick`: Enter or Space on a row activates it; keys pressed on a control inside the row go to that control.
- Sortable headers are buttons: Enter or Space cycles the sort.

## `@sixthshift/design-system/date-picker`

### DatePicker

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `id` | string | — | Lands on the field itself: the segment group, or the input in `multiple` mode. |
| `aria-labelledby` | string | — | Names the field. |
| `aria-describedby` | string | — | FormField points it at its description and feedback lines. |
| `aria-invalid` | `"true"`, `"false"`, `"grammar"`, `"spelling"`, boolean | — | `true` draws the danger border and ring, the same as every field. |
| `aria-required` | `"true"`, `"false"`, boolean | — | Mark the field required for screen readers. |
| `weekStartsOn` | `0`, `1`, `2`, `3`, `4`, `5`, `6` | — | First day of the week (0 is Sunday, 1 Monday), by default the locale's: Sunday under `en-US`. |
| `minDate` | `ISODate` | — | Earliest selectable date, inclusive |
| `maxDate` | `ISODate` | — | Latest selectable date, inclusive |
| `disabled` | `DisabledDates \| DisabledDates[]` | — | Which dates to refuse. |
| `placeholder` | string | `"Select date"` | Placeholder for the read-only text trigger, which only `multiple` mode still uses. |
| `name` | string | — | Input name for form submission |
| `isDisabled` | boolean | `false` | Whether the picker is disabled |
| `size` | `"sm"`, `"md"`, `"lg"` | `"md"` | Height and type size of the field, matching Button's sizes of the same name. |
| `align` | `"start"`, `"end"` | `"end"` | Horizontal alignment of the popup calendar |
| `clearable` | boolean | `true` | Whether the clear button is shown when a value is present (default: true) |
| `segmentOrder` | `"mdy"`, `"dmy"`, `"ymd"` | — | Order of the typeable field's segments, by default the locale's date order: `mdy` under `en-US`. |
| `mode` | `"multiple"`, `"single"`, `"range"` | `"single"` | Pick one date, a range, or several dates. |
| `value` | `ISODate` | — | Controlled value Controlled value (array of dates) |
| `defaultValue` | `ISODate` | — | Default value for uncontrolled mode |
| `onValueChange` | function, function, function | — | Called when date changes Called when range changes Called when selection changes |
| `presets` | `CalendarPresetOption<ISODate>[]` | — | Preset options (shown in left sidebar) |

**Keyboard**

- Digits type into the focused segment and roll on to the next; `/`, `-` or `.` moves on early.
- ArrowLeft / ArrowRight: move between segments.
- ArrowUp / ArrowDown: step the focused segment (from today when empty).
- Backspace: remove one digit; on an empty segment, step back to the previous one.
- Alt+ArrowDown: open the popup and move focus into it.
- Enter: apply what's open.
- Escape: close the popup.

## `@sixthshift/design-system/date-range-picker`

### DateRangePicker

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `id` | string | — | Lands on the field itself: the segment group, or the input in `multiple` mode. |
| `aria-labelledby` | string | — | Names the field. |
| `aria-describedby` | string | — | FormField points it at its description and feedback lines. |
| `aria-invalid` | `"true"`, `"false"`, `"grammar"`, `"spelling"`, boolean | — | `true` draws the danger border and ring, the same as every field. |
| `aria-required` | `"true"`, `"false"`, boolean | — | Mark the field required for screen readers. |
| `value` | `ISODateRange` | — | The selected value, when controlled. |
| `defaultValue` | `ISODateRange` | — | The starting value, when uncontrolled. |
| `onValueChange` | function | — | Called with the range when it changes. |
| `minDate` | `ISODate` | — | Earliest selectable date, inclusive. |
| `maxDate` | `ISODate` | — | Latest selectable date, inclusive. |
| `disabled` | `DisabledDates \| DisabledDates[]` | — | Which dates to refuse. |
| `presets` | `PresetOption[]` | — | Shortcuts in the sidebar. |
| `showPresets` | boolean | `true` | Show the presets sidebar. |
| `weekStartsOn` | `0`, `1`, `2`, `3`, `4`, `5`, `6` | — | First day of the week (0 is Sunday, 1 Monday), by default the locale's: Sunday under `en-US`. |
| `segmentOrder` | `"mdy"`, `"dmy"`, `"ymd"` | — | Order of both typeable fields' segments, by default the locale's date order: `mdy` under `en-US`. |
| `name` | string | — | Input name for form submission, posted as `name.from` and `name.to`. |
| `isDisabled` | boolean | — | Disable the whole picker. |
| `size` | `"sm"`, `"md"`, `"lg"` | — | Height and type size of the field, matching Button's sizes of the same name. |
| `align` | `"start"`, `"end"` | — | Which edge of the field the popup lines up with. |
| `clearable` | boolean | — | Whether the clear button is shown when a value is present (default: true) |

**Keyboard**

- Digits type into the focused segment and roll on to the next; `/`, `-` or `.` moves on early.
- ArrowLeft / ArrowRight: move between segments.
- ArrowUp / ArrowDown: step the focused segment (from today when empty).
- Backspace: remove one digit; on an empty segment, step back to the previous one.
- Alt+ArrowDown: open the popup and move focus into it.
- Enter: apply what's open.
- Escape: close the popup.

## `@sixthshift/design-system/datetime-picker`

### DateTimePicker

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `id` | string | — | Lands on the field itself: the segment group, or the input in `multiple` mode. |
| `aria-labelledby` | string | — | Names the field. |
| `aria-describedby` | string | — | FormField points it at its description and feedback lines. |
| `aria-invalid` | `"true"`, `"false"`, `"grammar"`, `"spelling"`, boolean | — | `true` draws the danger border and ring, the same as every field. |
| `aria-required` | `"true"`, `"false"`, boolean | — | Mark the field required for screen readers. |
| `value` | `ISOInstant` | — | The selected value, when controlled. |
| `defaultValue` | `ISOInstant` | — | The starting value, when uncontrolled. |
| `onValueChange` | function | — | Called with a canonical UTC instant string, or undefined when cleared. |
| `minDate` | `ISODate` | — | Earliest selectable date, inclusive. |
| `maxDate` | `ISODate` | — | Latest selectable date, inclusive. |
| `disabledDates` | `DisabledDates \| DisabledDates[]` | — | Which dates to refuse. |
| `minTime` | `ISOTime` | — | Earliest selectable time of day. |
| `maxTime` | `ISOTime` | — | Latest selectable time of day. |
| `minuteStep` | `1`, `5`, `10`, `15`, `30` | `1` | Minutes between the options in the minute column. |
| `clockFormat` | `"12h"`, `"24h"` | — | 12-hour or 24-hour time, by default the locale's clock: `12h` under `en-US`. |
| `showSeconds` | boolean | `false` | Show a seconds column and segment. |
| `weekStartsOn` | `0`, `1`, `2`, `3`, `4`, `5`, `6` | — | First day of the week (0 is Sunday, 1 Monday), by default the locale's: Sunday under `en-US`. |
| `segmentOrder` | `"mdy"`, `"dmy"`, `"ymd"` | — | Order of the date half of the typeable field, by default the locale's date order: `mdy` under `en-US`. |
| `name` | string | — | Input name for form submission. |
| `isDisabled` | boolean | `false` | Disable the whole picker. |
| `size` | `"sm"`, `"md"`, `"lg"` | `"md"` | Height and type size of the field, matching Button's sizes of the same name. |
| `align` | `"start"`, `"end"` | `"end"` | Which edge of the field the popup lines up with. |
| `clearable` | boolean | `true` | Whether the clear button is shown when a value is present (default: true) |

**Keyboard**

- Digits type into the focused segment and roll on to the next; `/`, `-` or `.` moves on early.
- ArrowLeft / ArrowRight: move between segments.
- ArrowUp / ArrowDown: step the focused segment (from today when empty).
- Backspace: remove one digit; on an empty segment, step back to the previous one.
- Alt+ArrowDown: open the popup and move focus into it.
- Enter: apply what's open.
- Escape: close the popup.

## `@sixthshift/design-system/datetime-range-picker`

### DateTimeRangePicker

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `id` | string | — | Lands on the field itself: the segment group, or the input in `multiple` mode. |
| `aria-labelledby` | string | — | Names the field. |
| `aria-describedby` | string | — | FormField points it at its description and feedback lines. |
| `aria-invalid` | `"true"`, `"false"`, `"grammar"`, `"spelling"`, boolean | — | `true` draws the danger border and ring, the same as every field. |
| `aria-required` | `"true"`, `"false"`, boolean | — | Mark the field required for screen readers. |
| `value` | `DateTimeRangeValue` | — | The selected value, when controlled. |
| `defaultValue` | `DateTimeRangeValue` | — | The starting value, when uncontrolled. |
| `onValueChange` | function | — | Called with the range when it changes. |
| `presets` | `DateTimeRangePresetOption[]` | — | Shortcuts in the sidebar. |
| `showPresets` | boolean | `true` | Show the presets sidebar. |
| `minDate` | `ISODate` | — | Earliest selectable date, inclusive. |
| `maxDate` | `ISODate` | — | Latest selectable date, inclusive. |
| `disabledDates` | `DisabledDates \| DisabledDates[]` | — | Which dates to refuse. |
| `minTime` | `ISOTime` | — | Earliest selectable time of day. |
| `maxTime` | `ISOTime` | — | Latest selectable time of day. |
| `minuteStep` | `1`, `5`, `10`, `15`, `30` | `1` | Minutes between the options in the minute columns. |
| `clockFormat` | `"12h"`, `"24h"` | — | 12-hour or 24-hour time, by default the locale's clock: `12h` under `en-US`. |
| `segmentOrder` | `"mdy"`, `"dmy"`, `"ymd"` | — | Order of the date half of each typeable field, by default the locale's date order: `mdy` under `en-US`. |
| `showSeconds` | boolean | `false` | Show seconds columns and segments. |
| `weekStartsOn` | `0`, `1`, `2`, `3`, `4`, `5`, `6` | — | First day of the week (0 is Sunday, 1 Monday), by default the locale's: Sunday under `en-US`. |
| `name` | string | — | Input name for form submission, posted as `name.from` and `name.to`. |
| `isDisabled` | boolean | `false` | Disable the whole picker. |
| `size` | `"sm"`, `"md"`, `"lg"` | `"md"` | Height and type size of the field, matching Button's sizes of the same name. |
| `align` | `"start"`, `"end"` | `"end"` | Which edge of the field the popup lines up with. |
| `clearable` | boolean | `true` | Whether the clear button is shown when a value is present (default: true) |

**Keyboard**

- Digits type into the focused segment and roll on to the next; `/`, `-` or `.` moves on early.
- ArrowLeft / ArrowRight: move between segments.
- ArrowUp / ArrowDown: step the focused segment (from today when empty).
- Backspace: remove one digit; on an empty segment, step back to the previous one.
- Alt+ArrowDown: open the popup and move focus into it.
- Enter: apply what's open.
- Escape: close the popup.

## `@sixthshift/design-system/dropdown-menu`

### DropdownMenu

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `open` | boolean | — | Controlled open state. |
| `onOpenChange` | function | — | Called when the menu opens or closes. |
| `defaultOpen` | boolean | `false` | Open when first shown, uncontrolled. |
| `placement` | `"top"`, `"right"`, `"bottom"`, `"left"`, `"top-start"`, `"top-end"`, `"right-start"`, `"right-end"`, `"bottom-start"`, `"bottom-end"`, `"left-start"`, `"left-end"` | `"bottom-end"` | Where the menu sits relative to its trigger. |

**Keyboard**

- Enter, Space or the arrow keys on the trigger: open.
- Arrow keys: move through the items, wrapping. Typing a letter: jump to the item that starts with it.
- Enter or Space: run the item and close.
- Escape: close without choosing, and return focus to the trigger.

### DropdownMenuBody

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `brand` | string | — | Name of a brand the theme defines, rendered as `data-brand`. |

### DropdownMenuItem

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `onSelect` | function | — | What happens when it's chosen, by click, Enter or Space. |
| `intent` | `"neutral"`, `"danger"` | `"neutral"` | `danger` for an action that destroys something. |
| `icon` | `React.ReactNode` | — | An icon before the label. |
| `shortcut` | string | — | A keyboard shortcut shown at the end, for reference only (it isn't bound). |

### DropdownMenuLabel

No props of its own.

### DropdownMenuSeparator

No props of its own.

### DropdownMenuTrigger

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `asChild` | boolean | `false` | Render the child (usually a `Button`) as the trigger, instead of wrapping it in a `<button>`. |

## `@sixthshift/design-system/file-dropzone`

### FileDropzone

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `size` | `"sm"`, `"md"` | `"md"` | Height and padding of the drop area. |
| `onFilesAccepted` | function | — | Called with the accepted files from a drop or the file picker. |
| `onFilesRejected` | function | — | Called with files that failed `accept` or `maxSize`, when any did. |
| `accept` | string | — | Same syntax as the native `accept` attribute: `"image/*"`, `".pdf,.docx"`. |
| `multiple` | boolean | `false` | Allow more than one file per drop or pick. |
| `maxSize` | number | — | Largest accepted file, in bytes. |
| `disabled` | boolean | `false` | Refuse drops and clicks. |
| `loading` | boolean | `false` | Shows a busy state (e.g. |
| `label` | `React.ReactNode` | `"Drop files here or click to browse"` | The main line. |
| `hint` | `React.ReactNode` | — | A secondary line, e.g. |
| `icon` | `React.ReactNode` | — | Replaces the default upload icon. |
| `name` | string | — | Input name, for native form submission of the picked files. |

**Keyboard**

- Enter or Space: open the file picker.

## `@sixthshift/design-system/form-field`

### FormField

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `label` | `React.ReactNode` | — | The field's visible label. |
| `description` | `React.ReactNode` | — | Help text under the label, linked to the control for screen readers. |
| `feedback` | `FormFieldFeedback` | — | One line under the control. |
| `required` | boolean | `false` | Mark the field required: shown beside the label and set on the control. |
| `orientation` | `"vertical"`, `"horizontal"` | `"vertical"` | `vertical` (default): label, description, then the control, for forms. |

## `@sixthshift/design-system/hover-card`

### HoverCard

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `open` | boolean | — | Controlled open state |
| `onOpenChange` | function | — | Callback when open state changes |
| `defaultOpen` | boolean | `false` | Default open state for uncontrolled mode |
| `placement` | `"top"`, `"right"`, `"bottom"`, `"left"`, `"top-start"`, `"top-end"`, `"right-start"`, `"right-end"`, `"bottom-start"`, `"bottom-end"`, `"left-start"`, `"left-end"` | `"bottom-start"` | Placement relative to trigger |
| `delayShow` | number | `500` | Delay before showing (ms). |
| `delayHide` | number | `200` | Delay before hiding (ms). |
| `offsetPx` | number | `8` | Offset from trigger in pixels |

**Keyboard**

- Shows while its trigger has keyboard focus.
- Escape: close.

### HoverCardBody

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `brand` | string | — | Name of a brand the theme defines, rendered as `data-brand`. |

### HoverCardTrigger

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `asChild` | boolean | `true` | Render as child element (default true — hover-cards typically wrap an existing inline element). |

## `@sixthshift/design-system/image-gallery`

### ImageGallery

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `ratio` | `"square"`, `"portrait"`, `"landscape"`, `"wide"` | `"square"` | Shape of the frame: `square`, `portrait` 4:5, `landscape` 4:3 or `wide` 16:9. |
| `images` | `readonly ImageGalleryImage[]` | — | The images, in order, each with a `src` and `alt`. |
| `index` | number | — | Controlled index of the image shown. |
| `defaultIndex` | number | `0` | Initial index in uncontrolled mode. |
| `onIndexChange` | function | — | Called when the shown image changes — by swipe, arrow, key or thumbnail. |
| `indicator` | `"none"`, `"thumbnails"`, `"dots"` | `"thumbnails"` | What sits under the frame: a strip of `thumbnails`, a row of `dots`, or `none`. |
| `label` | string | — | Accessible name for the carousel, e.g. |
| `previousLabel` | string | `"Previous image"` | Accessible name for the previous-image button. |
| `nextLabel` | string | `"Next image"` | Accessible name for the next-image button. |
| `placeholder` | `React.ReactNode` | — | Shown in the frame when `images` is empty. |

**Keyboard**

- ArrowLeft / ArrowRight: previous / next image. Home / End: first / last.

## `@sixthshift/design-system/line-chart`

### LineChart

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `series` | `LineChartSeries[]` | — | One line per series, each a list of labelled points and optionally an `intent` for its colour. |
| `height` | number | `200` | Height of the chart, in pixels. |
| `showGrid` | boolean | `true` | Draw horizontal grid lines at each tick. |
| `showAxes` | boolean | `true` | Draw the axes and their tick values. |
| `showDots` | boolean | `true` | Draw a dot at each point. |
| `showLabels` | boolean | `true` | Show each point's label along the bottom. |
| `showValues` | boolean | `false` | Show each point's value above it. |
| `interpolation` | `"linear"`, `"monotone"`, `"stepBefore"`, `"stepAfter"` | `"monotone"` | How points are joined: `monotone` curves, or straight segments. |
| `fillArea` | boolean | `false` | Fill the area under each line. |
| `yMin` | number | — | Bottom of the y-axis. |
| `yMax` | number | — | Top of the y-axis. |
| `yTicks` | number | `4` | How many ticks the y-axis aims for. |
| `showTooltip` | boolean | `false` | Show a tooltip for the point under the pointer. |
| `formatTooltip` | function | — | Formats a point for its tooltip. |
| `formatValue` | function | — | Formats values on the axis and above points. |

## `@sixthshift/design-system/markdown`

### Markdown

No props of its own.

## `@sixthshift/design-system/message`

### Message

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `size` | `"sm"`, `"md"` | `"md"` | Padding and type size. |
| `intent` | `"neutral"`, `"brand"`, `"danger"`, `"success"`, `"warning"`, or any a theme defines | `"neutral"` | What it reports. |
| `brand` | string | — | Name of a brand the theme defines, rendered as `data-brand`. |
| `title` | `React.ReactNode` | — | Simple API: Optional title displayed above children |
| `icon` | `React.ReactNode` | — | Simple API: Optional icon displayed on the left |
| `actions` | `React.ReactNode` | — | Simple API: Optional actions (buttons, links) under the description |

### MessageActions

No props of its own.

### MessageBody

No props of its own.

### MessageDescription

No props of its own.

### MessageIcon

No props of its own.

### MessageTitle

No props of its own.

## `@sixthshift/design-system/modal`

### Modal

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `onOpenChange` | function | — | Called when the modal's open state should change. |
| `size` | `"sm"`, `"md"`, `"lg"`, `"full"` | `"md"` | Modal size |
| `dismissable` | boolean | `true` | When true (default), the user can dismiss the modal: Escape closes it, and so does clicking outside unless `dismissOnOutsidePress` is false. |
| `dismissOnOutsidePress` | boolean | `true` | When true (default), clicking the backdrop closes the modal. |
| `closable` | boolean | — | When true, shows a close (X) button in the modal header |
| `align` | `"top"`, `"center"` | `"center"` | Vertical alignment on desktop. |
| `brand` | string | — | Name of a brand the theme defines, rendered as `data-brand` on the dialog. |

**Keyboard**

- Tab stays inside the dialog while it's open.
- Escape: close, unless `dismissable` is false. Focus returns to what opened it.

### ModalBody

No props of its own.

### ModalFooter

No props of its own.

### ModalHeader

No props of its own.

## `@sixthshift/design-system/nav-list`

### NavList

No props of its own.

### NavListGroup

No props of its own.

### NavListItem

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `current` | boolean | `false` | The page the user is on: highlighted, and announced as the current page. |
| `icon` | `React.ReactNode` | — | An icon before the label. |
| `asChild` | boolean | `false` | Render the child (a router's `Link`) with the item's styling, instead of an `<a>`. |

## `@sixthshift/design-system/number-stepper`

### NumberStepper

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `size` | `"sm"`, `"md"`, `"lg"` | `"md"` | Height, matching the field and button sizes of the same name. |
| `value` | number | — | Controlled value. |
| `defaultValue` | number | — | Initial value in uncontrolled mode. |
| `onValueChange` | function | — | Called with the new, already-clamped value. |
| `min` | number | `0` | Lowest reachable value. |
| `max` | number | — | Highest reachable value. |
| `step` | number | `1` | Increment for the buttons and arrow keys. |
| `decrementLabel` | string | `"Decrease"` | Accessible name for the decrement button. |
| `incrementLabel` | string | `"Increase"` | Accessible name for the increment button. |
| `inputClassName` | string | — | Extra classes for the inner `<input>`; `className` styles the surrounding group. |

**Keyboard**

- ArrowUp / ArrowDown: step by `step`. PageUp / PageDown: step by ten.
- Home / End: jump to `min` / `max`, where set.
- Enter or leaving the field: commit what was typed.

## `@sixthshift/design-system/pagination`

### Pagination

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `pageCount` | number | — | How many pages there are. |
| `page` | number | — | The current page, from 1. |
| `defaultPage` | number | `1` | The page to start on when uncontrolled. |
| `onPageChange` | function | — | Called with the new page when the user picks one. |
| `getHref` | function | — | Render real links instead of buttons, for pages with their own URL. |
| `siblingCount` | number | `1` | How many page numbers to show either side of the current one. |
| `size` | `"sm"`, `"md"` | `"md"` | Button size: `md` (default) or `sm`, matching the Button and field sizes. |
| `previousLabel` | string | `"Previous page"` | Label for the previous-page button. |
| `nextLabel` | string | `"Next page"` | Label for the next-page button. |

## `@sixthshift/design-system/popover`

### Popover

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `open` | boolean | — | Controlled open state |
| `onOpenChange` | function | — | Callback when open state changes |
| `defaultOpen` | boolean | `false` | Default open state for uncontrolled mode |
| `placement` | `"top"`, `"right"`, `"bottom"`, `"left"`, `"top-start"`, `"top-end"`, `"right-start"`, `"right-end"`, `"bottom-start"`, `"bottom-end"`, `"left-start"`, `"left-end"` | `"bottom"` | Placement of the popover relative to trigger |
| `offsetPx` | number | `8` | Offset from the trigger in pixels |

**Keyboard**

- Enter or Space on the trigger: open or close.
- Escape: close.

### PopoverBody

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `brand` | string | — | Name of a brand the theme defines, rendered as `data-brand`. |

### PopoverClose

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `asChild` | boolean | `false` | Render as child element |

### PopoverTrigger

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `asChild` | boolean | `false` | Render as child element |

## `@sixthshift/design-system/progress-bar`

### ProgressBar

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `completed` | number | — | How much is done. |
| `total` | number | — | The amount that counts as complete. |
| `showFraction` | boolean | `true` | Show `completed/total` beside the bar. |
| `intent` | `"neutral"`, `"brand"`, `"danger"`, `"success"`, `"warning"`, or any a theme defines | `"brand"` | The fill's colour family. |
| `brand` | string | — | Name of a brand the theme defines, rendered as `data-brand`. |
| `label` | string | `"Progress"` | Accessible name for the progress bar. |
| `showLabel` | boolean | `false` | Show `label` above the bar, with the fraction beside it. |

## `@sixthshift/design-system/radio-button`

### RadioButton

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `checked` | boolean | `false` | Whether the radio button is selected |
| `onCheckedChange` | function | — | Callback when selection changes |
| `value` | string | `"on"` | Value submitted with form (defaults to "on") |
| `label` | `React.ReactNode` | — | Label rendered next to the radio button. |
| `labelClassName` | string | — | Classes applied to the wrapping element when `label` is provided |

**Keyboard**

- Space: select.

## `@sixthshift/design-system/radio-button-group`

### RadioButtonGroup

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `value` | string | — | Controlled selected value |
| `options` | `readonly RadioButtonGroupOption[]` | — | Available options |
| `onValueChange` | function | — | Called when selection changes |
| `orientation` | `"vertical"`, `"horizontal"` | `"vertical"` | Layout orientation |
| `appearance` | `"control"`, `"segmented"`, `"separate"` | `"control"` | How the options render: `control` (the default) is one `RadioButton` per option; `segmented` and `separate` are a row or column of buttons, joined or apart. |
| `name` | string | — | Input name for form submission |
| `disabled` | boolean | — | Disable all options |
| `onBlur` | function | — | Called when focus leaves the group entirely |

**Keyboard**

- One tab stop, on the checked option.
- ArrowRight / ArrowDown: select the next option; ArrowLeft / ArrowUp the previous, wrapping.
- Home / End: select the first / last option.
- Space: select the focused option.

## `@sixthshift/design-system/save-bar`

### SaveBar

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `open` | boolean | — | Whether there are unsaved changes. |
| `onSave` | function | — | Save the changes. |
| `onDiscard` | function | — | Throw the changes away and go back to what was saved. |
| `saving` | boolean | `false` | While saving: the Save button shows a spinner and both buttons wait. |
| `message` | `React.ReactNode` | `"You have unsaved changes"` | What the bar says. |
| `saveLabel` | string | `"Save"` | Defaults to "Save". |
| `discardLabel` | string | `"Discard"` | Defaults to "Discard". |

## `@sixthshift/design-system/search-input`

### SearchInput

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `size` | `"sm"`, `"md"`, `"lg"` | `"md"` | Height and type size, matching Button's sizes of the same name. |
| `onValueChange` | function | — | Called with the input's string value on every change. |
| `onClear` | function | — | Called when the clear button is pressed. |
| `clearLabel` | string | `"Clear search"` | Accessible name for the clear button — it is icon-only. |
| `onSubmit` | function | — | Enter pressed with no suggestion highlighted — the free-text commit. |
| `suggestions` | `readonly SearchInputSuggestion[]` | — | Rows for the dropdown, rendered as given — SearchInput never filters them. |
| `onSuggestionSelect` | function | — | A suggestion was picked. |
| `loading` | boolean | `false` | The caller is fetching suggestions. |
| `loadingMessage` | string | `"Loading…"` | Shown while `loading` and there are no rows yet. |
| `emptyMessage` | string | — | Shown when the field has text and `suggestions` is empty. |
| `suggestionsLabel` | string | `"Suggestions"` | Accessible name for the suggestions listbox. |

**Keyboard**

- Enter: submit the typed text, or with suggestions open, pick the highlighted one.
- ArrowDown / ArrowUp: move through suggestions; ArrowUp from the first returns to the typed text. ArrowDown reopens a closed list.
- Escape: close the suggestions.

## `@sixthshift/design-system/select`

### Select

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `options` | `readonly SelectOption<T>[]` | — | The options, each a `value` and a `label`. |
| `collapsed` | boolean | `false` | Abbreviate the trigger to the value's first letter, with the full value as its title, and stop it opening. |
| `disabled` | boolean | `false` | Disable the select. |
| `placeholder` | string | `"Select..."` | Shown when nothing is selected. |
| `searchable` | boolean | `false` | Add a search field that filters the options. |
| `clearable` | boolean | `false` | Add a button that clears the selection. |
| `showTick` | boolean | `false` | Show a tick at the end of the selected option's row. |
| `size` | `"sm"`, `"md"`, `"lg"` | `"md"` | Height and type size of the trigger, matching Button's sizes of the same name. |
| `name` | string | — | Input name for native form submission. |
| `form` | string | — | The `form` attribute for the hidden input(s), for a Select rendered outside its `<form>`. |
| `required` | boolean | `false` | Marks the combobox `aria-required`. |
| `mode` | `"multiple"`, `"single"` | — | Pick one value, or several. |
| `value` | `T` | — | The selected value, when controlled. |
| `defaultValue` | `T` | — | The starting value, when uncontrolled. |
| `onValueChange` | function, function | — | Called with the picked value. |

**Keyboard**

- ArrowDown, ArrowUp, Enter or Space on the trigger: open.
- ArrowDown / ArrowUp: move the highlight. Home / End: first / last option.
- Enter (or Space, when not `searchable`): choose the highlighted option.
- Typing a letter: jump to the next option that starts with it (when not `searchable`).
- Escape: close, and return focus to the trigger. Tab: close.

## `@sixthshift/design-system/separator`

### Separator

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `orientation` | `"vertical"`, `"horizontal"` | `"horizontal"` | Which way the line runs. |
| `decorative` | boolean | `true` | Hide it from screen readers. |

## `@sixthshift/design-system/sheet`

### Sheet

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `open` | boolean | — | Whether the sheet is open. |
| `onOpenChange` | function | — | Called when the sheet requests a state change (Esc, outside press, X button). |
| `side` | `"right"`, `"bottom"`, `"left"` | `"right"` | Which edge the sheet comes in from. |
| `size` | `"sm"`, `"md"`, `"lg"` | `"md"` | Width of a left or right sheet in the wide layout. |
| `dismissable` | boolean | `true` | When true (default), the user can dismiss the sheet: Escape closes it, and so does clicking outside if `dismissOnOutsidePress` is true. |
| `dismissOnOutsidePress` | boolean | `false` | When true, clicking outside the sheet closes it. |
| `closable` | boolean | — | When true, shows a close (X) button in the header |
| `brand` | string | — | Name of a brand the theme defines, rendered as `data-brand` on the sheet. |

**Keyboard**

- Escape: close, unless `dismissable` is false.
- Focus isn't trapped: Tab can leave for the page beside it.

### SheetBody

No props of its own.

### SheetFooter

No props of its own.

### SheetHeader

No props of its own.

## `@sixthshift/design-system/skeleton`

### Skeleton

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `circle` | boolean | `false` | A circle rather than a rounded block, as a stand-in for an Avatar. |

## `@sixthshift/design-system/slider`

### Slider

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `value` | number | — | The current value. |
| `defaultValue` | number | — | The starting value when uncontrolled. |
| `onValueChange` | function | — | Called with the new value as the user drags or presses a key. |
| `min` | number | `0` | The lowest value. |
| `max` | number | `100` | The highest value. |
| `step` | number | `1` | The distance between allowed values. |

**Keyboard**

- A native range input: the arrow keys, PageUp / PageDown, Home and End work as the browser does them.

## `@sixthshift/design-system/sparkline`

### Sparkline

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `data` | `number[]` | — | The values, oldest first. |
| `width` | number | `80` | Width, in pixels. |
| `height` | number | `24` | Height, in pixels. |
| `intent` | `"neutral"`, `"brand"`, `"danger"`, `"success"`, `"warning"`, or any a theme defines | `"brand"` | The line's colour family. |
| `fillArea` | boolean | `false` | Fill the area under the line. |
| `interpolation` | `"linear"`, `"monotone"`, `"stepBefore"`, `"stepAfter"` | `"monotone"` | How points are joined: `monotone` curves, or straight segments. |
| `strokeWidth` | number | `1.5` | Thickness of the line, in pixels. |

## `@sixthshift/design-system/spinner`

### Spinner

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `size` | `"sm"`, `"md"`, `"lg"`, `"xl"` | `"md"` | Diameter. |

## `@sixthshift/design-system/steps`

### Steps

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `steps` | `readonly StepItem[]` | — | The steps, in order. |
| `current` | number | — | Zero-based index of the step in progress. |
| `onStepClick` | function | — | Makes completed steps clickable, for going back in a wizard. |
| `orientation` | `"vertical"`, `"horizontal"` | `"horizontal"` | Layout direction. |

## `@sixthshift/design-system/switch`

### Switch

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `checked` | boolean | — | Controlled checked state |
| `onCheckedChange` | function | — | Called when checked state changes |
| `loading` | boolean | `false` | Shows a loading spinner in the thumb and prevents interaction |
| `value` | string | `"on"` | Value submitted with form (defaults to "on") |
| `label` | `React.ReactNode` | — | Label rendered next to the switch. |
| `labelClassName` | string | — | Classes applied to the wrapping element when `label` is provided |

**Keyboard**

- Space or Enter: flip.

## `@sixthshift/design-system/tabs`

### Tabs

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `items` | `TabItem[]` | — | Tab definitions |
| `value` | string | — | Controlled selected value |
| `defaultValue` | string | — | Default value for uncontrolled mode |
| `onValueChange` | function | — | Callback when selection changes |

**Keyboard**

- ArrowRight / ArrowLeft (ArrowDown / ArrowUp when vertical): select the next / previous tab, wrapping and skipping disabled ones.
- Home / End: first / last tab.

### TabsList

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `orientation` | `"vertical"`, `"horizontal"` | `"horizontal"` | Layout direction |

### TabsPanels

No props of its own.

## `@sixthshift/design-system/tag-chip`

### TagChip

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `tag` | string | — | The tag. |
| `onRemove` | function | — | When set, renders an × affordance. |
| `size` | `"sm"`, `"md"` | `"sm"` | `sm` (default) for rows; `md` for detail pages. |
| `shape` | `"pill"` | — | `pill` makes it fully round. |

## `@sixthshift/design-system/tag-input`

### TagInput

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `value` | `string[]` | — | The tags. |
| `onValueChange` | function | — | Called with the tags as they change. |
| `placeholder` | string | `"Add a tag…"` | Shown in the empty text field. |
| `id` | string | — | Id for the text field, so a `<label htmlFor>` can name it. |
| `size` | `"sm"`, `"md"`, `"lg"` | `"md"` | Minimum height and type size, matching Button's sizes of the same name. |
| `tagShape` | `"pill"` | — | The tags' corners, as `TagChip`'s `shape`. |
| `name` | string | — | Input name for native form submission. |
| `form` | string | — | The `form` attribute for the hidden inputs, for a TagInput rendered outside its `<form>`. |
| `aria-label` | string | — | Accessible name for the text field, when there is no `<label htmlFor={id}>`. |
| `aria-labelledby` | string | — | Id of the element that names the text field. |
| `aria-describedby` | string | — | Ids of the elements that describe the text field. |
| `aria-invalid` | `"true"`, `"false"`, `"grammar"`, `"spelling"`, boolean | — | Set by `FormField` on danger feedback: lands on the text input and turns the field's border red. |
| `aria-required` | `"true"`, `"false"`, boolean | — | Set by `FormField` when `required`; lands on the text input. |

**Keyboard**

- Enter or comma: add the typed tag.
- Backspace in an empty field: remove the last tag.

## `@sixthshift/design-system/text`

### Text

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `as` | `"span"`, `"p"`, `"div"`, `"label"`, `"code"`, `"h1"`, `"h2"`, `"h3"`, `"h4"`, `"h5"`, `"h6"` | `"span"` | Which element to render. |

## `@sixthshift/design-system/text-inline`

### TextInline

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `gap` | `"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"`, `"none"` | `"sm"` | Space between the fragments. |
| `align` | `"start"`, `"end"`, `"center"`, `"baseline"` | `"baseline"` | How the fragments line up across the row. |

## `@sixthshift/design-system/text-input`

### TextInput

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `type` | `"number"`, `"text"`, `"email"`, `"password"`, `"search"`, `"tel"`, `"url"`, `"date"`, `"time"`, `"file"` | `"text"` | The kind of entry, forwarded to the native input so each keeps the browser's own keyboard, validation and role. |
| `iconLeft` | `React.ReactNode` | — | An icon inside the field, at the start. |
| `iconRight` | `React.ReactNode` | — | An icon, or an icon button, inside the field at the end. |
| `size` | `"sm"`, `"md"`, `"lg"` | `"md"` | Height and type size, matching Button's sizes of the same name. |

## `@sixthshift/design-system/textarea`

### Textarea

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `size` | `"sm"`, `"md"`, `"lg"` | `"md"` | Type size and vertical padding, matching the other fields' sizes of the same name. |
| `autosize` | boolean | `false` | Grows the textarea to fit its content instead of scrolling internally. |

## `@sixthshift/design-system/time-picker`

### TimePicker

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `id` | string | — | Lands on the field itself: the segment group, or the input in `multiple` mode. |
| `aria-labelledby` | string | — | Names the field. |
| `aria-describedby` | string | — | FormField points it at its description and feedback lines. |
| `aria-invalid` | `"true"`, `"false"`, `"grammar"`, `"spelling"`, boolean | — | `true` draws the danger border and ring, the same as every field. |
| `aria-required` | `"true"`, `"false"`, boolean | — | Mark the field required for screen readers. |
| `value` | `ISOTime` | — | Controlled value |
| `defaultValue` | `ISOTime` | — | Default value for uncontrolled mode |
| `onValueChange` | function | — | Called when time changes. |
| `format` | `"HH:mm"`, `"HH:mm:ss"` | `"HH:mm"` | Time format for the value (affects seconds visibility) |
| `clockFormat` | `"12h"`, `"24h"` | — | 12-hour or 24-hour time, by default the locale's clock: `12h` under `en-US`. |
| `minuteStep` | `1`, `5`, `10`, `15`, `30` | `1` | Minute step interval (default: 1) |
| `minTime` | `ISOTime` | — | Earliest selectable time, inclusive |
| `maxTime` | `ISOTime` | — | Latest selectable time, inclusive |
| `presets` | `TimePresetOption[]` | — | Preset options (shown in sidebar) |
| `name` | string | — | Input name for form submission |
| `isDisabled` | boolean | `false` | Whether the picker is disabled |
| `size` | `"sm"`, `"md"`, `"lg"` | `"md"` | Height and type size of the field, matching Button's sizes of the same name. |

**Keyboard**

- Digits type into the focused segment and roll on to the next; `/`, `-` or `.` moves on early.
- ArrowLeft / ArrowRight: move between segments.
- Backspace: remove one digit; on an empty segment, step back to the previous one.
- Alt+ArrowDown: open the popup and move focus into it.
- Enter: apply what's open.
- Escape: close the popup.
- ArrowUp / ArrowDown on AM/PM: switch it.

## `@sixthshift/design-system/toast`

### Toast

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `brand` | string | — | Name of a brand the theme defines, rendered as `data-brand`. |
| `title` | `React.ReactNode` | — | Simple API: Optional title displayed above children |
| `intent` | `"neutral"`, `"brand"`, `"danger"`, `"success"`, `"warning"`, or any a theme defines | `"neutral"` | What it reports. |
| `icon` | `React.ReactNode` | — | Simple API: Optional icon displayed on the left |
| `onClose` | function | — | Called when toast closes (after exit animation) |
| `action` | string | — | Optional action button label |
| `onAction` | function | — | Called when action button is clicked |
| `root` | `FloatingPortalProps["root"]` | — | Portal root element (default: document.body) |
| `open` | boolean | `true` | Set to `false` to play the exit animation and then call `onClose`. |
| `standalone` | boolean | `true` | Whether Toast should render in a portal and position itself. |

## `@sixthshift/design-system/toggle`

### Toggle

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `size` | `"xs"`, `"sm"`, `"md"`, `"lg"`, `"xl"` | `"md"` | Height, matching Button's sizes. |
| `variant` | `"solid"`, `"outline"`, `"ghost"`, or any a theme defines | `"solid"` | How it's drawn: `solid`, `outline` or `ghost`. |
| `intent` | `"neutral"`, `"brand"`, `"danger"`, `"success"`, `"warning"`, or any a theme defines | `"neutral"` | What it means when pressed. |
| `brand` | string | — | Name of a brand the theme defines, rendered as `data-brand`. |
| `iconOnly` | boolean | `false` | Square the toggle at its current size, for an icon with no label. |
| `pressed` | boolean | — | Controlled pressed state |
| `defaultPressed` | boolean | `false` | Default pressed state for uncontrolled mode |
| `onPressedChange` | function | — | Called when pressed state changes |

**Keyboard**

- Enter or Space: press or release.

## `@sixthshift/design-system/toggle-group`

### ToggleGroup

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `options` | `readonly ToggleGroupOption[]` | — | Available options |
| `appearance` | `"segmented"`, `"separate"` | `"segmented"` | Visual appearance |
| `orientation` | `"vertical"`, `"horizontal"` | `"horizontal"` | Layout orientation |
| `variant` | `"solid"`, `"outline"`, `"ghost"`, or any a theme defines | `"solid"` | The items' treatment. |
| `intent` | `"neutral"`, `"brand"`, `"danger"`, `"success"`, `"warning"`, or any a theme defines | `"neutral"` | Colour intent — widened, so a consumer-defined intent reaches the group. |
| `brand` | string | — | Name of a brand the theme defines. |
| `size` | `"xs"`, `"sm"`, `"md"`, `"lg"` | `"md"` | Item size (xl excluded — too large for grouped toggles) |
| `iconOnly` | boolean | `false` | Square every item at the current size, for icon-only options |
| `disabled` | boolean | — | Disable all options |
| `name` | string | — | Input name for native form submission. |
| `form` | string | — | The `form` attribute for the hidden input(s), for a group rendered outside its `<form>`. |
| `type` | `"multiple"`, `"single"` | — | One option at a time (radio buttons), or several (toggles). |
| `value` | `string` | — | Controlled selected value Controlled selected values |
| `onValueChange` | function, function | — | Called when selection changes |

**Keyboard**

- `type="single"`: one tab stop, on the selected option (or the first). ArrowRight / ArrowDown and ArrowLeft / ArrowUp move the selection, wrapping; Home and End jump to the ends.
- `type="multiple"`: each option is a tab stop; Enter or Space toggles it.

## `@sixthshift/design-system/tooltip`

### Tooltip

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `open` | boolean | — | Controlled open state |
| `onOpenChange` | function | — | Callback when open state changes |
| `placement` | `"top"`, `"right"`, `"bottom"`, `"left"`, `"top-start"`, `"top-end"`, `"right-start"`, `"right-end"`, `"bottom-start"`, `"bottom-end"`, `"left-start"`, `"left-end"` | `"top"` | Placement of the tooltip relative to trigger |
| `delayShow` | number | `300` | Delay before showing tooltip (ms) |
| `delayHide` | number | `0` | Delay before hiding tooltip (ms) |
| `offsetPx` | number | `8` | Offset from the trigger in pixels |

**Keyboard**

- Shows while its trigger has keyboard focus.
- Escape: hide.

### TooltipBody

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `brand` | string | — | Name of a brand the theme defines, rendered as `data-brand`. |

### TooltipTrigger

| Prop | Accepts | Default | |
| --- | --- | --- | --- |
| `asChild` | boolean | `false` | Render as child element |
