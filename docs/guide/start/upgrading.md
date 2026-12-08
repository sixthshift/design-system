# Upgrading

## Rules

- **Read the Breaking section of every minor release you cross.** Below 1.0, a
  breaking change bumps the minor version (0.12 → 0.13), not the major.
- The changelog ships in the package: `CHANGELOG.md`, next to this `docs/`
  folder. Each entry is generated from the commits in that release.
- Component props, import paths and token names are public API. A rename of
  any of them is listed as breaking.
- A release with no Breaking section needs no changes on your side.

## Doing an upgrade

1. Read the Breaking entries between your version and the new one.
2. Upgrade, then run your type check. Renamed props, types and import paths
   fail there.
3. Search your CSS for any component tokens the changelog renames
   (`--input-*` → `--text-input-*`, say). CSS variables fail silently: the old
   name simply stops matching.

## Releases before 0.13

These aren't in the changelog. One change from that time still affects old
code: since 0.3, the date and time pickers take and return ISO strings, not
`Temporal` objects.

```tsx
// before
<DatePicker value={Temporal.PlainDate.from(dueDate)} onChange={(d) => save(d?.toString())} />

// after
<DatePicker value={dueDate} onValueChange={(d) => save(d)} />
```
