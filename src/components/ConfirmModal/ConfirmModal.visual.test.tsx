import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, test } from "vitest";
import { composeStories, expectViewportScreenshot, openByClick, THEMES } from "../../testing/visual";
import * as stories from "./ConfirmModal.stories";

const { Default, Running, WithField } = composeStories(stories);

const DELETE = { role: "dialog", name: "Delete acme-website?" };

// Viewport shots, because the dialog is portalled: see Modal.visual.test.tsx.
describe("ConfirmModal", () => {
  test.for(THEMES)("default - %s", async (theme) => {
    await expectViewportScreenshot(<Default />, "default", theme, openByClick("Delete project", DELETE));
  });

  test.for(THEMES)("running - %s", async (theme) => {
    await expectViewportScreenshot(<Running />, "running", theme, async (subject) => {
      await openByClick("Delete project", DELETE)(subject);
      // The page behind is hidden from roles while the dialog is open, so this is the dialog's own button.
      await userEvent.click(screen.getByRole("button", { name: "Delete project" }));
    });
  });

  test.for(THEMES)("with field - %s", async (theme) => {
    await expectViewportScreenshot(<WithField />, "with-field", theme, openByClick("Cancel order", { role: "dialog", name: "Cancel order 1042?" }));
  });
});
