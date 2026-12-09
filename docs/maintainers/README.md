# Maintainer docs

For working on the library itself. These stay in the repository and don't ship
in the package; the [guide](../guide/README.md) is what consumers read.

| Doc | Answers |
| --- | --- |
| [Component authoring](component-authoring.md) | How a component is built: its axes and why they're named so, colour through intent slots and recipes, prop shape, refs, exports, accessibility, `"use client"`, visual tests. Ends in a checklist. |
| [Overlay primitives](overlay-primitives.md) | How a floating surface is assembled: Floating UI, the presence lifecycle, `OverlayProvider`'s stacks and Escape handling |
| [Token pipeline](token-pipeline.md) | How the theme's source files become the CSS an app imports |

## Testing the guide with an agent

`bun run eval:docs` packs the library, installs it in a scratch project with
the agent instructions the guide recommends, and asks a fresh agent the
questions in [`evals/docs/questions.ts`](../../evals/docs/questions.ts), five
times each, with read-only tools. It reports how often each answer was right.
It costs model usage, so it isn't in CI: run it after changing the guide or
the component reference. Build first.

Open work lives in [`plans/`](../../plans/README.md), not here.
