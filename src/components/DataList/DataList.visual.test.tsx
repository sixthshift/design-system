import { describe, test } from "vitest";
import { composeStories, expectScreenshot, THEMES } from "../../testing/visual";
import * as stories from "./DataList.stories";

const { Sizes, WithActions, RichValues } = composeStories(stories);

describe("DataList", () => {
  test.for(THEMES)("sizes - %s", async (theme) => {
    await expectScreenshot(<Sizes />, "sizes", theme);
  });

  test.for(THEMES)("with actions - %s", async (theme) => {
    await expectScreenshot(<WithActions />, "with-actions", theme);
  });

  test.for(THEMES)("rich values - %s", async (theme) => {
    await expectScreenshot(<RichValues />, "rich-values", theme);
  });
});
