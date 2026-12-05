/**
 * Assert every border width in source is on the theme's two steps.
 *
 * The theme defines `--border-width-default` and `--border-width-thick`
 * (src/theme/<name>/theme.css). src/theming/tailwind.css points Tailwind's
 * `--default-border-width` at the first, which is what bare `border`,
 * `border-b`, `border-x`… read, and registers `border-thick` (and
 * `border-t-thick`…) for the second. A theme therefore thickens every outline
 * in the library by editing two lines.
 *
 * That only holds for classes that go through those steps. A numeric or
 * arbitrary width (`border-2`, `border-[3px]`) compiles to a literal no theme
 * can reach, and nothing errors: the edge just stays the same thickness while
 * everything around it follows the theme.
 *
 * Allowed: bare `border` and its side forms, `-thick`, `-0` (no border is
 * geometry, not a theme choice), and a component token,
 * `border-(length:--x)`. Colour and style utilities (`border-transparent`,
 * `border-dashed`, `border-(color:--x)`) are not widths and are ignored.
 *
 * Only quoted strings in `.tsx` and `.mdx` files are scanned, as in
 * check-radius.ts.
 */
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { themes } from "./themes";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src");

const STEPS = ["default", "thick"];
const SIDES = "(?:x|y|s|e|t|r|b|l)";
/** A width utility: `border-2`, `border-t-4`, `border-[3px]`, `border-x-(length:--x)`. */
const WIDTH = new RegExp(`^border(?:-${SIDES})?-(?:\\d+|\\[[^\\]]+\\]|\\(length:[^)]+\\))$`);
const ALLOWED = new RegExp(`^border(?:-${SIDES})?-(?:0|thick|\\(length:--[\\w-]+\\))$`);

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === "__screenshots__" ? [] : walk(p);
    return /\.(tsx|mdx)$/.test(e.name) ? [p] : [];
  });

const failures: string[] = [];

// The steps themselves: defined by every theme, and handed to Tailwind. A
// missing mapping makes bare `border` fall back to Tailwind's literal 1px, and
// `border-thick` generate nothing at all.
const tailwind = readFileSync(join(SRC, "theming", "tailwind.css"), "utf8");
for (const theme of themes()) {
  for (const step of STEPS) {
    if (!theme.root.has(`--border-width-${step}`)) failures.push(`${theme.files.join(" + ")}: defines no \`--border-width-${step}\`.`);
  }
}
if (!/--default-border-width:\s*var\(--border-width-default\)/.test(tailwind))
  failures.push("src/theming/tailwind.css: `--default-border-width` is not mapped to `var(--border-width-default)`, so bare `border` is a fixed 1px.");
if (!/--border-width-thick:\s*var\(--border-width-thick\)/.test(tailwind))
  failures.push("src/theming/tailwind.css: `--border-width-thick` is not registered, so `border-thick` compiles to nothing.");

for (const file of walk(SRC)) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const [, , body] of line.matchAll(/(["'`])((?:(?!\1).)*)\1/g)) {
      for (const token of body!.split(/\s+/)) {
        const utility = token.split(":").at(-1)!;
        if (!WIDTH.test(utility) || ALLOWED.test(utility)) continue;
        failures.push(`${relative(ROOT, file)}:${i + 1}: \`${token}\` is a border width no theme can reach`);
      }
    }
  });
}

if (failures.length > 0) {
  console.error(`\n✗ ${failures.length} border width problem(s):\n`);
  for (const failure of failures) console.error(`  ${failure}`);
  console.error("\nWrite bare `border` (the default step) or `border-thick`; `border-0` for none.");
  process.exit(1);
}

console.log("✓ every theme defines the default/thick border widths, Tailwind reads them, and every border width in source is on them");
