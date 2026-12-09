/**
 * The docs in docs/ ship inside the package, for people and coding agents
 * working in a consumer's project, where only what the package ships exists.
 * A link from a shipped doc to a file left out of the package (a maintainer
 * doc, a test) is a dead end there, even though it works on GitHub. So:
 *
 *   1. Every relative link in a shipped doc resolves to a file that ships.
 *   2. Every relative link in README.md and docs/maintainers/ resolves to a
 *      file in the repository. Those are read on GitHub and npm, which
 *      resolve links against the repository.
 *   3. Every component a shipped doc names is one the library exports, unless
 *      it's listed below as an app-side example. An agent told to use a
 *      component that doesn't exist will invent one.
 *   4. Every `src/` path a shipped doc names exists and ships; every one a
 *      maintainer doc names exists.
 *   5. No doc points into code by line number (`Modal.tsx:65`). Line numbers
 *      move with every edit and nothing would notice; name the function.
 *
 * What ships is asked of npm itself (`npm pack --dry-run`), not restated
 * here, so a change to package.json's `files` is checked the moment it lands.
 */

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, normalize, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

const packed = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: ROOT, encoding: "utf8" })) as {
  files: { path: string }[];
}[];
const SHIPPED = new Set(packed[0]?.files.map((f) => f.path) ?? []);

/** Relative link targets in a Markdown file, without their #fragment. External links and same-page anchors are skipped. */
function links(file: string) {
  const source = readFileSync(join(ROOT, file), "utf8").replace(/```[\s\S]*?```/g, "");
  return [...source.matchAll(/\]\(([^)\s]+)\)/g)]
    .map((match) => match[1] ?? "")
    .filter((href) => href && !/^(https?:|mailto:|#)/.test(href))
    .map((href) => normalize(join(dirname(file), href.split("#")[0] ?? "")));
}

/** Every name the library's source exports, components and hooks alike. */
function exported(dir = join(ROOT, "src"), found = new Set<string>()) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "stories" && entry.name !== "testing") exported(path, found);
    } else if (/\.tsx?$/.test(entry.name) && !/\.(test|stories)\.tsx?$/.test(entry.name)) {
      const source = readFileSync(path, "utf8");
      for (const [, list] of source.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}/g))
        for (const part of (list ?? "").split(","))
          found.add(
            part
              .trim()
              .replace(/^type\s+/, "")
              .split(/\s+as\s+/)
              .pop() ?? ""
          );
      for (const [, name] of source.matchAll(/export\s+(?:declare\s+)?(?:const|function|class|type|interface|enum)\s+(\w+)/g)) found.add(name ?? "");
    }
  }
  return found;
}

/**
 * Capitalised names the docs use that are rightly not library exports. Adding
 * one here is a claim that the doc means it as the app's own code, or as a
 * plain word: say which group it joins.
 */
const NOT_COMPONENTS = new Set([
  // The app's own components, as examples of where app code goes.
  ...["AppLayoutDesktop", "AppLayoutMobile", "AppLayoutTablet", "ProjectList", "ProjectRow", "ProjectsHeader"],
  // Wrappers the docs name as mistakes, never to be written.
  ...["PrimaryButton", "ProjectCardWrapper"],
  // Another library's components: a router's link and outlet.
  ...["Link", "Outlet"],
  // The patterns' scenery, which ships as example source, not as an export.
  ...["AppFrame", "DocsFrame"],
  // Error codes and formats in code style.
  ...["TS2307", "ERR", "HH"],
  // File names and plain words in code style.
  ...["AGENTS", "CLAUDE", "CHANGELOG", "Guide", "Overview", "Thursday", "March", "Mar", "Jan"],
]);

/** Capitalised names a doc presents as code: `Name` in backticks, and <Name in tsx code blocks. */
function componentNames(file: string) {
  const source = readFileSync(join(ROOT, file), "utf8");
  const inline = [...source.matchAll(/`<?([A-Z][A-Za-z0-9]+)/g)].map((match) => match[1] ?? "");
  const inCode = [...source.matchAll(/```(?:tsx|jsx)\n([\s\S]*?)```/g)].flatMap(([, code]) =>
    [...(code ?? "").matchAll(/<([A-Z][A-Za-z0-9]+)/g)].map((match) => match[1] ?? "")
  );
  return [...new Set([...inline, ...inCode])];
}

describe("shipped docs", () => {
  const docs = [...SHIPPED].filter((path) => path.startsWith("docs/") && path.endsWith(".md"));

  it("are everything in docs/guide, with its index", () => {
    const guide = (readdirSync(join(ROOT, "docs/guide"), { recursive: true }) as string[])
      .filter((name) => name.endsWith(".md"))
      .map((name) => `docs/guide/${name}`);
    expect(docs.sort()).toEqual(guide.sort());
    expect(docs).toContain("docs/guide/README.md");
  });

  it.each(docs)("%s links only to files that ship", (doc) => {
    const missing = links(doc).filter((target) => !SHIPPED.has(relative(".", target)));
    expect(missing).toEqual([]);
  });

  const repoOnly = ["README.md", "docs/README.md", ...readdirSync(join(ROOT, "docs/maintainers")).map((name) => `docs/maintainers/${name}`)];
  it.each(repoOnly)("%s links only to files in the repository", (doc) => {
    const missing = links(doc).filter((target) => !existsSync(join(ROOT, target)));
    expect(missing).toEqual([]);
  });

  const EXPORTS = exported();
  // The generated component reference is left out: its names are read from the types themselves.
  const handWritten = docs.filter((doc) => doc !== "docs/guide/reference/components.md");
  it.each(handWritten)("%s names only components the library exports", (doc) => {
    const unknown = componentNames(doc).filter((name) => !EXPORTS.has(name) && !NOT_COMPONENTS.has(name));
    expect(unknown).toEqual([]);
  });

  it.each(repoOnly.slice(1))("%s names only src/ paths that exist", (doc) => {
    const source = readFileSync(join(ROOT, doc), "utf8");
    const paths = [...source.matchAll(/`(?:\.\.\/)*(src\/[^`\s*<{]+)`/g)].map((match) => match[1] ?? "");
    expect(paths.filter((path) => !existsSync(join(ROOT, path)))).toEqual([]);
  });

  it.each([...docs, ...repoOnly])("%s points into code by name, not line number", (doc) => {
    const source = readFileSync(join(ROOT, doc), "utf8");
    expect(source.match(/\b[\w.-]+\.(?:tsx?|css|json):\d+/g) ?? []).toEqual([]);
  });

  it.each(docs)("%s names only src/ paths that ship", (doc) => {
    const source = readFileSync(join(ROOT, doc), "utf8");
    const paths = [...source.matchAll(/`(?:\.\.\/)?(src\/[^`\s*<]+)`/g)].map((match) => match[1] ?? "");
    const missing = paths.filter((path) => !SHIPPED.has(path) && ![...SHIPPED].some((file) => file.startsWith(`${path.replace(/\/$/, "")}/`)));
    expect(missing).toEqual([]);
  });
});
