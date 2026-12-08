# Docs

Two folders, for two kinds of reader.

| Folder | For | Ships in the package |
| --- | --- | --- |
| [`guide/`](guide/README.md) | Building pages and apps with the library: which component, how pages fit together, copy, spacing, states | Yes |
| [`maintainers/`](maintainers/README.md) | Working on the library itself: how a component is built, how the token pipeline fits together | No |

A doc goes in `guide/` if someone using the library from `node_modules`
needs it. Anything about the library's own source goes in `maintainers/`.
Everything in `guide/` ships, and a test holds it to that: its links, the
components it names and the `src/` paths it mentions all have to exist in the
package.
