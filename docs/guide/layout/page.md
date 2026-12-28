# The page

How a page is put together: the layers it's built from, its column, and who
pads what.

## Rules

- **Start from a pattern.** The [patterns](../../../src/stories/patterns/Overview.mdx)
  are whole pages built from the library. Copy the closest one and adapt it.
- **A page is one centred column**: `mx-auto flex max-w-… flex-col gap-6`.
  Width and gap are its only settings.
- **The page never pads itself.** Your app layout's `<main>` pads once, for
  every page; a page that adds `p-*` pads twice.
- **Each layer uses only the layer below it.** Pages use their own parts; parts
  use your rows and the library; nothing in your app styles raw tokens where a
  component would do.
- **Inline it until the third time.** Extract a shared piece when the same
  shape appears in three places, not before.

## The column

| Width | For |
| --- | --- |
| `max-w-2xl` to `max-w-3xl` | Reading: articles, forms, settings. Lines stay a comfortable length. |
| `max-w-5xl` | Comparing across: tables, card grids, dashboards |
| `max-w-6xl` | Pages with columns of their own: a list beside its item, a page tree beside a page. Each inner column sets its own reading width. |

`gap-6` between the page's blocks is the norm; pages that stack large
composed sections use `gap-8`.

## Who pads

Your app layout's `<main>` pads every page, once:

- Wide screens: `p-6` or more. The patterns' app frame uses `p-10`.
- Phones: `p-4`, plus room for anything fixed to the bottom of the screen,
  such as a tab bar.

A page that looks unpadded on its own isn't: viewed inside the layout, it has
the layout's padding. A deliberately full-bleed section cancels the padding
with negative margins; that's a different thing from padding twice.

## Actions that stay in reach

When a page is longer than the screen, `ActionBar` keeps its main action at the
bottom while people scroll: a total and Checkout, Back and Next, Approve and
Reject. Put it last on the page.

```tsx
<ActionBar aria-label="Checkout" message="Total $84.00">
  <Button intent="brand">Checkout</Button>
</ActionBar>
```

- **On a page that fits the screen**, put the buttons at the end of the content.
- **A bar that's always there is `docked`**, the default: a strip along the
  bottom edge. **One that comes and goes is `variant="floating"`**: a card over
  the page, for unsaved changes or "3 selected".
- **One bar at a time.** Two would cover too much of a phone.
- **For unsaved changes**, it appears on the first edit: see
  [Forms](../situations/forms.md#saving-a-page-of-settings).

## The layers

```
Your pages      one per route
Your page parts used by one page only
Your rows       one of your app's things, drawn once (ProjectRow, InvoiceCard)
Library         components: Card, DataTable, Modal, Button, Heading…
Tokens          bg-bg-normal, text-fg-subtle, gap-4
```

A layer uses the layer below and never the one above. In practice:

- **A page reads like a sentence**: header, content, overlays. More than about
  fifty lines of layout means it has parts that should be pulled out.
- **A page part** (`ProjectsHeader`, say) belongs to one page and lives next to
  it. When a second page needs it, move it to the feature it belongs to.
- **A row** draws one of your app's things in one density. It's built from
  library components, not raw tokens.
- **The library** knows nothing about your app's things. Filtering projects is
  your logic, in your page part, around a library component.

```tsx
// ProjectsPage.tsx
<div className="mx-auto flex max-w-5xl flex-col gap-6">
  <ProjectsHeader />              {/* page part */}
  <Card>                          {/* library */}
    <DataTable rows={projects} columns={columns} getRowId={(p) => p.id} />
  </Card>
</div>
```

## Mistakes to avoid

- **Skipping a layer.** A page that draws a container with
  `bg-bg-surface border p-4 rounded-xl` instead of using `Card` drifts from
  every other container.
- **Your app inside the library's layer.** A generic-looking component that
  imports your app's types is a page part, not a reusable component.
- **A wrapper with no logic.** `ProjectCardWrapper` that only renders
  `<Card><ProjectRow /></Card>` should be inlined.
