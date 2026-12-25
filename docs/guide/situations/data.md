# Data

Showing collections, records and numbers: tables, lists, cards and charts.

## Rules

- **Choose by how people use the items**: compared by column, a table;
  recognised at a glance, cards; worked through one by one, a list beside the
  item.
- **A table for many rows; pages or "Load more" past about fifty.** Don't render
  a thousand rows.
- **Every list handles empty, loading and filtered-to-nothing.** See
  [States](states.md).
- **Name every control inside a row for its row** ("Actions for Jordan Lee"),
  since a screen reader hears one cell at a time.
- **The common change is in the row; the rare ones are in a ⋯ menu**, with the
  destructive one last.
- **A chart only when the shape matters.** One number is a stat, not a chart.
- **Colour in charts means something** (`intent`), and never carries meaning
  alone: label the series, or the bars.

## Choosing

| Items | Use |
| --- | --- |
| Many, compared by column, sortable | `DataTable` in a `Card` |
| Tens, recognised by a picture or a name | A grid of cards |
| Worked through one after another (triage, an inbox) | A list beside the selected item (split view) |
| One record's facts | `DataList` (label and value pairs) |
| A short list of simple things | A plain list in a `Card`, rows divided by `divide-y`; `padding="none"` if the rows reach the edge |

The [List and detail patterns](../../../src/stories/patterns/records/Guide.mdx)
show each, with its empty, loading and detail states.

## Tables

`DataTable` takes `rows` and `columns`; each column's `cell` renders one row's
content, including any badge or button. A column with `sortValue` gets a sort
button in its header (ascending, descending, off).

```tsx
<Card>
  <DataTable
    caption="Projects"
    rows={projects}
    getRowId={(p) => p.id}
    columns={[
      { id: "name", header: "Project", cell: (p) => <a href={`/projects/${p.id}`}>{p.name}</a> },
      { id: "status", header: "Status", cell: (p) => <Badge intent={statusIntent(p)}>{p.status}</Badge> },
      { id: "updated", header: "Updated", sortValue: (p) => p.updatedAt, cell: (p) => formatRecency(p.updatedAt) },
    ]}
  />
</Card>
```

- **Give it a `caption`**: it names the table for screen readers, visible or not.
- **The first column identifies the row**, and links to it when the row has a page of its own.
- **Numbers align to the end** (`align: "end"`), and use the same unit and
  precision down the column.
- **Row actions**: one inline control for the common change (a role `Select`);
  everything else in a `DropdownMenu` behind a ⋯ button.
- **Bulk actions** appear once rows are selected, above the table, saying how
  many are selected.
- **Paging**: `Pagination` below the table for numbered pages; a "Load more"
  button for feeds.
- **On a phone**, keep the identifying column and the one that matters most, and
  give the rest `hideWhenNarrow`. What still doesn't fit scrolls inside the
  table's card, not the page.

## Record facts

`DataList` lays out label and value pairs, with labels in one column. Use it on
a detail page or in a sheet. `dividers` puts a rule between items; an item can
carry an action at the end ("Change").

## Status

- A word, not a dot: `Badge` with an `intent` and the status as its text.
- Use the same intent for the same status everywhere (failed is always
  `danger`).
- A count beside a label (tabs, filters) is a `Badge` or the tab's `badge`.

## Charts

| Shows | Use |
| --- | --- |
| A value over time, one or several series | `LineChart` |
| Values compared across categories | `BarChart` (horizontal bars) |
| A trend inside a row or a stat card, no axes | `Sparkline` |
| Progress toward a total | `ProgressBar` |

- **Lead with the number**: a stat card says the value and the change in words
  ("+12% from last week"); the chart is supporting.
- **Name each series** in a legend or a label; colour alone isn't enough.
- **Give a series an `intent` when its colour means something** (errors as
  `danger`). Otherwise leave it out, and the charts cycle through the
  categorical colours in a fixed order, the same across all three charts.
- **Empty data says so** in place of the chart; don't draw empty axes.
- **Label `ProgressBar`** with what's progressing when there's more than one on
  a page.

The [Dashboards patterns](../../../src/stories/patterns/dashboards/Guide.mdx)
show stat cards, charts and a date range together.
