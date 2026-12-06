import type { ReactNode } from "react";
import { type Recipe, readRecipes } from "../read-recipes";

/** `{ "data-variant": "solid" }` -> `variant="solid"`, the way the prop reads. */
const cellName = (attrs: Record<string, string>) =>
  Object.entries(attrs)
    .map(([name, value]) => `${name.replace(/^data-/, "")}="${value}"`)
    .join(" ");

/** The override a reader would start from: every variable on the hook, then one case narrowed. */
function snippet(recipe: Recipe): string {
  // Placeholders, not the defaults: pasted as-is, a default like Button's
  // floor `--button-bg: transparent` would flatten every variant to it.
  const lines = recipe.tokens.map((token) => `  ${token}: …;`);
  const cell = recipe.cells[0];
  const one = cell ? `\n\n  /* Or one case only: */\n  ${cell.selector} {\n    ${Object.keys(cell.declared)[0]}: …;\n  }` : "";
  return `/* In your own stylesheet. @layer overrides is declared last by the
   theme, so it beats the library's recipes without !important.
   This rule changes every variant and intent at once. */
@layer overrides {
  .${recipe.hook} {
${lines.map((line) => `  ${line}`).join("\n")}
  }${one}
}`;
}

/**
 * The CSS variables a consumer sets to restyle one component, by name.
 *
 * The swatch matrix (RecipeTables) answers "what colour does each cell end up
 * as"; this answers the question that comes first, "what do I write". Both read
 * the shipped recipe, so neither can drift from it.
 */
export function TokenReference({
  hooks,
  code = (css) => (
    <pre className="whitespace-pre-wrap break-all rounded-md bg-bg-subtle p-3 font-mono text-xs">
      <code>{css}</code>
    </pre>
  ),
}: {
  hooks: readonly string[];
  /** How the override snippet renders. The Docs page passes Storybook's `Source` for its copy button; that block needs the docs context, which a story lacks. */
  code?: (css: string) => ReactNode;
}) {
  const recipes = readRecipes().filter((recipe) => hooks.includes(recipe.hook));

  return (
    <div className="flex flex-col gap-8">
      {recipes.map((recipe) => (
        <section key={recipe.hook} className="flex flex-col gap-3">
          <h3 className="font-mono font-semibold text-base">.{recipe.hook}</h3>
          {/* biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable regions must be focusable (axe `scrollable-region-focusable`) */}
          <section tabIndex={0} aria-label={`.${recipe.hook} variables`} className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <caption className="sr-only">CSS variables for .{recipe.hook}</caption>
              <thead>
                <tr className="border-border-normal border-b">
                  <th scope="col" className="py-1.5 pr-6 font-medium text-fg-subtle">
                    Variable
                  </th>
                  <th scope="col" className="py-1.5 pr-6 font-medium text-fg-subtle">
                    Default
                  </th>
                  <th scope="col" className="py-1.5 font-medium text-fg-subtle">
                    Changed by
                  </th>
                </tr>
              </thead>
              <tbody>
                {recipe.tokens.map((token) => {
                  const by = recipe.cells.filter((cell) => token in cell.declared).map((cell) => cellName(cell.attrs));
                  return (
                    <tr key={token} className="border-border-normal/50 border-b align-top last:border-b-0">
                      <th scope="row" className="whitespace-nowrap py-1.5 pr-6 font-mono font-normal text-fg-normal text-xs">
                        {token}
                      </th>
                      <td className="py-1.5 pr-6 font-mono text-fg-normal text-xs">{recipe.floor?.declared[token] ?? <em className="font-sans">unset</em>}</td>
                      <td className="py-1.5 font-mono text-fg-subtle text-xs">{by.length ? by.join(", ") : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
          {code(snippet(recipe))}
        </section>
      ))}
    </div>
  );
}
