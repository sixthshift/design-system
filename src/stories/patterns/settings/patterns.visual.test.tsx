/**
 * Every settings pattern, under every theme, in both modes, held to the
 * kitchen sink's checks (./../../kitchen-sink/checks.ts): nothing spills out
 * of its card, every tab stop shows focus, nothing logs an error, and text
 * clears contrast on what it actually sits on. The patterns are pages people
 * copy, so a pattern that breaks in one theme would be copied broken.
 */
import { composeStories } from "@storybook/react-vite";
import { render } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, beforeAll, describe, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { invisibleFocus, overflowing } from "../../kitchen-sink/checks";
import * as danger from "./DangerZone.stories";
import * as saves from "./SaveModels.stories";
import * as sidebar from "./SidebarNavigation.stories";
import * as stacked from "./StackedSections.stories";
import * as tabs from "./TabbedSections.stories";

const PATTERNS = [stacked, tabs, sidebar, saves, danger].flatMap((module) => Object.entries(composeStories(module)));

const files = import.meta.glob("../../../../.storybook/themes/*.css", { eager: true });
const THEMES = ["linen", ...Object.keys(files).map((path) => path.replace(/^.*\/(.+)\.css$/, "$1"))];
const CASES = THEMES.flatMap((theme) => (["light", "dark"] as const).map((mode) => ({ theme, mode, name: `${theme} ${mode}` })));

describe("settings patterns under every theme", () => {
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

    const problems: Record<string, unknown> = {};
    for (const [name, Pattern] of PATTERNS) {
      const errors = vi.spyOn(console, "error").mockImplementation(() => {});
      const { container, unmount } = render(<Pattern />);
      await document.fonts.ready;
      const logged = errors.mock.calls.map((call) => String(call[0]).slice(0, 200));
      errors.mockRestore();

      const contrast = await axe.run(container, { runOnly: { type: "rule", values: ["color-contrast"] }, resultTypes: ["violations"] });
      const focus = await invisibleFocus(container);
      const found = {
        overflow: overflowing(container),
        focus: focus.problems,
        errors: logged,
        contrast: contrast.violations.flatMap((v) => v.nodes.map((node) => `${node.target.join(" ")}: ${node.any[0]?.message ?? v.help}`)),
      };
      if (Object.values(found).some((list) => list.length > 0)) problems[name] = found;
      // A floor, so a pattern that stops rendering its controls fails loudly.
      expect(focus.checked, `${name}: tab stops checked`).toBeGreaterThanOrEqual(2);
      unmount();
    }
    expect(problems).toEqual({});
  });
});
