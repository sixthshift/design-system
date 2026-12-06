import type { StoryObj } from "@storybook/react-vite";
import * as PaletteStories from "../colors/palette/Palette.stories";
import * as SemanticStories from "../colors/semantic/Semantic.stories";

/**
 * The colour views every theme's page shows: the same stories the Linen docs
 * pages embed. They read whichever theme is active, so each theme's stories
 * file only has to pin its `themeName` global.
 */
type Story = StoryObj;

/** Every family as swatches, with each family's roles read from the semantic tokens, and the lightness spine under it. */
export const Palette: Story = {
  render: (args, context) => (
    <div className="flex flex-col gap-8">
      {PaletteStories.AllScales.render?.(args, context)}
      {PaletteStories.Spine.render?.(args, context)}
    </div>
  ),
};

/** Every semantic token in light and dark, side by side. */
export const Semantic: Story = { ...SemanticStories.AllTokens };

/** The interactive states of the semantic families. */
export const States: Story = { ...SemanticStories.InteractiveStates };
