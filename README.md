# design-system

Personal design system: design tokens, theme pipeline, and a React component library. Consumed as a versioned dependency (MUI-style), configured through the theme surface — never by editing component source in the consumer.

A single package, `@sixthshift/design-system`: ~80 components (primitives, overlays, forms, pickers, charts, typography) + a two-layer CSS token pipeline + Tailwind config. Built on [shadcn/ui](https://ui.shadcn.com) patterns.

Browse the components: **[sixthshift.github.io/design-system](https://sixthshift.github.io/design-system/)** — Storybook, rebuilt from `main` by `.github/workflows/pages.yml`.

## Orientation

**Owns:** The component library — 80+ exports via subpath imports, design tokens, theme system (two CSS token layers — semantic and component — authored over a palette convention), Tailwind config, and Storybook stories. Components span primitives, composites, typography, charts, and overlays.

**Boundaries:** Bundles a `./date-time` module (`@sixthshift/design-system/date-time`, wrapping `temporal-polyfill`) used internally by the date/time components — those components exchange ISO 8601 strings, so consuming one does not require adopting Temporal. Also Floating UI (popover/tooltip positioning) and CVA (variant styling). Peer-depends on React 18 or 19. No app/domain coupling — domain-specific components live in consuming apps.

**Surprise:** All components are imported via subpath exports (`@sixthshift/design-system/button`), never from a barrel root — there is no main export. Positioning uses Floating UI, not Radix. Variants use the `variant` (visual) + `intent` (semantic) orthogonal prop pattern via CVA, not className-based styling. Compound components (e.g. Tabs) use `Object.assign` to attach sub-components. Check `src/components/` before creating any new UI element.

## Quick start

```bash
npm install @sixthshift/design-system
```

```css
/* your CSS entry; Tailwind 4 is a required peer */
@import "tailwindcss";
@import "@sixthshift/design-system/themes/linen.css";
@source "../node_modules/@sixthshift/design-system";
```

```tsx
import { Button } from "@sixthshift/design-system/button";
```

The theme import changes some of Tailwind's defaults across your whole app,
such as removing its colour palette. Read
[what the theme changes](docs/guide/start/theming.md#what-the-theme-changes-in-your-app)
before adopting it.

## Docs

The guide ships inside the package, so the copy in `node_modules` matches the
version you have installed. Start at [docs/guide/README.md](docs/guide/README.md):

- **[Setup](docs/guide/start/setup.md)**: the `@source` line, import paths,
  fonts, page colours, optional peers, Next.js and server components.
- **[Theming](docs/guide/start/theming.md)**: brand colours, dark mode,
  restyling one component.
- **[Components](docs/guide/start/components.md)**: the shared API (`variant`,
  `intent`, `size`, `asChild`) and which component does what.
- **[Component reference](docs/guide/reference/components.md)**: every prop,
  its values and default, and each component's keys. Generated from the
  source.
- **[Patterns](src/stories/patterns/Overview.mdx)**: whole pages to copy, also
  browsable in [Storybook](https://sixthshift.github.io/design-system/).

To have a coding agent in your project follow the guide, add this to its
instructions (`CLAUDE.md`, `AGENTS.md` or similar):

```md
Before building UI, read node_modules/@sixthshift/design-system/docs/guide/README.md
and follow the docs it points to.
```

Docs for working on the library itself are in
[docs/maintainers/](docs/maintainers/README.md) and stay in the repository.

## What ships, and how it's checked

Compiled ESM and type declarations in `dist/`, the tokens as CSS, the guide,
the patterns as example source, and `CHANGELOG.md`. There's no prebuilt
stylesheet: components are Tailwind classes your build compiles from the
theme's `@theme` block. The module tree is preserved, so subpath imports
tree-shake.

Each of those is checked in CI rather than asserted:

| Claim | Checked by |
| --- | --- |
| Subpaths tree-shake: `/button` is about 10 kB gzipped and can't reach Floating UI, Temporal or Monaco | `bun run check:size` (`--why ./button` explains any entry) |
| Types resolve under `bundler`, `node16` and `nodenext`, and fail under `node10` | `bun run check:consumer-resolution`, against [a real consumer](fixtures/consumer-resolution/consumer.tsx) |
| Every subpath has the same `{ types, import }` shape, ESM only | `bun run check:published` ([publint](https://publint.dev) and [arethetypeswrong](https://arethetypeswrong.github.io)) |
| Every component that needs the client says so, and no other | `bun run check:use-client`, and a DOM-less render of every story |
| Props, exports and token names don't change unannounced | `bun run check:api`, against [api/public-api.txt](api/public-api.txt) |
| The component reference matches the code | `bun run check:docs` |

## Development

```bash
bun install           # `prepare` builds JS, types and styles into dist/
bun run dev           # component workbench on :6006
bun run test          # unit + date-time + server-render (ssr) tests
bun run test:coverage # the same suite, with the coverage gate CI enforces
bun run type-check    # tsc --noEmit (src and tests)
bun run check         # biome lint + format
```

## Structure

```
src/
├── components/   # One directory per component (Button/, Modal/, DatePicker/, ...)
├── typography/   # Typography presets (Heading, Caption, etc.)
├── hooks/        # React hooks (useTheme, useLocalStorage, useControllableState, ...)
├── internal/     # Internal-only primitives (Slot)
├── date-time/    # Date/time utilities wrapping temporal-polyfill
├── theme/        # Token JSONs + schemas + generator types
├── styles/       # Tailwind entry (base.css)
├── stories/      # Design-system doc stories (palette, theme)
└── lib/          # Utilities (cn, format, boundaries, overlay/components contexts)
```

## Versioning

Semver via git tags (`v0.1.0`, ...). Component props **and token names** are public API — renaming a token is a breaking change.

[`api/public-api.txt`](api/public-api.txt) is what makes that checkable rather
than merely stated: every subpath's exports, the resolved shape of every type,
and every token name the theme declares (semantic, intent slot and component),
in one committed file. `bun run check:api` regenerates
it from `dist/` and fails if it differs, so a rename or removal arrives as a diff
in the pull request. `bun run api:update` accepts an intentional change. This is
worth more here than in most packages because the bump is derived from the commit
*subject* and releases are unattended — a rename filed as `refactor:` cuts a
patch and ships to consumers with no human in between.

Versioning and releasing are automatic, driven by
[Conventional Commit](https://www.conventionalcommits.org) subjects and derived
by `scripts/next-version.ts`.

| Commit | Bump |
| --- | --- |
| `feat:` | minor |
| `fix:`, `perf:`, `refactor:`, `build:`, `revert:`, **anything unrecognised** | patch |
| `feat!:`, or a `BREAKING CHANGE:` footer | breaking |
| `chore:`, `ci:`, `docs:`, `style:`, `test:` | no release |

Below `1.0.0` a breaking change moves the **minor** rather than declaring
`1.0.0` — going stable stays a deliberate act.

CI runs on every push to `main`. When it goes green, `version.yml` walks the
commits since the last `v*` tag, writes the bump into `package.json`, commits it
as `chore(release): vX.Y.Z [skip ci]`, tags it, and calls the publish workflow —
which publishes to npm with
[provenance](https://docs.npmjs.com/generating-provenance-statements), a
verifiable link from the tarball back to the commit and workflow that built it.
No release pull request: the release commit also prepends the release's entry to
[`CHANGELOG.md`](CHANGELOG.md), which ships in the package.

Versioning waits on CI rather than triggering on the push directly, so a commit
is only ever versioned after the browser and visual suites have passed on it. A
tag pointing at red `main` is a lie the registry then serves to everyone.

The **last tag is the reference point**, never `package.json`. A hand-edited
manifest therefore cannot skip or replay a version — the stamp is an output of
the mechanism, not an input to it. The one exception is the first release, which
has no tag to count from and ships the version `package.json` declares.

Preview what the next push would cut:

```bash
bun run scripts/next-version.ts --explain
```

The line between the two halves of that table is **whether the commit can reach
the published tarball**, not whether it feels important. Every code subpath is
compiled from `src/` into the tarball, so a `refactor:` still changes the bytes
a consumer receives, and `build:` changes what lands in `dist/`. Tests,
workflows, formatting and prose either do not ship or are not user-visible, so
they release nothing.

Two consequences worth knowing:

- A subject with no conventional prefix cuts a **patch** rather than being
  dropped. Shipping a change unversioned is worse than shipping it undersized.
- A renamed or removed export needs `feat!:` or a `BREAKING CHANGE:` footer.
  Filed as `refactor:` it cuts a patch, which understates it.

No repository secret is required. Publishing goes through npm trusted
publishing (OIDC): GitHub Actions mints a short-lived token scoped to the run,
npm exchanges it against the trusted publisher configured on the package, and
provenance is attached automatically. There is nothing to leak and nothing to
rotate. npm authorises the *calling* workflow rather than the one containing
the publish step, so `version.yml` has to stay the sole entry point — see
[`.github/workflows/release.yml`](.github/workflows/release.yml) for the
detail.

Tagging by hand still works and goes through the same publish path:

```bash
git tag v0.2.0 && git push origin v0.2.0
```
