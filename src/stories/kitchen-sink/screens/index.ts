import { ContentScreen } from "./Content";
import { DashboardScreen } from "./Dashboard";
import { MediaScreen } from "./Media";
import { OverlaysScreen } from "./Overlays";
import { SchedulingScreen } from "./Scheduling";
import { SettingsScreen } from "./Settings";
import { StatesScreen } from "./States";
import { StressScreen } from "./Stress";
import { TeamScreen } from "./Team";

export { ContentScreen, DashboardScreen, MediaScreen, OverlaysScreen, SchedulingScreen, SettingsScreen, StatesScreen, StressScreen, TeamScreen };

/**
 * The screens in reading order. Kept out of the stories file, where every
 * named export is a story. `Everything` stacks them; the visual test walks them.
 */
export const SCREENS = [
  DashboardScreen,
  TeamScreen,
  SettingsScreen,
  SchedulingScreen,
  MediaScreen,
  ContentScreen,
  OverlaysScreen,
  StatesScreen,
  StressScreen,
] as const;
