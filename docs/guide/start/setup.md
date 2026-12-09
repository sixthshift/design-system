# Setup

## Rules

- Tailwind 4 is required. React 18 or 19.
- Import the theme once, after Tailwind, and add the `@source` line.
- Import components from their own path (`@sixthshift/design-system/button`).
  There is no root import.
- Install an optional peer only when you import the component that needs it.

## Install

```bash
npm install @sixthshift/design-system
```

```css
/* your CSS entry */
@import "tailwindcss";
@import "@sixthshift/design-system/themes/linen.css";
@source "../node_modules/@sixthshift/design-system";
```

```tsx
import { Button } from "@sixthshift/design-system/button";
```

**The `@source` line is required.** Tailwind never scans `node_modules` on its
own, so without it none of the library's classes are generated and every
component renders unstyled. It's a file path relative to the CSS file, not a
package name: adjust the `../` to where your CSS lives. In a monorepo with
hoisted dependencies that's often `../../node_modules/…`.

Importing the theme changes some of Tailwind's defaults across your whole
app: the colour palette, radius and shadow scales, and what `dark:` means.
[Theming](theming.md#what-the-theme-changes-in-your-app) lists them.

## Import paths

Every component has its own path, named in kebab case: `/button`,
`/text-input`, `/date-picker`, `/data-table`. A few paths hold more than one
thing:

| Path | Holds |
| --- | --- |
| `/overlay` | `OverlayProvider`, `useModal`, `useToast`, `toast` |
| `/hooks` | `useTheme`, `useLocalStorage`, `useDeviceFormFactor` and others |
| `/date-time` | Date formatting and ISO date helpers (see [Dates and times](../writing/dates-and-times.md)) |
| `/utils` | `cn`, for merging class names |
| `/format` | `formatBytes`, `formatUptime` |

The full list is the `exports` map in the package's `package.json`.

- **Module resolution** must be `bundler`, `node16` or `nodenext` in your
  `tsconfig.json`. The older `node` setting ignores the `exports` map and fails
  with `TS2307` on every import.
- **ESM only.** `require()` fails with `ERR_PACKAGE_PATH_NOT_EXPORTED`. A
  CommonJS test runner (Jest without ESM) must be set up for ESM first.
- **Go to definition lands on real source**: the TypeScript sources ship as the
  target of the type declarations and source maps.

## Fonts

The theme names Inter Variable and JetBrains Mono Variable but doesn't bundle
the files. Install and import them, or text falls back to the system fonts:

```bash
npm install @fontsource-variable/inter @fontsource-variable/jetbrains-mono
```

```tsx
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
```

To use other faces, set `--font-sans` and `--font-mono` in your CSS.

## Optional peers

| Import | Needs |
| --- | --- |
| `/markdown` | `react-markdown` |
| `/code-editor`, `/code-editor-workspace` | `monaco-editor`, `@monaco-editor/react` |

Nothing else imports them, and package managers don't warn when an optional
peer is missing: the import fails at runtime instead.

## Next.js and server components

Import components straight into a server component; nothing to configure.
Every component that needs the client carries its own `"use client"`, so
static ones (`Heading`, `Badge`, `TextInput`, `Spinner`) render on the server
and ship no JavaScript.

Two things are still yours:

- **Event handlers need a client file.** `<Button onClick={…}>` has to be in a
  file marked `"use client"`; React doesn't let a server component pass a
  function.
- **Hooks are client only**, including `useModal`, `useToast` and
  `OverlayProvider`.

## Toasts and stacked modals

Wrap the app once in `OverlayProvider` (from `/overlay`). It shows the toasts
that `useToast` and `toast()` open, and holds the stack `useModal` opens dialogs
on. A `Modal` or `Sheet` you render yourself needs no provider.
