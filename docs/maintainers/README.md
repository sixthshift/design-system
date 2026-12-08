# Maintainer docs

For working on the library itself. These stay in the repository and don't ship
in the package; the [guide](../guide/README.md) is what consumers read.

| Doc | Answers |
| --- | --- |
| [Component authoring](component-authoring.md) | How a component is built: its axes and why they're named so, colour through intent slots and recipes, prop shape, refs, exports, accessibility, `"use client"`, visual tests. Ends in a checklist. |
| [Overlay primitives](overlay-primitives.md) | How a floating surface is assembled: Floating UI, the presence lifecycle, `OverlayProvider`'s stacks and Escape handling |
| [Token pipeline](token-pipeline.md) | How the theme's source files become the CSS an app imports |

Open work lives in [`plans/`](../../plans/README.md), not here.
