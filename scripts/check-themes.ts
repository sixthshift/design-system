/**
 * Assert every theme declares the whole contract: each token the reference
 * theme (Linen) declares, in the same block kind.
 *
 * A missing token raises no error anywhere. In Storybook, where Linen is
 * always loaded underneath, a review theme that leaves one out silently shows
 * Linen's value. In a consumer that imports a different theme instead of
 * Linen, the token is undefined and whatever reads it renders nothing: no
 * fill, no border, no shadow. Neither is visible until someone happens to look
 * at the one state that uses the token.
 *
 * The contract is what Linen declares, minus its palette. Palette names
 * (`--color-sand-500`) are each theme's own choice, so they are not compared;
 * every other mode-free token (radius, shadows, fonts, `--theme-name`) and
 * every token in the light and dark blocks is.
 *
 * Extra tokens are allowed: a theme may define more than the contract, such
 * as its own palette or an intent of its own.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { REFERENCE, ROOT, type Theme, themes } from "./themes";

const all = themes();
const reference = all.find((t) => t.name === REFERENCE);
if (!reference) throw new Error(`no reference theme \`${REFERENCE}\` found under src/theme/`);

const isPalette = (name: string) => name.startsWith("--color-") || name === "--theme-version";

const blocks = ["root", "light", "dark"] as const satisfies readonly (keyof Theme)[];
const contract = Object.fromEntries(blocks.map((b) => [b, [...reference[b].keys()].filter((n) => !isPalette(n))])) as Record<(typeof blocks)[number], string[]>;

const failures: string[] = [];
for (const theme of all) {
  if (theme === reference) continue;
  for (const block of blocks) {
    const missing = contract[block].filter((name) => !theme[block].has(name));
    if (missing.length > 0) {
      failures.push(`${theme.files.join(" + ")}: ${block === "root" ? "mode-free" : block} block is missing ${missing.join(", ")}`);
    }
  }
}

// Every theme has its colour pages in Storybook (Design System/Themes/<name>):
// a stories file pinning its `themeName`, so a new theme can't be added with
// its palette and semantic tokens nowhere to look at.
for (const theme of all) {
  const page = join(ROOT, "src", "stories", "themes", `${theme.name}.stories.tsx`);
  if (!existsSync(page) || !readFileSync(page, "utf8").includes(`themeName: "${theme.name}"`)) {
    failures.push(`src/stories/themes/${theme.name}.stories.tsx: missing, or not pinned to \`themeName: "${theme.name}"\`. Copy another theme's file.`);
  }
}

if (failures.length > 0) {
  console.error(`\n✗ ${failures.length} theme problem(s):\n`);
  for (const failure of failures) console.error(`  ${failure}`);
  console.error(`\nThe contract is every token ${REFERENCE} declares outside its palette, plus a colours page per theme.`);
  process.exit(1);
}

const size = blocks.reduce((n, b) => n + contract[b].length, 0);
console.log(`✓ all ${all.length - 1} other themes declare the ${size} tokens ${REFERENCE} does (mode-free, light and dark)`);
