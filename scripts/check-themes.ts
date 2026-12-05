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
import { REFERENCE, type Theme, themes } from "./themes";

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

if (failures.length > 0) {
  console.error(`\n✗ ${failures.length} theme block(s) do not declare the whole contract:\n`);
  for (const failure of failures) console.error(`  ${failure}`);
  console.error(`\nThe contract is every token ${REFERENCE} declares outside its palette. Declare the missing ones, in the block named.`);
  process.exit(1);
}

const size = blocks.reduce((n, b) => n + contract[b].length, 0);
console.log(`✓ all ${all.length - 1} other themes declare the ${size} tokens ${REFERENCE} does (mode-free, light and dark)`);
