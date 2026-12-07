import { describe, test } from "vitest";
import { composeStories, expectScreenshot, THEMES } from "../../testing/visual";
import * as stories from "./Slider.stories";

const { States } = composeStories(stories);

describe("Slider", () => {
  test.for(THEMES)("states - %s", async (theme) => {
    await expectScreenshot(<States />, "states", theme);
  });
});
