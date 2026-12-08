# Navigation

How people move around the app, and how they know where they are.

## Rules

- **Every page shows where it is.** The app's navigation marks the current
  section; a page deeper than one level adds a `Breadcrumb`.
- **Two navigation columns at most, and they look different.** The app's
  navigation and an area's (settings sections) can sit side by side; the
  app's has icons and sits on the subtle surface, so they don't compete.
- **An area with deep navigation of its own gets its own frame.** A knowledge
  base's page tree plus "on this page" plus the app's navigation leaves no room
  to read, so the knowledge base patterns drop the app's sidebar for a top bar.
- **Mark the current item** with `current` on `NavListItem` (it sets
  `aria-current="page"`), never with colour alone.
- **On a phone, navigation moves behind a menu button** (in a `Sheet`) or into a
  bottom tab bar. The page gets the full width.

## Which one

| People need to | Use |
| --- | --- |
| Move between the app's main sections | `NavList` in the app's sidebar, with icons |
| Move between the sections of one area (settings, account) | `NavList` inside the page, without icons |
| Switch views of the same thing, without leaving it | `Tabs` |
| Get back up from a page several levels deep | `Breadcrumb` |
| Move through a long list a page at a time | `Pagination` |
| Follow a fixed sequence (checkout, setup) | `Steps`, with Back and Continue buttons |
| Jump to a page they know the name of | Quick search (⌘K) |

### Tabs or separate pages?

Tabs, when the views share a subject and people flip between them: a
project's Overview, Deploys and Settings. Separate pages, when each view is a
destination people link to, bookmark or spend a while in. Tabs that each hold
a full page's worth of content are pages.

Don't nest tabs inside tabs.

## The patterns

- [Settings](../../../src/stories/patterns/settings/Guide.mdx): an area's own
  sidebar beside the app's, collapsing to a list on a phone.
- [Knowledge base](../../../src/stories/patterns/knowledge-base/Guide.mdx): a
  page tree, breadcrumbs, quick search and a docs outline.
- [List and detail](../../../src/stories/patterns/records/Guide.mdx): tabs on a
  detail page, and a split view.

The patterns' `AppFrame` is the app frame they share: a top bar, the app's
navigation on the left, a menu button on a phone.
