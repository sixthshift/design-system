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
 * The contract is what Linen declares in its mode-free blocks: the five
 * role-named ramps (`--color-brand-500`), radius, shadows, borders, focus,
 * fonts and `--theme-name`. The semantic tokens come from
 * src/theming/mapping.css for every theme (scripts/themes.ts reads it under
 * each one), so the light and dark blocks are complete by construction and a
 * theme's own mode blocks hold only its departures.
 *
 * Extra tokens are allowed: a theme may define more than the contract, such
 * as a ramp of its own (`--color-yellow-*`) or an intent of its own.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { REFERENCE, ROOT, type Theme, themes } from "./themes";

const all = themes();
const reference = all.find((t) => t.name === REFERENCE);
if (!reference) throw new Error(`no reference theme \`${REFERENCE}\` found under src/theme/`);

/** A colour scale outside the five roles is the theme's own business, as is its version. */
const ROLE_RAMP = /^--color-(neutral|brand|success|warning|danger)-\d+$/;
// `--brand-pastel` is the mapping's own per-brand switch (src/theming/mapping.css), not something a theme must set.
const isPalette = (name: string) => (name.startsWith("--color-") && !ROLE_RAMP.test(name)) || name === "--theme-version" || name === "--brand-pastel";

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

// Every theme has its colour pages in Storybook (Themes/<name>):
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
  console.error(`\nThe contract is the five ramps and every mode-free token ${REFERENCE} declares, plus a colours page per theme.`);
  process.exit(1);
}

const ramps = contract.root.filter((name) => ROLE_RAMP.test(name)).length;
console.log(`✓ all ${all.length - 1} other themes declare the ${ramps} ramp steps and ${contract.root.length - ramps} mode-free tokens ${REFERENCE} does`);
