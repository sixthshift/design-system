/**
 * Every hand-written docs page compiles, and uses no component it didn't import.
 *
 * Neither failure shows anywhere else. Type-check doesn't read MDX, the story
 * tests run stories rather than docs pages, and Storybook itself only fails
 * when someone opens the page: a page using `<ThemeTemplate />` without its
 * import once rendered as an error box and every test stayed green.
 *
 * The compiler MDX itself uses does the work. A JSX name that isn't imported
 * or defined on the page compiles to a `_missingMdxReference("Name")` guard,
 * which throws at render time; finding one here is that throw, found early.
 * Not covered: an import whose module lacks the name it imports.
 */

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { compile } from "@mdx-js/mdx";
import { describe, expect, it } from "vitest";

const SRC = join(import.meta.dirname, "../..");
const PAGES = readdirSync(SRC, { recursive: true, encoding: "utf8" })
  .filter((path) => path.endsWith(".mdx"))
  .sort();

describe("docs pages compile", () => {
  it("finds the pages", () => {
    expect(PAGES.length).toBeGreaterThanOrEqual(10);
  });

  it.for(PAGES)("%s", async (path) => {
    const code = String(await compile(readFileSync(join(SRC, path), "utf8")));
    const missing = [...code.matchAll(/_missingMdxReference\("([^"]+)"/g)].map((match) => match[1]);
    expect(missing, "components used without an import").toEqual([]);
  });
});
