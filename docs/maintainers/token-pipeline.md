# Token pipeline

How the library's tokens become the CSS an app imports: which source file
holds what, and how they connect. For building the library; an app only
imports the theme (see [Design tokens](../guide/design-tokens.md)).

## Overview

The design system is built on:

- **`src/theme/linen/`** (`palette.css`: the five colour ramps; `theme.css`: shape, focus, shadows): the theme
- **`src/theming/mapping.css`**: every semantic colour token, per mode, as a step on the ramps. Shared by every theme; `linen/index.css` imports it before the theme
- **CSS Variables**: Runtime theming with light/dark modes
- **Tailwind CSS**: Utilities declared by the same file, via `@theme`
- **CVA**: Type-safe component variants

```mermaid
---
config:
  layout: elk
---
flowchart TB
    Tokens["<b>Tokens</b> (src/theme/linen/, theming/mapping.css, theming/tailwind.css)<br/>Ramps, then semantic tokens per mode mapped from them, and the @theme block"]
    Recipes["<b>Recipes</b> (components/*/*.recipe.css, imported by theming/tailwind.css)<br/>Component tokens: which meaning each part uses, per variant and state"]
    CSS["<b>themes/linen.css</b><br/>Tokens and recipes, published as-is for consumers"]
    Utilities["<b>Utilities</b><br/>Compiled by the consuming app's Tailwind build from @theme"]
    Components["<b>Components</b> (src/components/*)<br/>Geometry in CVA; every colour reads a component token"]

    Tokens -->|referenced by| Recipes
    Tokens -->|published as| CSS
    Recipes -->|imported into| CSS
    Tokens -->|compiled into| Utilities
    Utilities -->|used in| Components
    Recipes -->|resolve the colours of| Components

    classDef engine fill:#dbeafe,stroke:#1d4ed8,color:#1e3a8a
    class Tokens,Recipes,CSS,Utilities,Components engine
```

---

## File Structure

```
src/
├── theme/
│   └── linen/             # The theme: palette.css (ramps) + theme.css (shape) + index.css manifest
├── theming/
│   ├── mapping.css        # Every semantic colour token as a step on the ramps, both modes
│   ├── tailwind.css       # Imports every component's *.recipe.css; @theme block, base layer, dark variant
│   └── vocabulary.ts      # The token naming vocabulary, as types and data
├── styles/
│   └── base.css           # Tailwind imports + base styles
├── components/
│   ├── Button/
│   ├── Badge/
│   ├── TextInput/
│   └── ...
└── lib/
    └── utils.ts           # cn() helper
```

## Component tokens, in the source

Each component's tokens live beside it as
`src/components/<Component>/<component>.recipe.css`, imported into the theme
by `src/theming/tailwind.css`. `bun run check:recipes` fails the build if an
intent or variant appears in a token name.
