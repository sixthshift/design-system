import { Controls, Description, DocsContext, Heading, Primary, Source, Stories, Subtitle, Title, useOf } from "@storybook/addon-docs/blocks";
import { useContext } from "react";
import { TokenReference } from "../src/stories/component-tokens/components/TokenReference";

/**
 * The docs layout every component inherits.
 *
 * Defined once here rather than as an MDX file per component: the pages were
 * never thin because they were generated, they were thin because almost nothing
 * had prose to generate from. Fifty-three hand-written pages would be
 * fifty-three files to keep in sync with the props they describe — the failure
 * mode docs/component-catalog.md demonstrated before it was deleted, its
 * hand-maintained prop tables having drifted from the components.
 *
 * So: structure lives here, and the words live next to the code they describe —
 * a JSDoc above the component (which react-docgen feeds to `<Description />`,
 * and which also reaches IDE hover and the shipped `.d.ts`) plus a one-line
 * `subtitle` on the meta.
 *
 * A component that genuinely needs more than that can still ship an MDX page:
 * an attached `<Meta of={…} />` replaces this layout for that component alone.
 */

/** `TagChip` -> `tag-chip`, matching the package's subpath export names. */
const kebab = (name: string) => name.replace(/(?<!^)(?=[A-Z])/g, "-").toLowerCase();

/**
 * The import line, derived rather than written.
 *
 * There is no root barrel — every component is its own subpath — so "how do I
 * import this?" is the first question any page has to answer, and the one most
 * likely to be got wrong or to go stale if typed by hand. Kebab-casing the
 * component name matches 50 of the 52 exports; `DateTimePicker` and
 * `DateTimeRangePicker` publish as `datetime-*`, so they set `importPath`.
 */
function ImportLine() {
  // Called unconditionally, and deliberately not wrapped in try/catch: a hook
  // inside a `try` is a conditional call, because a throw skips every hook after
  // it. This page is only ever reached through `parameters.docs.page`, which
  // applies to attached docs, so the meta is always resolvable — and if that
  // ever stops being true, failing loudly beats rendering a page with no import.
  const { preparedMeta } = useOf("meta", ["meta"]);
  const title = String(preparedMeta.title ?? "");
  const importPath = preparedMeta.parameters?.importPath as string | undefined;

  const name = title.split("/").pop();
  if (!name) return null;

  return <Source code={`import { ${name} } from "@sixthshift/design-system/${importPath ?? kebab(name)}";`} language="tsx" />;
}

/**
 * The component's CSS variables, beside its props: they are its other API.
 *
 * The hooks come from the `ComponentTokens` story's `componentTokens`
 * parameter (componentTokensStory), so a component opts in once, in its story
 * file, and the variable list and the swatch story stay one declaration. That
 * story is filtered out of `<Stories />` in preview.tsx so it isn't shown twice.
 */
function ComponentTokens() {
  const { componentStories } = useContext(DocsContext);
  const hooks = componentStories().flatMap((story) => (story.parameters.componentTokens as string[] | undefined) ?? []);
  if (hooks.length === 0) return null;
  return (
    <>
      <Heading>Component tokens</Heading>
      <p>
        Set these CSS variables to restyle this component without touching the theme. Each defaults to a theme token; the swatches for every variant and intent
        are in the <em>Component Tokens</em> story.
      </p>
      <TokenReference hooks={hooks} code={(css) => <Source code={css} language="css" dark />} />
    </>
  );
}

export function DocsPage() {
  return (
    <>
      <Title />
      <Subtitle />
      <ImportLine />
      <Description />
      <Primary />
      <Controls />
      <ComponentTokens />
      <Stories includePrimary={false} />
    </>
  );
}
