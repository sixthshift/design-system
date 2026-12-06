/// <reference types="vite/client" />
import type { Decorator } from "@storybook/react-vite";

/**
 * The toolbar's Theme menu: Linen plus every review theme in ./themes/.
 *
 * A review theme is one CSS file, ./themes/<id>.css, whose selectors are all
 * scoped to `:root[data-theme-name="<id>"]` (see ./themes/bramble.css for the
 * shape). The globs below load its CSS and list it in the menu, labelled with
 * its own `--theme-name` (the file name if it declares none). Its colour pages
 * are a one-line stories file in src/stories/themes/, which `check:themes`
 * requires. ./themes/README.md says what each one is for.
 *
 * Linen is the base stylesheet (./styles.css), so selecting it removes the
 * attribute rather than setting one. That keeps the default render identical to
 * what the screenshot and a11y suites have always seen. The light/dark toggle
 * is a separate attribute (`data-theme`), so every theme gets both modes.
 */
import.meta.glob("./themes/*.css", { eager: true });
const sources = import.meta.glob<string>("./themes/*.css", { eager: true, query: "?raw", import: "default" });

const themes = Object.entries(sources).map(([path, css]) => {
  const id = path.replace(/^\.\/themes\/(.+)\.css$/, "$1");
  return { id, label: css.match(/--theme-name:\s*"([^"]+)"/)?.[1] ?? id };
});

export const DEFAULT_THEME_NAME = "linen";

export const themeNameToolbar = {
  description: "Theme to render every story in",
  toolbar: {
    title: "Theme",
    icon: "paintbrush",
    items: [{ value: DEFAULT_THEME_NAME, title: "Linen" }, ...themes.map(({ id, label }) => ({ value: id, title: label }))],
    dynamicTitle: true,
  },
};

/**
 * Applied during render, not in an effect, for the same reason as
 * ./theme-attribute.ts: the attribute must be on <html> before anything reads
 * computed colours.
 */
export const withThemeName: Decorator = (storyFn, context) => {
  const id = typeof context.globals.themeName === "string" ? context.globals.themeName : DEFAULT_THEME_NAME;
  if (id === DEFAULT_THEME_NAME) document.documentElement.removeAttribute("data-theme-name");
  else document.documentElement.setAttribute("data-theme-name", id);
  return storyFn();
};
