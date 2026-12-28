import { withThemeByDataAttribute } from "@storybook/addon-themes";
import type { Preview } from "@storybook/react-vite";
import { DocsPage } from "./DocsPage";
import { DEFAULT_THEME_NAME, themeNameToolbar, withThemeName } from "./theme-name";

import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./styles.css";

const preview: Preview = {
  globalTypes: { themeName: themeNameToolbar },
  initialGlobals: { themeName: DEFAULT_THEME_NAME },

  parameters: {
    options: {
      storySort: {
        // Three categories. Design System holds the system's own pages, in
        // reading order: Overview orients, Theming is the how-to, and the token
        // pages after it are the reference those two point into. Themes holds
        // one entry per theme, Linen first. Components holds the components.
        order: [
          "Design System",
          ["Overview", "Theming", "Create a Theme", "Theme Variables", "Typography", "Theme Check", "*"],
          "Themes",
          ["Linen", ["Colors", ["Docs", "Palette", "Semantic", "States"]], "*"],
          "Patterns",
          [
            "Overview",
            "Auth",
            ["Guide", "Sign in", "Minimal sign in", "Magic link", "Sign up", "Accept invite", "Two-factor", "Forgot password", "Check your email"],
            "Pricing",
            ["Guide", "Two tiers", "Plan cards", "Comparison table", "Usage-based", "Upgrade prompt", "Billing overview"],
            "Onboarding",
            ["Guide", "Single page", "Role choice", "Step wizard", "Checklist", "First run"],
            "List and detail",
            ["Guide", "Table", "Card grid", "Split view", "Detail page", "Detail in a sheet", "Loading", "Empty list"],
            "Forms",
            ["Guide", "Create", "Form in a dialog", "Long form", "Multi-step", "Validation"],
            "Dashboards",
            ["Guide", "Overview", "Analytics", "Operations"],
            "Team and permissions",
            ["Guide", "Members", "Invite", "Roles matrix"],
            "Knowledge base",
            [
              "Guide",
              "Search home",
              "Docs site",
              "For you",
              "Help centre",
              "Space overview",
              "Three columns",
              "Single column",
              "Explorer",
              "Quick search",
              "Search results",
              "Templates",
              "Edit a page",
              "Page history",
            ],
            "Errors and status",
            ["Guide", "Not found", "No access", "Something went wrong", "Maintenance", "Offline"],
            "Settings",
            ["Guide", "Stacked sections", "Tabs", "Sidebar", "Save models", "Danger zone"],
            "*",
          ],
          "Components",
          // By job, in roughly the order an app is built: act, collect input,
          // show data, give feedback, layer, move around, lay out.
          ["Actions", "Forms", "Dates & times", "Data display", "Charts", "Code", "Feedback", "Overlays", "Navigation", "Layout & text", "*"],
          "*",
        ],
      },
    },

    docs: {
      // One layout for every component — see DocsPage.tsx for why this is not
      // fifty-three MDX files. A component can still override it with its own
      // attached MDX page.
      page: DocsPage,
      // DocsPage shows the component-token reference in its own section.
      stories: { filter: (story: { parameters: Record<string, unknown> }) => !story.parameters.componentTokens },
    },

    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'error' - fail CI on a11y violations (the backlog is clear; keep it that way)
      // 'todo'  - report violations in the test UI only
      // 'off'   - skip a11y checks entirely
      test: "error",
      config: {
        rules: [
          {
            // New in the default set in axe 4.14, and too literal for us. It wants every visible word in the
            // name, so a card named "Open acme-website" fails for not reading out its status and owner too,
            // and it joins neighbouring elements without a space ("Drop files herePNG") before comparing.
            id: "label-content-name-mismatch",
            enabled: false,
          },
        ],
      },
    },
  },

  decorators: [
    withThemeName,
    withThemeByDataAttribute({
      themes: {
        light: "light",
        dark: "dark",
      },
      defaultTheme: "light",
      attributeName: "data-theme",
    }),
  ],
};

export default preview;
