/**
 * Every kitchen-sink screen, under every theme, in both modes.
 *
 * The other suites hold one theme to account: the screenshots and the story
 * a11y runs are Linen's, and check:contrast reads tokens, not pixels. This
 * one renders the composed screens under all of them and fails on three
 * things a token check cannot see:
 *
 *   - content spilling out of its card (a long label, a fixed min-width, a
 *     theme's thicker border pushing something over);
 *   - controls in one `data-align-row` that are not all one height;
 *   - a tab stop that shows nothing when it takes keyboard focus;
 *   - an error logged while rendering;
 *   - axe's colour-contrast rule on the real render: text over the actual
 *     surface it lands on, translucent layers composited.
 *
 * No screenshots: 30 baselines per change would be noise. The point is a
 * fast yes/no per theme, with the failing element named.
 */
import { render } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { invisibleFocus, misaligned, overflowing } from "./checks";
import { Page } from "./Screen";
import { SCREENS } from "./screens";

// The review themes, scoped to `data-theme-name` exactly as Storybook loads
// them (.storybook/theme-name.ts). Linen is the base stylesheet.
const files = import.meta.glob("../../../.storybook/themes/*.css", { eager: true });
const THEMES = ["linen", ...Object.keys(files).map((path) => path.replace(/^.*\/(.+)\.css$/, "$1"))];
const MODES = ["light", "dark"] as const;
const CASES = THEMES.flatMap((theme) => MODES.map((mode) => ({ theme, mode, name: `${theme} ${mode}` })));

describe("kitchen sink under every theme", () => {
  beforeAll(async () => {
    await page.viewport(1280, 900);
  });

  afterEach(() => {
    document.documentElement.removeAttribute("data-theme-name");
    document.documentElement.setAttribute("data-theme", "light");
  });

  test.for(CASES)("$name", async ({ theme, mode }) => {
    if (theme === "linen") document.documentElement.removeAttribute("data-theme-name");
    else document.documentElement.setAttribute("data-theme-name", theme);
    document.documentElement.setAttribute("data-theme", mode);

    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(
      <Page>
        {SCREENS.map((Screen) => (
          <Screen key={Screen.name} />
        ))}
      </Page>
    );
    await document.fonts.ready;

    const logged = errors.mock.calls.map((call) => String(call[0]).slice(0, 200));
    errors.mockRestore();

    const contrast = await axe.run(container, { runOnly: { type: "rule", values: ["color-contrast"] }, resultTypes: ["violations"] });
    const lowContrast = contrast.violations.flatMap((violation) =>
      violation.nodes.map((node) => `${node.target.join(" ")}: ${node.any[0]?.message ?? violation.help}`)
    );

    const alignment = misaligned(container);
    const focus = await invisibleFocus(container);
    // Floors, so a selector that stops matching fails loudly instead of
    // passing by checking nothing.
    expect(alignment.checked).toBeGreaterThanOrEqual(4);
    expect(focus.checked).toBeGreaterThanOrEqual(100);

    expect({
      overflow: overflowing(container),
      alignment: alignment.problems,
      focus: focus.problems,
      errors: logged,
      contrast: lowContrast,
    }).toEqual({ overflow: [], alignment: [], focus: [], errors: [], contrast: [] });
  });
});
