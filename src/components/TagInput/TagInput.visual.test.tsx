import { describe, test } from "vitest";
import { composeStories, expectScreenshot, THEMES } from "../../testing/visual";
import * as stories from "./TagInput.stories";

const { Default, WithTags, AllSizes, AllStates, PillTags } = composeStories(stories);

describe("TagInput", () => {
  test.for(THEMES)("default - %s", async (theme) => {
    await expectScreenshot(<Default />, "default", theme);
  });

  test.for(THEMES)("with tags - %s", async (theme) => {
    await expectScreenshot(<WithTags />, "with-tags", theme);
  });

  test.for(THEMES)("all sizes - %s", async (theme) => {
    await expectScreenshot(<AllSizes />, "all-sizes", theme);
  });

  test.for(THEMES)("all states - %s", async (theme) => {
    await expectScreenshot(<AllStates />, "all-states", theme);
  });

  test.for(THEMES)("pill tags - %s", async (theme) => {
    await expectScreenshot(<PillTags />, "pill-tags", theme);
  });
});
