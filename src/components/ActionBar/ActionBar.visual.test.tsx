import { describe, test } from "vitest";
import { composeStories, expectScreenshot, THEMES } from "../../testing/visual";
import * as stories from "./ActionBar.stories";

const { Default, Variants, Uses, Phone } = composeStories(stories);

describe("ActionBar", () => {
  test.for(THEMES)("default - %s", async (theme) => {
    await expectScreenshot(<Default />, "default", theme);
  });

  test.for(THEMES)("variants - %s", async (theme) => {
    await expectScreenshot(<Variants />, "variants", theme);
  });

  test.for(THEMES)("uses - %s", async (theme) => {
    await expectScreenshot(<Uses />, "uses", theme);
  });

  test.for(THEMES)("phone - %s", async (theme) => {
    await expectScreenshot(<Phone />, "phone", theme);
  });
});
