# Design system docs

Guidance for building pages with `@sixthshift/design-system`: which component
to reach for, how pages fit together, and the rules for copy, spacing and
states. These docs ship inside the package, so the copy in `node_modules`
always matches the version you have installed.

Each component's own API (its props, and what each one does) is in its
TypeScript types and doc comments, not here. Look there first for "how do I
use X"; look here for "which X, and how do X and Y go together".

## Start here

| Question | Doc |
| --- | --- |
| What is this system trying to feel like? | [Design philosophy](design-philosophy.md) |
| How do I build a whole page? | [Composition](composition.md), then copy a [pattern](#patterns) |
| Which colour, surface or token? | [Design tokens](design-tokens.md), [Visual hierarchy](visual-hierarchy.md) |

## By topic

| Topic | Doc |
| --- | --- |
| Spacing and rhythm | [Spacing](spacing.md) |
| How dense a page should be | [Density](density.md) |
| Phones and narrow screens | [Responsive](responsive.md) |
| Empty, loading and error states | [States](states.md) |
| Forms, validation and errors | [Forms](forms.md) |
| When to use a modal, a sheet or a page | [Modals](modals.md) |
| Words on buttons, errors and empty states | [Copy conventions](copy-conventions.md) |
| Dates and times | [Time formatting](time-formatting.md) |
| Animation | [Motion](motion.md) |
| Why components take props, render props or sub-components | [Component API design](component-api-design.md) |

## Patterns

Whole pages built from the library, to copy and adapt: sign-in, pricing,
onboarding, lists and detail pages, forms, dashboards, team management,
errors, settings and knowledge bases. Each group has a `Guide.mdx` saying
which page to pick, and each page is a `*.stories.tsx` file whose `render`
function is the page.

- In this package: `src/stories/patterns/` (start with `Overview.mdx`)
- In a browser: the Patterns section of the [Storybook](https://sixthshift.github.io/design-system/)

They are examples, not exports: nothing in them can be imported from the
package. Copy the page inside the frame (`AppFrame`, `DocsFrame` and the like
are scenery), and drop the `play` function at the end of each story, which is
a test.

## Not in the package

Docs for working on the library itself (how a component is built, how the
token pipeline fits together) live in `docs/maintainers/` in the
[repository](https://github.com/sixthshift/design-system/tree/main/docs/maintainers).
An app doesn't need them: use the components the library ships, and theme
them as [Design tokens](design-tokens.md) describes.

## Pointing an agent here

AI coding agents don't read `node_modules` unless they're told to. To have
one follow these docs in your project, add a line like this to your agent
instructions (`CLAUDE.md`, `AGENTS.md` or similar):

```md
Before building UI, read node_modules/@sixthshift/design-system/docs/guide/README.md
and follow the docs it points to.
```
