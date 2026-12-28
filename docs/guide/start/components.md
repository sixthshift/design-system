# Components

## Rules

- **Use a component before writing your own.** The table below says which one
  does what.
- **Set appearance with `variant` and `intent`, never with colour classes.**
  `variant` is how it looks; `intent` is what it means.
- **A destructive action is `intent="danger"`**, not a red variant.
- **The main action on a screen is `intent="brand"`.** Leaving `intent` off
  gives `neutral`, a grey that means nothing in particular.
- **Don't wrap a component just to fix its props.** A `PrimaryButton` that
  renders `<Button intent="brand">` adds a name and nothing else.
- **Each component's props, values and defaults** are in
  [the component reference](../reference/components.md). This doc covers what
  they share.

## The shared API

### `variant` and `intent`

```tsx
<Button variant="solid" intent="brand">Publish</Button>
<Button variant="outline" intent="danger">Delete Project</Button>
<Badge variant="soft" intent="warning">Pending</Badge>
```

| Prop | Values | Default |
| --- | --- | --- |
| `variant` on `Button`, `Toggle`, `ToggleGroup` | `solid`, `outline`, `ghost` | `solid` |
| `variant` on `Badge` | `solid`, `soft`, `outline` | `solid` |
| `intent` | `neutral`, `brand`, `success`, `warning`, `danger` | `neutral` |
| `shape` on `Badge`, `TagChip` | `pill` | the theme's corners |

`Message`, `ProgressBar` and the charts take `intent` too. A link-styled action
is `<Button inline>`: no box, `intent` colours the text.

### `size`

Buttons and fields share one height scale, so a button lines up with the field
beside it:

| `size` | Height | For |
| --- | --- | --- |
| `xs` | 28px | Inline actions in dense UI |
| `sm` | 32px | Table rows, compact toolbars |
| `md` | 36px | The default |
| `lg` | 40px | A page's main action, sign-in forms |
| `xl` | 48px | Hero actions on marketing-style pages |

Fields (`TextInput`, `Select`, `SearchInput`) take `sm`, `md` and `lg`. An
icon-only button keeps its size and adds `iconOnly`, plus an `aria-label`.

### `asChild`

Renders the component's styling on your element instead of its own, for a
router link styled as a button:

```tsx
<Button asChild intent="brand">
  <Link to="/projects/new">New Project</Link>
</Button>
```

### Values, not events

Controls report values, not events: `onValueChange(value)`,
`onCheckedChange(checked)`, `onOpenChange(open)`. Most can be controlled
(`value`) or left to themselves (`defaultValue`). Dates and times are ISO
strings (see [Dates and times](../writing/dates-and-times.md)).

### Three shapes

| Shape | Looks like | Used when |
| --- | --- | --- |
| Data props | `<Tabs items={…} />`, `<Select options={…} />`, `<DataTable rows={…} columns={…} />` | The parts repeat and are the same kind of thing |
| Sub-components | `<Modal.Header>`, `<Popover.Trigger>`, `<Card.Section>` | Each part is different and holds its own content |
| Plain props | `<Card title="…" headerAction={…}>` | The part is a setting, not content |

## Mistakes the types allow

The axes accept any string, so a theme can add its own values without a
release. The cost is that some mistakes compile. These must not appear:

| Must not | Because | Instead |
| --- | --- | --- |
| `variant="soft"` on `Button` or `Toggle` | `soft` is Badge's. An unknown variant renders with no treatment: plain text on nothing. | `outline` or `ghost` |
| `intent="info"`, `"primary"`, `"accent"` | No such intent. An unknown intent renders as `neutral`. | `neutral` for information, `brand` for the main action |
| `iconOnly` without `aria-label` | A screen reader announces just "button". Warns in development. | `aria-label="What it does"` |
| `variant` with `inline` | `inline` drops the button's box, so `variant` is ignored. | `inline` and `intent` only |
| More than one `intent="brand"` button in one dialog footer or form | Brand marks the one main action. | The others `ghost` or `outline` and `neutral` |
| `Modal` with `dismissable={false}`, no `closable`, and no button that closes it | Nothing can close it. | A footer action that closes, or `closable` |
| `size` on a `Sheet` with `side="bottom"` | A bottom sheet is always full width; `size` is ignored. | Leave it off |
| Anything clickable inside a `Tooltip` | Tooltips close when the pointer leaves and never take focus. | `Popover`, or `HoverCard` for a preview |
| `Message intent="danger"` for news that isn't an error | `danger` interrupts a screen reader mid-sentence. | `neutral`, `warning` or `success` |
| `onClick` on a `Card` that holds links or buttons | It makes the card a button, and a control inside a button is unreachable to a screen reader. | `hoverable`, which only looks clickable, and a link inside |
| A `Card.Section` in a `Card` without `padding="none"` | Both pad, so the section is inset twice and its tint stops short of the edge. | `padding="none"` on the card |
| A `Badge` with no text (a coloured dot alone) | Colour alone carries no meaning to many people. | The status as a word |
| A `Slider` with no label | It has no visible label or value of its own. | Wrap it in `FormField`; show the number if it matters exactly |

## Which component for what

### Actions

| Need | Use |
| --- | --- |
| Something the user does | `Button` |
| A link that reads as text | `Button inline` |
| An on/off button in a toolbar (bold, pin) | `Toggle` |
| A menu of actions behind a button (a row's ⋯) | `DropdownMenu` |

### Text

| Need | Use |
| --- | --- |
| Page and section titles | `Heading` (`as="h1"`…) |
| Normal text | `Body` |
| Secondary text | `Muted` |
| A lead paragraph under a title | `Lead` |
| Small metadata | `Caption` |
| Inline code | `Code` |
| Several inline bits in a row with even spacing | `TextInline` |
| Markdown from a user or an assistant | `Markdown` (short content; needs `react-markdown`) |

[Hierarchy](../layout/hierarchy.md#the-type-ramp) has the full ramp.

### Inputs

See [Inputs](../situations/inputs.md) for choosing between them: `TextInput`,
`Textarea`, `Select`, `SearchInput`, `Checkbox`, `CheckboxGroup`, `Switch`,
`RadioButtonGroup`, `ToggleGroup`, `NumberStepper`, `Slider`, `TagInput`,
the date and time pickers, `FileDropzone`. Wrap each in `FormField`.

### Showing things

| Need | Use |
| --- | --- |
| A container for data | `Card` |
| Many rows compared by column | `DataTable` |
| One record's facts (label: value) | `DataList` |
| A status, a category, a count | `Badge` |
| A removable tag | `TagChip` |
| A person | `Avatar` |
| Numbers over time, or by category | `LineChart`, `BarChart`; `Sparkline` for a trend inside a row |
| Progress toward a total | `ProgressBar` |
| Where someone is in a fixed sequence | `Steps` |
| Sections that open and close (FAQs, long settings) | `Accordion` |
| Product photos | `ImageGallery` |
| A dividing line | `Separator` |
| Actions that stay in reach on a long page | `ActionBar` |

[Data](../situations/data.md) covers tables, lists and charts.

### Navigation

`NavList`, `Breadcrumb`, `Tabs`, `Pagination`. See
[Navigation](../layout/navigation.md).

### Overlays and feedback

`Modal`, `ConfirmModal`, `Sheet`, `Popover`, `Tooltip`, `HoverCard`,
`DropdownMenu`: see [Overlays](../situations/overlays.md). `Toast`, `Message`,
`Spinner`, `Skeleton`: see [Feedback](../situations/feedback.md) and
[States](../situations/states.md).
