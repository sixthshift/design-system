import { describe, test } from "vitest";
import { composeStories, expectScreenshot, THEMES } from "../../testing/visual";
import * as stories from "./Avatar.stories";

const { AllSizes } = composeStories(stories);

describe("Avatar", () => {
  test.for(THEMES)("all-sizes - %s", async (theme) => {
    await expectScreenshot(<AllSizes />, "all-sizes", theme);
  });
});
