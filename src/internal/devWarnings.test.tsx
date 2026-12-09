import { afterEach, describe, expect, it, vi } from "vitest";

// Each test loads a fresh copy: the warning prints once per message per module.
async function load() {
  vi.resetModules();
  return import("./devWarnings");
}

describe("warnIfUnnamed", () => {
  afterEach(() => vi.restoreAllMocks());

  it("warns when an icon-only control has no name", async () => {
    const { warnIfUnnamed } = await load();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    warnIfUnnamed("Button", { children: <svg aria-hidden="true" /> });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("Button: iconOnly with no accessible name"));
  });

  it("warns once per component, not once per render", async () => {
    const { warnIfUnnamed } = await load();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    warnIfUnnamed("Button", {});
    warnIfUnnamed("Button", {});
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["aria-label", { "aria-label": "Close" }],
    ["aria-labelledby", { "aria-labelledby": "close-label" }],
    ["title", { title: "Close" }],
    ["text among the children", { children: ["Close", <svg key="icon" aria-hidden="true" />] }],
    // biome-ignore lint/a11y/useAnchorContent: the aria-label alone naming the link is the case under test
    ["a name on an asChild child", { children: <a href="/" aria-label="Home" /> }],
  ])("stays quiet given %s", async (_, props) => {
    const { warnIfUnnamed } = await load();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    warnIfUnnamed("Button", props);
    expect(warn).not.toHaveBeenCalled();
  });

  it("doesn't count text a screen reader skips", async () => {
    const { warnIfUnnamed } = await load();
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    warnIfUnnamed("Button", { children: <span aria-hidden="true">×</span> });
    expect(warn).toHaveBeenCalled();
  });
});
