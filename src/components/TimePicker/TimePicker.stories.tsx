import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import type { ISODate, ISOTime } from "../../date-time";
import { componentTokensStory } from "../../stories/component-tokens/componentTokensStory";
import { DatePicker } from "../DatePicker";
import { TimePicker } from "./TimePicker";

const meta: Meta<typeof TimePicker> = {
  title: "Components/Dates & times/TimePicker",
  component: TimePicker,
  tags: ["autodocs"],
  parameters: {
    layout: "centered",
    docs: { subtitle: "Input trigger and scrollable columns for picking a wall-clock time" },
  },
};

export default meta;
type Story = StoryObj<typeof TimePicker>;

// =============================================================================
// Basic Stories
// =============================================================================

/**
 * Type or pick — the same value, two ways in.
 *
 * `0230p` fills the whole field: two digits for the hour, two for the minute,
 * `p` for PM. Nothing needs tabbing, and no format has to be guessed.
 */
export const TypeOrPick: Story = {
  render: function TypeOrPickStory() {
    const [observed, setObserved] = useState<ISOTime | undefined>();

    return (
      <div className="flex flex-col gap-4">
        <TimePicker onValueChange={setObserved} />
        <div className="text-fg-subtle text-sm">Value: {observed ?? "none — a half-typed time is not a value"}</div>
      </div>
    );
  },
};

/**
 * `0230p` fills the whole field, typed in a real browser.
 */
export const TypingPlay: Story = {
  render: () => <TimePicker />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole("group", { name: "Time" });

    await userEvent.click(field);
    await expect(canvas.getByRole("spinbutton", { name: "Hour" })).toHaveFocus();

    await userEvent.keyboard("0230p");
    await expect(field).toHaveTextContent("02:30 PM");
  },
};

export const Default: Story = {
  render: () => <TimePicker />,
};

export const WithDefaultValue: Story = {
  render: () => <TimePicker defaultValue={"14:30"} />,
};

export const Controlled: Story = {
  render: function ControlledStory() {
    const [value, setValue] = useState<ISOTime | undefined>("09:00");

    return (
      <div className="flex flex-col gap-4">
        <TimePicker value={value} onValueChange={setValue} />
        <div className="text-fg-subtle text-sm">Selected: {value ?? "none"}</div>
      </div>
    );
  },
};

export const Disabled: Story = {
  render: () => <TimePicker isDisabled />,
};

export const Invalid: Story = {
  render: () => <TimePicker aria-invalid />,
};

/** `size` sets the field's height and type size, matching Button's `sm`/`md`/`lg`. */
export const AllSizes: Story = {
  render: () => (
    <div className="flex flex-col items-start gap-3">
      <TimePicker size="sm" defaultValue="09:30" />
      <TimePicker defaultValue="09:30" />
      <TimePicker size="lg" defaultValue="09:30" />
    </div>
  ),
};

// =============================================================================
// Clock Format Stories
// =============================================================================

export const TwelveHourFormat: Story = {
  render: () => <TimePicker clockFormat="12h" defaultValue={"14:30"} />,
};

export const TwentyFourHourFormat: Story = {
  render: () => <TimePicker clockFormat="24h" defaultValue={"14:30"} />,
};

// =============================================================================
// Minute Step Stories
// =============================================================================

export const FiveMinuteSteps: Story = {
  render: () => <TimePicker minuteStep={5} defaultValue={"14:30"} />,
};

export const FifteenMinuteSteps: Story = {
  render: () => <TimePicker minuteStep={15} defaultValue={"14:30"} />,
};

export const ThirtyMinuteSteps: Story = {
  render: () => <TimePicker minuteStep={30} defaultValue={"14:00"} />,
};

// =============================================================================
// With Seconds
// =============================================================================

export const WithSeconds: Story = {
  render: () => <TimePicker format="HH:mm:ss" defaultValue={"14:30:45"} />,
};

export const WithSecondsTwentyFourHour: Story = {
  render: () => <TimePicker format="HH:mm:ss" clockFormat="24h" defaultValue={"14:30:45"} />,
};

// =============================================================================
// With Constraints
// =============================================================================

export const WithMinTime: Story = {
  render: () => <TimePicker minTime={"09:00"} />,
};

export const WithMaxTime: Story = {
  render: () => <TimePicker maxTime={"17:00"} />,
};

export const BusinessHours: Story = {
  render: () => <TimePicker minTime={"09:00"} maxTime={"17:00"} minuteStep={15} />,
};

// =============================================================================
// With Presets
// =============================================================================

export const WithPresets: Story = {
  render: () => (
    <TimePicker
      presets={[
        { label: "Morning", value: "09:00" },
        { label: "Noon", value: "12:00" },
        { label: "Afternoon", value: "14:00" },
        { label: "Evening", value: "18:00" },
      ]}
    />
  ),
};

export const MeetingScheduler: Story = {
  render: function MeetingSchedulerStory() {
    const [value, setValue] = useState<ISOTime | undefined>();

    return (
      <div className="flex flex-col gap-4">
        <TimePicker
          value={value}
          onValueChange={setValue}
          minuteStep={30}
          minTime={"08:00"}
          maxTime={"18:00"}
          presets={[
            { label: "Start of day", value: "08:00" },
            { label: "Morning", value: "10:00" },
            { label: "Lunch", value: "12:00" },
            { label: "Afternoon", value: "14:00" },
            { label: "End of day", value: "17:00" },
          ]}
        />
        <div className="text-fg-subtle text-sm">Meeting time: {value ?? "not set"}</div>
      </div>
    );
  },
};

// =============================================================================
// Form Integration
// =============================================================================

export const InForm: Story = {
  render: function InFormStory() {
    const [submitted, setSubmitted] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();
      const formData = new FormData(e.currentTarget);
      setSubmitted(formData.get("appointmentTime") as string);
    };

    return (
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="appointmentTime" className="font-medium text-sm">
            Appointment Time
          </label>
          <TimePicker name="appointmentTime" defaultValue={"10:30"} />
        </div>
        <button type="submit" className="rounded-md bg-bg-brand px-4 py-2 font-medium text-fg-on-brand text-sm">
          Submit
        </button>
        {submitted && <div className="text-fg-subtle text-sm">Submitted value: {submitted}</div>}
      </form>
    );
  },
};

// =============================================================================
// Combined with DatePicker
// =============================================================================

export const DateTimeExample: Story = {
  render: function DateTimeExampleStory() {
    const [date, setDate] = useState<ISODate | undefined>("2025-01-15");
    const [time, setTime] = useState<ISOTime | undefined>("14:30");

    return (
      <div className="flex flex-col gap-4">
        <div className="flex gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="datetime-date" className="font-medium text-sm">
              Date
            </label>
            <DatePicker value={date} onValueChange={setDate} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="datetime-time" className="font-medium text-sm">
              Time
            </label>
            <TimePicker value={time} onValueChange={setTime} />
          </div>
        </div>
        <div className="text-fg-subtle text-sm">DateTime: {date && time ? `${date.toString()}T${time.toString()}` : "not set"}</div>
      </div>
    );
  },
};

// =============================================================================
// Custom Width
// =============================================================================

export const CustomWidth: Story = {
  render: () => <TimePicker className="w-40" />,
};

export const FullWidth: Story = {
  render: () => (
    <div className="w-80">
      <TimePicker className="w-full" />
    </div>
  ),
};

export const ComponentTokens = componentTokensStory("time-picker-panel", "time-picker-column", "time-picker-option", "time-picker-preset");
