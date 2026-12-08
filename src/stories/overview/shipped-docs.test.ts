/**
 * The docs in docs/ ship inside the package, for people and coding agents
 * working in a consumer's project, where only what the package ships exists.
 * A link from a shipped doc to a file left out of the package (a maintainer
 * doc, a test) is a dead end there, even though it works on GitHub. So:
 *
 *   1. Every relative link in a shipped doc resolves to a file that ships.
 *   2. Every relative link in README.md resolves to a file in the repository.
 *      The README is read on GitHub and npm, which resolve its links against
 *      the repository, so it may point at the maintainer docs.
 *
 * What ships is asked of npm itself (`npm pack --dry-run`), not restated
 * here, so a change to package.json's `files` is checked the moment it lands.
 */

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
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

describe("shipped docs", () => {
  const docs = [...SHIPPED].filter((path) => path.startsWith("docs/") && path.endsWith(".md"));

  it("ship at all, with their index", () => {
    expect(docs).toContain("docs/README.md");
  });

  it.each(docs)("%s links only to files that ship", (doc) => {
    const missing = links(doc).filter((target) => !SHIPPED.has(relative(".", target)));
    expect(missing).toEqual([]);
  });

  it("README.md links only to files in the repository", () => {
    const missing = links("README.md").filter((target) => !existsSync(join(ROOT, target)));
    expect(missing).toEqual([]);
  });
});
