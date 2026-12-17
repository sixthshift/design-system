# Setup

## Rules

- Tailwind 4 is required. React 18 or 19.
- Import the theme once, after Tailwind, and add the `@source` line.
- Import components from their own path (`@sixthshift/design-system/button`).
  There is no root import.
- Colour `body` with `bg-bg-normal text-fg-normal`; the theme leaves your
  page alone.
- Install an optional peer only when you import the component that needs it.
- Wrap the app once in `DesignSystemProvider` to name its locale or use
  `useModal` and `useToast`. Everything else works without it.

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
| `/provider` | `DesignSystemProvider`, the one wrapper for the app-wide settings |
| `/locale` | `LocaleProvider`, `useLocale` |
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

## Page colours

The theme doesn't style your page: a library has no business restyling it.
Colour `body` yourself, so text anywhere on the page reads in both modes:

```css
@layer base {
  body {
    @apply bg-bg-normal text-fg-normal;
  }
}
```

The library's own surfaces don't depend on it. Modals, sheets, popovers and
picker panels render on `document.body`, outside your layout, so each sets its
own text colour. Anything else rendered there, by your code or another
library, takes the colour of `body`, and without this rule that is the
browser's black.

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
  `useLocale`.

`DesignSystemProvider` can go straight into a server layout when you pass it
only `locale`. Its `components` and `overlay.toasts` take functions and
objects, which can't cross from a server file, so with either, wrap it in a
client file of your own.

## The app provider

`DesignSystemProvider` (from `/provider`) holds the settings that are true for
the whole app. Wrap the app in it once:

```tsx
import { DesignSystemProvider } from "@sixthshift/design-system/provider";

<DesignSystemProvider locale="en-GB">
  {children}
</DesignSystemProvider>
```

| Prop | Sets | Without it |
| --- | --- | --- |
| `locale` | The date and time components' clock, date order, first day of the week, and the language of their text | `en-US` |
| `components` | Components the library renders in place of its own, such as your router's `Link` | Plain `<a>` |
| `overlay` | Where modals and toasts render (see `OverlayProvider`) | `document.body` |

It's optional. Without it every component renders on the defaults above, but
`useModal`, `useToast` and `toast()` have no stack to open on. A `Modal` or
`Sheet` you render yourself needs no provider.

Wrap the app once only: it holds the modal and toast stacks, and a second copy
would start a second set. To give one part of a page another locale, wrap that
part in `LocaleProvider` (from `/locale`) instead.

### Locale

`locale` is a BCP 47 tag: `en-US`, `en-GB`, `de-DE`, `ja-JP`. The library
never reads the browser's locale. A browser's locale is often not its user's,
and a server rendering the first HTML has a locale of its own, so text derived
from it can differ between server and browser.

| Locale | Clock | Typed date | Week starts |
| --- | --- | --- | --- |
| `en-US` | 2:30 PM | 01/24/2026 | Sunday |
| `en-GB` | 14:30 | 24/01/2026 | Monday |
| `en-AU` | 2:30 pm | 24/01/2026 | Monday |
| `de-DE` | 14:30 | 24/01/2026 | Monday |
| `ja-JP` | 14:30 | 2026-01-24 | Sunday |

A component's own `clockFormat`, `segmentOrder` or `weekStartsOn` still wins
over the locale. For formatting dates yourself, see
[Dates and times](../writing/dates-and-times.md#locale).
