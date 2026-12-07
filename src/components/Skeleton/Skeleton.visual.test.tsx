import { describe, test } from "vitest";
import { composeStories, expectScreenshot, THEMES } from "../../testing/visual";
import * as stories from "./Skeleton.stories";

const { Composed } = composeStories(stories);

describe("Skeleton", () => {
  test.for(THEMES)("composed - %s", async (theme) => {
    await expectScreenshot(<Composed />, "composed", theme);
  });
});
