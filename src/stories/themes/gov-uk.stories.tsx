import type { Meta, StoryObj } from "@storybook/react-vite";
import * as views from "./views";

export default {
  title: "Design System/Themes/GOV.UK/Colors",
  parameters: { layout: "padded" },
  globals: { themeName: "gov-uk" },
} satisfies Meta;

export const Palette: StoryObj = views.Palette;
export const Semantic: StoryObj = views.Semantic;
export const States: StoryObj = views.States;
