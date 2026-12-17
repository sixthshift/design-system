# Design system guide

How to build pages and apps with `@sixthshift/design-system`. This folder
ships inside the package, so the copy in `node_modules` always matches the
version you have installed.

Every component's props, with their allowed values and defaults, are in
[reference/components.md](reference/components.md). The rest of this guide
covers what props can't: which component to reach for, and how pages fit
together.

Start with [Principles](principles.md): the rules every page follows.

**How to read the rules.** A rule written as an instruction ("Use…", "Put…")
or a prohibition ("Never…", "Don't…") is a must. A rule that allows an
exception names it ("…unless…", "Only…"). Anything else in a doc is
explanation, not a rule.

## Start

| Doc | Answers |
| --- | --- |
| [Setup](start/setup.md) | Installing, the theme import, import paths, fonts, page colours, Next.js |
| [Theming](start/theming.md) | Brand colours, dark mode, restyling one component |
| [Components](start/components.md) | How every component's API works, and which one does what |
| [Upgrading](start/upgrading.md) | Moving to a new version |

## Layout

| Doc | Answers |
| --- | --- |
| [The page](layout/page.md) | The page column, who pads, how a page is built up |
| [Navigation](layout/navigation.md) | Sidebars, tabs, breadcrumbs, where people are |
| [Spacing](layout/spacing.md) | Which gap and padding where |
| [Hierarchy](layout/hierarchy.md) | Surfaces, the type ramp, colour, density |
| [Responsive](layout/responsive.md) | Phones, the `narrow` line, right-to-left |

## Situations

| Doc | Answers |
| --- | --- |
| [States](situations/states.md) | Empty, loading, failed, stale |
| [Forms](situations/forms.md) | Validation, errors, submitting, saving |
| [Inputs](situations/inputs.md) | Which control for which field |
| [Data](situations/data.md) | Tables, lists, records, charts |
| [Feedback](situations/feedback.md) | Toasts, messages, badges |
| [Overlays](situations/overlays.md) | Dialogs, side panels, popovers, menus, tooltips |
| [Motion](situations/motion.md) | Durations, and what's already animated |

## Writing

| Doc | Answers |
| --- | --- |
| [Copy](writing/copy.md) | Buttons, errors, empty states, capitalisation, icons |
| [Dates and times](writing/dates-and-times.md) | Relative or absolute, and which formatter |

## Reference

| Doc | Answers |
| --- | --- |
| [Components](reference/components.md) | Every component's props: what each accepts, its default, what it's for. Generated from the source. |
| [Tokens](reference/tokens.md) | Every colour, radius, shadow, stacking and focus token |

## Patterns

Whole pages built from the library, to copy and adapt: sign-in, pricing,
onboarding, lists and detail pages, forms, dashboards, team management,
errors, settings and knowledge bases. Each group has a `Guide.mdx` saying
which page to pick, and each page is a `*.stories.tsx` file whose `render`
function is the page.

- In this package: `src/stories/patterns/` (start with `Overview.mdx`)
- In a browser: the Patterns section of the [Storybook](https://sixthshift.github.io/design-system/)

The guide states rules; the patterns show them working. They are examples,
not exports: nothing in them can be imported from the package. Copy the page
inside the frame (`AppFrame`, `DocsFrame` and the like are scenery), and drop
the `play` function at the end of each story, which is a test.

## Not in the package

Docs for working on the library itself (how a component is built, how the
token pipeline fits together) live in `docs/maintainers/` in the
[repository](https://github.com/sixthshift/design-system/tree/main/docs/maintainers).

## Pointing an agent here

AI coding agents don't read `node_modules` unless they're told to. To have
one follow this guide in your project, add a line like this to your agent
instructions (`CLAUDE.md`, `AGENTS.md` or similar):

```md
Before building UI, read node_modules/@sixthshift/design-system/docs/guide/README.md
and follow the docs it points to.
```
