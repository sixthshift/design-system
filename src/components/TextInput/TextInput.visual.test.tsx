import { describe, test } from "vitest";
import { composeStories, expectScreenshot, THEMES } from "../../testing/visual";
import * as stories from "./TextInput.stories";

const { AllTypes, IconExamples, PasswordWithToggle, AllSizes, AllStates } = composeStories(stories);

describe("TextInput", () => {
  test.for(THEMES)("all types - %s", async (theme) => {
    await expectScreenshot(<AllTypes />, "all-types", theme);
  });

  test.for(THEMES)("icon examples - %s", async (theme) => {
    await expectScreenshot(<IconExamples />, "icon-examples", theme);
  });

  test.for(THEMES)("password with toggle - %s", async (theme) => {
    await expectScreenshot(<PasswordWithToggle />, "password-with-toggle", theme);
  });

  test.for(THEMES)("all sizes - %s", async (theme) => {
    await expectScreenshot(<AllSizes />, "all-sizes", theme);
  });

  test.for(THEMES)("all states - %s", async (theme) => {
    await expectScreenshot(<AllStates />, "all-states", theme);
  });
});
