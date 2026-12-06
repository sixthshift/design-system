/**
 * Assert every semantic colour utility in source names a colour that exists.
 *
 * `text-fg-default` looks like a token and compiles to nothing: Tailwind only
 * generates a colour utility for a `--color-*` key registered in the `@theme`
 * block (src/theming/tailwind.css), and silently drops the rest. The element
 * then inherits whatever colour surrounds it, so nothing looks broken until
 * the surroundings change. Markdown shipped two of these.
 *
 * check-recipes.ts covers `-(--x)` token reads; this covers the named form,
 * `{utility}-{bg|fg|border|focus}-…`, for every colour utility prefix.
 *
 * Only quoted strings in `.tsx` files are scanned. Not `.mdx`: the Theming
 * page names `bg-bg-info` on purpose, as the utility a consumer would get
 * after adding an intent of their own.
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");

const tailwind = readFileSync(join(SRC, "theming", "tailwind.css"), "utf8");
const registered = new Set([...tailwind.matchAll(/--color-([\w-]+)\s*:/g)].map((m) => m[1]!));

const PREFIX = "(?:bg|text|border(?:-[xytrblse])?|ring|ring-offset|fill|stroke|outline|divide|placeholder|caret|accent|decoration)";
/** A named semantic colour utility, with an optional `/opacity`. */
const NAMED = new RegExp(`^${PREFIX}-((?:bg|fg|border|focus)-[a-z][\\w-]*?)(?:/\\d+)?$`);

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === "__screenshots__" ? [] : walk(p);
    return e.name.endsWith(".tsx") ? [p] : [];
  });

const failures: string[] = [];
let checked = 0;
for (const file of walk(SRC)) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const [, , body] of line.matchAll(/(["'`])((?:(?!\1).)*)\1/g)) {
      for (const token of body!.split(/\s+/)) {
        const utility = token.split(":").at(-1)!;
        const key = NAMED.exec(utility)?.[1];
        if (!key) continue;
        checked++;
        if (!registered.has(key)) failures.push(`${relative(ROOT, file)}:${i + 1}: \`${token}\` names \`--color-${key}\`, which the theme does not register`);
      }
    }
  });
}

if (failures.length > 0) {
  console.error(`\n✗ ${failures.length} colour class(es) name a colour that does not exist:\n`);
  for (const failure of failures) console.error(`  ${failure}`);
  console.error("\nTailwind drops these silently. Use a token the theme defines (see the `@theme` block in src/theming/tailwind.css).");
  process.exit(1);
}

console.log(`✓ ${checked} semantic colour classes in source all name a registered colour`);
