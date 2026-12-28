# States

Every view of data is loaded, empty, loading, failed or stale. Loaded is the
page you designed; this doc is the other four.

## Rules

- **Every data view handles all of them.** A page with only its happy path is
  unfinished.
- **Empty says what goes here and offers the way in.** The quickest way to
  fill it leads.
- **Filtered to nothing is not empty.** Say the filters found nothing and offer
  to clear them.
- **First load shows skeletons shaped like the content**, so nothing jumps when
  it arrives. Loading more shows a small spinner below what's there.
- **Already showing content? Keep showing it** while it refreshes.
- **A failed load shows in place of the content, with Retry. A failed action
  shows as a toast.**
- **Never show an error code, stack trace or raw message** to people. Log it.
- **Handle states with boundaries around a component, not props threaded
  through it.** A component renders loaded data; wrappers own the rest.

## The states

| State | When | Shows |
| --- | --- | --- |
| Loaded | Data arrived, and there is some | The page |
| Empty | Data arrived, and there is none | What goes here, and the action that fills it |
| Filtered to nothing | Data exists, but filters hide all of it | "No results", and Clear filters |
| Loading, first time | Nothing fetched yet | `Skeleton` blocks shaped like the content |
| Loading more | A list is fetching its next page | A small `Spinner` below the list |
| Failed | The fetch failed | The failure in place of the content, with Retry |
| Stale | Showing cached data while refreshing | The content; a quiet indicator only if freshness matters to a decision |

## Empty

```
No projects yet
Projects hold your deploys. Import a repository to create one.
[Import Repository]  [Create Empty Project]
```

- The first line is the fact, in a few words. The second says what the page is
  for and the next step. Then the action.
- If there are two ways in (importing, creating by hand), the quicker one is
  the main button.
- Warm, not chirpy: no exclamation marks, no "Oops, nothing here".
- The library has no empty-state component: it's your copy and your action.
  Build it from `Heading`, `Muted` and `Button`; the
  [Empty list pattern](../../../src/stories/patterns/records/EmptyList.stories.tsx)
  is one to copy.

## Loading

**First load**: `Skeleton` blocks sized like what they stand in for, with the
region marked busy:

```tsx
<div aria-busy="true" aria-label="Loading projects" className="flex flex-col gap-3">
  <Skeleton className="h-4 w-48" />
  <Skeleton className="h-4 w-32" />
</div>
```

Show a believable number of rows (five to ten for a list). Keep a component's
skeleton in a file beside it (`ProjectList.skeleton.tsx`) so the two change
together. The [Loading pattern](../../../src/stories/patterns/records/Loading.stories.tsx)
shows a table of skeleton rows.

A `Spinner` suits a first load only inside a container that already has its
final height, so the layout doesn't jump when the content lands.

**Loading more**:

```tsx
{isFetchingNextPage && (
  <div className="flex items-center justify-center gap-2 py-4">
    <Spinner size="sm" />
    <Caption>Loading more…</Caption>
  </div>
)}
```

**An action in flight** shows on its button: `loading` adds a spinner beside
the label and disables it. The words don't change, and nothing else on the page
needs a spinner.

## Failed

If the data the page exists to show didn't load, show that in place of the
content: what failed, and Retry.

> Couldn't load projects. [Retry]

If an action failed (a delete, a save), the page is still fine: show a toast,
and keep what the person typed. See [Feedback](feedback.md).

## Where each state is handled

Three boundaries, each catching what the one inside it didn't:

1. **The app shell** wraps the region your router renders pages into
   (React Router's `<Outlet>`, say) in `withSuspenseAndErrorBoundary`: a
   spinner while any page is resolving, and "Something went wrong" with Try
   Again for anything nothing else caught.
2. **Each route** gets an error boundary: your router's per-route error option
   if it has one (`errorComponent` in TanStack Router, `errorElement` in React
   Router), otherwise `withErrorBoundary` around the page. It shows the failure
   inside the app's frame rather than replacing the whole app. Not found is an
   empty view with Go Home; anything else is "Something went wrong" with Go
   Back and Try Again.
3. **Each data-driven page** wraps itself in `withSuspense` with its skeleton
   as the fallback. The page body then runs only with data present: no
   `isLoading` branch inside it.

The boundaries ship as their own imports: `/with-suspense`,
`/with-error-boundary`, `/with-empty`, `/with-suspense-and-error-boundary`,
and the elements `/error-boundary` and `/empty-boundary` for use inline.

A component that takes `isLoading`, `isEmpty` and `error` props re-implements
the same three branches everywhere, and its main render gets bent around
them. A wrapper keeps the component about loaded data only, and lets the same
component sit behind different policies.

## The patterns

- [Errors and status](../../../src/stories/patterns/status/Guide.mdx): not
  found, no access, something went wrong, maintenance, offline.
- [List and detail](../../../src/stories/patterns/records/Guide.mdx): empty,
  loading and filtered-to-nothing lists.
