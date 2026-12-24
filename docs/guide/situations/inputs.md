# Inputs

Which control to use for a field. How the field is labelled, checked and
submitted is in [Forms](forms.md).

## Rules

- **Show the options when there are few.** Five or fewer: radio buttons, all
  visible. More: a `Select`.
- **A switch acts now; a checkbox waits for Save.** Use `Switch` for a setting
  that takes effect the moment it flips, `Checkbox` for a choice submitted with
  a form.
- **Use the control that matches the value**: a number stepper for whole
  numbers, a date picker for dates, never free text for either.
- **Every control has a label**, from `FormField` or `aria-label`, even when
  the design shows none.
- **Dates and times are ISO strings** in and out of every picker.

## Choosing

### Text

| The value is | Use |
| --- | --- |
| One line of text | `TextInput`, with the right `type` (`email`, `url`, `tel`, `password`) |
| Several lines | `Textarea`; `autosize` to grow with the content |
| A search, optionally with suggestions as people type | `SearchInput`; pass `suggestions` for a combobox |
| Several short tags | `TagInput` (Enter or comma adds one) |
| Formatted long text | `Textarea` with a preview; the library has no rich-text editor |

### One choice from a set

| Options | Use |
| --- | --- |
| Up to about five, and seeing them helps choose | `RadioButtonGroup` |
| Two to four short ones, in a compact row | `RadioButtonGroup appearance="segmented"` |
| Many, or long | `Select`; add `searchable` past about ten, `showTick` to tick the current one |
| A view or mode that applies immediately (List/Grid, Day/Week) | `ToggleGroup type="single"` |

### Several choices

| Options | Use |
| --- | --- |
| A few, all visible | `CheckboxGroup` |
| Many | `Select mode="multiple"` |
| Toolbar toggles that apply immediately (bold, italic) | `ToggleGroup type="multiple"`, or one `Toggle` each |

### Yes or no

| It takes effect | Use |
| --- | --- |
| Now, on its own | `Switch` (`loading` while saving) |
| When the form is submitted | `Checkbox` |
| For "all of these", with some selected | `Checkbox` with `checked="indeterminate"` |

### Numbers

| The value is | Use |
| --- | --- |
| A whole number, usually small (quantity, guests) | `NumberStepper` |
| A point on a range where roughly is fine (volume, a limit) | `Slider`, with the number shown beside it if it matters exactly |
| An exact number of any size (an amount, an ID) | `TextInput type="number"` or plain text with validation |

### Dates and times

| The value is | Use |
| --- | --- |
| A date | `DatePicker` |
| Several separate dates | `DatePicker mode="multiple"` |
| A date range, with presets like "Last 7 days" | `DateRangePicker` |
| A time of day | `TimePicker` |
| A moment (date and time) | `DateTimePicker` |
| A range of moments | `DateTimeRangePicker` |
| A date, with the calendar always open | `Calendar` |

A single date, a time or a date and time can be typed straight through as well
as picked: `152026` is January 5th 2026, in the default month-day-year order
(`segmentOrder` changes it). Ranges and multiple dates are picked, not typed. Values are ISO strings:
`"2026-08-26"`, `"09:30:00"`, `"2026-08-26T00:30:00Z"`.
[Dates and times](../writing/dates-and-times.md) covers formatting them for
display.

Disable dates declaratively: `disabled={{ dayOfWeek: ["sat", "sun"] }}`, or
`disabled={[{ before: "2026-01-01" }, "2026-12-25"]}`.

### Files

`FileDropzone`: a drop target that is also a button opening the file picker.
`accept` and `multiple` work as on a native file input. Show what was added
below it, with a way to remove each.

## Sizes

Fields take `size` `sm`, `md` (default) or `lg`, matching the button heights of
the same name, so a field and its button line up. Use `sm` in tables and dense
toolbars, `lg` on sign-in and other single-purpose pages.

## The patterns

- [Forms](../../../src/stories/patterns/forms/Guide.mdx) uses most of these in
  context.
- [Settings](../../../src/stories/patterns/settings/Guide.mdx): switches that
  save on their own, and fields that save together.
