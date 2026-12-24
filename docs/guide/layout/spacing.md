# Spacing

## Rules

- **Use the scale below and nothing between.** A value off the scale is
  usually an off-by-one that `4` or `6` fixes.
- **At most three distinct gaps on one page**: within a row, between rows, and
  between the page's blocks. A fourth means two rhythms are mixed.
- **Don't pad twice.** Rows inside a card don't add horizontal padding to match
  the card's edge; the card already has it. A page doesn't pad inside `<main>`.
- **Let components space themselves.** Buttons, badges, fields and cards carry
  their own padding; set it with their `size`, not with classes.

## The scale

Tailwind's 4px scale, of which these steps are used:

| Step | Pixels | For |
| --- | --- | --- |
| `1` | 4px | Nudges: an icon against text inside a tag |
| `2` | 8px | Tight groups: an icon and its label, chip contents |
| `3` | 12px | Inside a row: avatar to name, name to metadata |
| `4` | 16px | Between rows in a list; between blocks inside a card |
| `5` | 20px | Between fields in a form |
| `6` | 24px | Between a page's blocks; padding on a roomy card |
| `8` | 32px | Between distinct regions of a page |
| `10` | 40px | Page padding on wide screens; between a page's columns |
| `12` | 48px | Between unrelated areas on a long page |
| `16` | 64px | Top-of-page space on a landing-style page only |

## Padding

| Container | Padding |
| --- | --- |
| `Card` | Set by its `size`: `sm` 12px, `md` 16px (the default), `lg` 24px |
| `Card.Section`, in a `Card padding="none"` | The card's `size`, the same steps |
| `Modal` header, body and footer | 24px, built in |
| Your app's `<main>` | See [The page](page.md#who-pads) |
| Compact row (a directory) | `px-2 py-1.5` |
| Standard row (name, status, metadata) | `px-2 py-2` |
| Rich row (avatar, two lines) | `px-3 py-3` |

## Gaps

- **Within a row**: icon to text `gap-2`; leading avatar or image to content
  `gap-3`; between a row's sections `gap-3` or `gap-4`.
- **Between rows**: none in a dense list, relying on row padding; `gap-4` in a
  card grid.
- **Inside a card**: `gap-4` between related blocks.
- **Between a page's blocks**: `gap-6`; between unrelated cards `gap-6` or
  `gap-8`.

## Groups without dividers

To split a list into groups (active, needs review, done), leave a larger gap
between groups and none inside them. The whitespace marks the break; no rule
line, no heading needed.

```tsx
<div className="flex flex-col gap-6">
  {groups.map((group) => (
    <div key={group.id} className="flex flex-col">
      {group.items.map((item) => <ProjectRow key={item.id} project={item} />)}
    </div>
  ))}
</div>
```

## When a value doesn't fit

Try the nearest step first; most "slightly tighter" needs are one step down
(`gap-4` to `gap-3`), not a half step. If a page seems to need a fourth gap
size, rethink the grouping instead. If an off-scale value is truly needed,
leave a comment saying why.
