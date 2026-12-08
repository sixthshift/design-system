/**
 * Every pattern page, under every theme, in both modes, held to the
 * the theme check's checks (../theme-check/checks.ts): nothing spills out
 * of its card, every tab stop shows focus, nothing logs an error, and text
 * clears contrast on what it actually sits on. The patterns are pages people
 * copy, so a pattern that breaks in one theme would be copied broken.
 */
import { composeStories } from "@storybook/react-vite";
import { render } from "@testing-library/react";
import axe from "axe-core";
import type { ComponentType } from "react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { page } from "vitest/browser";
import { invisibleFocus, overflowing, pageOverflow } from "../theme-check/checks";

// Every pattern story, found rather than listed, so a new pattern is checked
// the moment it exists.
const modules = import.meta.glob<Record<string, unknown>>("./**/*.stories.tsx", { eager: true });
const PATTERNS = Object.entries(modules).flatMap(([path, module]) =>
  Object.entries(composeStories(module as Parameters<typeof composeStories>[0])).map(
    ([name, Story]) => [`${path.replace(/^\.\/|\.stories\.tsx$/g, "")}/${name}`, Story as ComponentType] as const
  )
);

const files = import.meta.glob("../../../.storybook/themes/*.css", { eager: true });
const THEMES = ["linen", ...Object.keys(files).map((path) => path.replace(/^.*\/(.+)\.css$/, "$1"))];
// Desktop in both modes, and phone width once per theme: layout doesn't change
// with the mode, but a theme's borders and fonts can push a narrow page over.
// 375 is the narrowest common phone (Storybook's mobile1 is 320 wide, but
// nothing ships for that any more).
const VIEWPORTS = { desktop: [1280, 900], phone: [375, 812] } as const;
const CASES = THEMES.flatMap((theme) => [
  ...(["light", "dark"] as const).map((mode) => ({ theme, mode, viewport: "desktop" as const, name: `${theme} ${mode}` })),
  { theme, mode: "light" as const, viewport: "phone" as const, name: `${theme} phone` },
]);

describe("patterns under every theme", () => {
  afterEach(() => {
    document.documentElement.removeAttribute("data-theme-name");
    document.documentElement.setAttribute("data-theme", "light");
  });

  test.for(CASES)("$name", async ({ theme, mode, viewport }) => {
    const [width, height] = VIEWPORTS[viewport];
    await page.viewport(width, height);
    if (theme === "linen") document.documentElement.removeAttribute("data-theme-name");
    else document.documentElement.setAttribute("data-theme-name", theme);
    document.documentElement.setAttribute("data-theme", mode);

    const problems: Record<string, unknown> = {};
    for (const [name, Pattern] of PATTERNS) {
      const errors = vi.spyOn(console, "error").mockImplementation(() => {});
      const { unmount } = render(<Pattern />);
      // The whole document, not the render container: a dialog that opens with
      // the page (Invite) is portalled to the body and would be missed.
      const container = document.body;
      await document.fonts.ready;
      const logged = errors.mock.calls.map((call) => String(call[0]).slice(0, 200));
      errors.mockRestore();

      const contrast = await axe.run(container, { runOnly: { type: "rule", values: ["color-contrast"] }, resultTypes: ["violations"] });
      const focus = await invisibleFocus(container);
      const found = {
        overflow: overflowing(container),
        offscreen: pageOverflow(container),
        focus: focus.problems,
        errors: logged,
        contrast: contrast.violations.flatMap((v) => v.nodes.map((node) => `${node.target.join(" ")}: ${node.any[0]?.message ?? v.help}`)),
      };
      if (Object.values(found).some((list) => list.length > 0)) problems[name] = found;
      // A floor, so a pattern that stops rendering its controls fails loudly.
      // One: a status page can rightly have a single way forward.
      expect(focus.checked, `${name}: tab stops checked`).toBeGreaterThanOrEqual(1);
      unmount();
    }
    expect(problems).toEqual({});
  });
});
