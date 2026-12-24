# Hierarchy

How a page says what matters, what belongs together, and what is data rather
than chrome, without labels to say so.

## Rules

- **Use the quietest tool that works**: whitespace, then type, then surfaces,
  then colour.
- **Two surface levels, never three**: the page, and cards on it.
- **Cards hold data; the page holds chrome.** Titles, search, filters and
  navigation sit on the page. Lists, tables and records sit in cards.
- **Importance is a step on the type ramp**, not a custom size or weight.
- **Colour is for the main action and for state.** Not for emphasis or
  decoration.
- **One density per page.** A page that needs two is two pages.

## Which tool for what

| To say | Use |
| --- | --- |
| "These belong together" | Whitespace: proximity and alignment |
| "This matters more than that" | Type: a higher step on the ramp |
| "This is the data" | A surface: put it in a `Card` |
| "This is urgent, done or broken" | Colour: an `intent` |
| "This changed because of that" | [Motion](../situations/motion.md) |

## Surfaces

| Level | Is | Holds |
| --- | --- | --- |
| Page | `bg-bg-normal` | Chrome: titles, summary lines, search, filters, actions, navigation |
| Card | `Card` | Data: lists, tables, records, grouped content |

`Card` with no `variant` is outlined and flat: a border, the surface fill and
no shadow. That's right on a white page, which is the default. On a grey page
(`bg-bg-subtle`), use `variant="elevated"`: tonal contrast and a shadow
together lift it. Shadow alone on white reads as an accident; contrast alone
reads as a section, not a surface.

`variant="placeholder"` marks an empty slot where a card will go. Overlays
(`Modal`, `Sheet`, `Popover`, `HoverCard`) bring their own surface and text
colour; don't build one, and don't colour plain text inside them.

A part that runs the card's full width (an image, a table, a tinted band)
needs `padding="none"`. Pad the other parts with `Card.Section`; give a
section an `intent` when the band means something, such as `warning` for "this
is out of date":

```tsx
<Card padding="none">
  <Card.Section>…</Card.Section>
  <Card.Section intent="warning">Out of date. Tailor it again.</Card.Section>
</Card>
```

The test for what goes in a card: remove it. If the page still works, it was
chrome and belongs on the page. If nothing is left to look at, it was data.

## The type ramp

| Component | Is | For |
| --- | --- | --- |
| `Display` | Bold, 3xl | A marketing-style hero only; not in app pages |
| `Heading` | Semibold, sized by level (`as="h1"` 4xl … `h6` base) | Page and section titles. Set the level for structure, the size follows. |
| `Lead` | Subtle, lg | The one sentence under a page title |
| `Subtitle` | Subtle | Supporting context under a heading |
| `Body` | Normal, sm | Content |
| `Emphasis` | Medium weight | Emphasis within body text; a row's title |
| `Label` | Medium weight, sm | A label for a value or control |
| `Muted` | Subtle, sm | Secondary information |
| `Caption` | Subtle, xs | Metadata |
| `SectionTitle` | Subtle, sm, small capitals | A label over a group of items |
| `Mono`, `Timestamp` | Monospace, subtle | IDs, values, times in a log |
| `Code` | Monospace on a tint | Inline code |

Never resize or reweight text with classes. When it needs to stand out more,
move it to a higher step of the ramp.

## Colour

- **`brand`** marks the main action on a screen. One per screen is typical.
- **`success`, `warning`, `danger`** mark state: done, needs attention,
  broken or destructive.
- **Neutrals carry everything else**: `fg-strong`, `fg-normal`, `fg-subtle`
  for text; `border-strong`, `border-normal`, `border-subtle` for lines.

Colour never shows containment (that's a surface) or importance (that's
type). And never colour alone: say it in words or a mark too.

## Density

Each page picks one of three densities.

| Density | For | Feels | Rows per screen |
| --- | --- | --- | --- |
| **Read** | One thing in focus: a detail page, a form, an article, a dialog | Spacious | 5–10 elements |
| **Scan** | Moving through items, stopping at some: lists, dashboards, an inbox | Medium | 15–25 rows |
| **Browse** | Finding one item: a directory, search results, A–Z | Dense | 25–40 rows |

| | Read | Scan | Browse |
| --- | --- | --- | --- |
| `Card` size | `lg` | `md` | `sm` or `md` |
| Row padding | `py-2` or more | `px-2 py-1.5` to `py-2` | `px-2 py-1` |
| Gap between blocks | `gap-6` to `gap-8` | `gap-4` | none between rows |
| Text | Body, relaxed line height | Body | `text-sm` or `text-xs`, tight line height |

**Choosing**: is the person reading (Read), finding (Browse), or both (Scan)?
When unsure, pick the less dense one; a lighter page reads better than a
crammed one.

**When a page needs two**, it has two jobs. Split it into two pages, or keep
the list in its density and open an item in a `Sheet` or `Modal` in Read
density.

## Examples

- **A list page**: title, summary line, search and New button on the page; one
  `Card` holding the table. Scan density. See
  [List and detail](../../../src/stories/patterns/records/Guide.mdx).
- **A detail page**: title and actions on the page; facts in a `DataList`
  inside a `Card`, tabs for the rest. Read density.
- **A dashboard**: stat cards and charts, each in its own `Card`. Scan density.
  See [Dashboards](../../../src/stories/patterns/dashboards/Guide.mdx).
