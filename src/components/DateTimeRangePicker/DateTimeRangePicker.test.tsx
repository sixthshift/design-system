/// <reference types="@testing-library/jest-dom" />

import { render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as TemporalModule from "../../date-time";
import {
  addDaysISO,
  addHoursISO,
  fromISOInstant,
  type ISODate,
  type ISOInstantRange,
  isInstantString,
  startOfMonthISO,
  Temporal,
  toISOInstant,
} from "../../date-time";
import { DateTimeRangePicker } from "./DateTimeRangePicker";
import type { DateTimeRangeValue } from "./datetimerangepicker.types";

function isoDay(day: number, base: ISODate = "2025-01-15"): ISODate {
  return addDaysISO(startOfMonthISO(base), day - 1);
}

function getDay(container: HTMLElement, day: number, base?: ISODate): HTMLElement {
  const date = isoDay(day, base);
  const el = container.querySelector(`[data-date="${date}"]`);
  if (!el) throw new Error(`Day button for ${date} not found`);
  return el as HTMLElement;
}

describe("DateTimeRangePicker", () => {
  // Mock today/now to be fixed dates for test stability
  const MOCK_TODAY = Temporal.PlainDate.from("2025-01-15");
  const MOCK_NOW = Temporal.Instant.from("2025-01-15T12:00:00Z");

  beforeEach(() => {
    vi.spyOn(TemporalModule, "today").mockReturnValue(MOCK_TODAY);
    vi.spyOn(TemporalModule, "now").mockReturnValue(MOCK_NOW);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });
  const startField = () => screen.getByRole("group", { name: "Start date and time" });
  const endField = () => screen.getByRole("group", { name: "End date and time" });
  const openPicker = (user: ReturnType<typeof userEvent.setup>) => user.click(screen.getByRole("button", { name: "Open picker for start date and time" }));

  // =============================================================================
  // Rendering & Basic Interaction (8 tests)
  // =============================================================================

  it("renders both ends as empty segmented fields", () => {
    render(<DateTimeRangePicker />);

    expect(startField().textContent).toBe("mm/dd/yyyy hh:mm --");
    expect(endField().textContent).toBe("mm/dd/yyyy hh:mm --");
  });

  it("opens popup on click", async () => {
    const user = userEvent.setup();
    render(<DateTimeRangePicker />);

    await openPicker(user);

    // Should open a dialog/popup
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
  });

  it("shows calendar in popup", async () => {
    const user = userEvent.setup();
    render(<DateTimeRangePicker />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");
    // Should have calendar with month/year navigation
    expect(within(dialog).getByRole("grid")).toBeInTheDocument();
  });

  it("shows two time pickers in popup (start and end)", async () => {
    const user = userEvent.setup();
    render(<DateTimeRangePicker />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");
    // Should have start and end time sections
    expect(dialog.textContent).toContain("Start Time");
    expect(dialog.textContent).toContain("End Time");
    // Should have hour/minute columns for both
    const hourLabels = within(dialog).getAllByText("Hour");
    expect(hourLabels).toHaveLength(2); // One for start, one for end
  });

  it("closes on escape key", async () => {
    const user = userEvent.setup();
    render(<DateTimeRangePicker />);

    await openPicker(user);

    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes when clicking outside", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <div data-testid="outside">Outside</div>
        <DateTimeRangePicker />
      </div>
    );

    await openPicker(user);

    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.click(screen.getByTestId("outside"));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("displays selected datetime range in input", () => {
    const from = "2025-01-15T14:30:00Z";
    const to = "2025-01-20T16:45:00Z";

    render(<DateTimeRangePicker defaultValue={{ from, to }} />);

    // Dates/times may vary by timezone, so match the shape.
    expect(startField().textContent).toMatch(/^\d{2}\/\d{2}\/2025 \d{2}:\d{2} (AM|PM)$/);
    expect(endField().textContent).toMatch(/^\d{2}\/\d{2}\/2025 \d{2}:\d{2} (AM|PM)$/);
  });

  it("clears value when clear button clicked", async () => {
    const user = userEvent.setup();
    const from = "2025-01-15T14:30:00Z";
    const to = "2025-01-20T16:45:00Z";
    const onValueChange = vi.fn();

    render(<DateTimeRangePicker defaultValue={{ from, to }} onValueChange={onValueChange} />);

    expect(startField().textContent).not.toContain("mm/dd/yyyy");

    // Each end clears on its own; clearing the last one clears the range.
    await user.click(screen.getByRole("button", { name: "Clear end date and time" }));
    await user.click(screen.getByRole("button", { name: "Clear start date and time" }));

    expect(startField().textContent).toBe("mm/dd/yyyy hh:mm --");
    expect(onValueChange).toHaveBeenLastCalledWith(undefined);
  });

  // =============================================================================
  // Range Selection (6 tests)
  // =============================================================================

  it("selects start and end dates", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(<DateTimeRangePicker onValueChange={onValueChange} />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");
    const grid = within(dialog).getByRole("grid");

    // Select start date (15th)
    const startDate = getDay(grid, 15);
    await user.click(startDate);

    // Select end date (20th)
    const endDate = getDay(grid, 20);
    await user.click(endDate);

    // Give the calendar time to update
    await new Promise((resolve) => setTimeout(resolve, 100));

    // Click Apply to commit the selection
    const applyButton = within(dialog).getByRole("button", { name: /apply/i });
    await user.click(applyButton);

    // Should have both dates selected (as Instant values)
    expect(onValueChange).toHaveBeenCalled();
    const lastCall = onValueChange.mock.calls[onValueChange.mock.calls.length - 1]?.[0] as DateTimeRangeValue;
    expect(lastCall).toBeDefined();

    expect(isInstantString(lastCall.from)).toBe(true);
    expect(lastCall.to).toBeDefined();
    expect(isInstantString(lastCall.to)).toBe(true);

    // Convert to zoned datetime to check the day
    const tz = Temporal.Now.timeZoneId();
    const fromDate = fromISOInstant(lastCall.from!).toZonedDateTimeISO(tz).toPlainDate();
    const toDate = fromISOInstant(lastCall.to!).toZonedDateTimeISO(tz).toPlainDate();
    expect(fromDate.day).toBe(15);
    expect(toDate.day).toBe(20);
  });

  it("selects start and end times", async () => {
    const user = userEvent.setup();
    const from = "2025-01-15T00:00:00Z";
    const to = "2025-01-20T00:00:00Z";
    const onValueChange = vi.fn();

    render(<DateTimeRangePicker defaultValue={{ from, to }} onValueChange={onValueChange} />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");

    // Get all listboxes (time columns)
    const listboxes = within(dialog).getAllByRole("listbox");

    // Select start time: 2 PM (14:00)
    const startHourBox = listboxes[0]!; // First listbox is start hour
    const startHours = within(startHourBox).getAllByRole("option");
    const startHour2PM = startHours.find((btn) => btn.textContent === "02");
    expect(startHour2PM).toBeTruthy();
    await user.click(startHour2PM!);

    // Select start minute: 30
    const startMinuteBox = listboxes[1]!; // Second listbox is start minute
    const startMinutes = within(startMinuteBox).getAllByRole("option");
    const startMin30 = startMinutes.find((btn) => btn.textContent === "30");
    expect(startMin30).toBeTruthy();
    await user.click(startMin30!);

    // Select start period: PM
    const startPM = within(dialog).getAllByText("PM")[0]!;
    await user.click(startPM);

    // Select end time: 4 PM (16:00)
    const endHourBox = listboxes[2]!; // Third listbox is end hour
    const endHours = within(endHourBox).getAllByRole("option");
    const endHour4PM = endHours.find((btn) => btn.textContent === "04");
    expect(endHour4PM).toBeTruthy();
    await user.click(endHour4PM!);

    // Select end minute: 45
    const endMinuteBox = listboxes[3]!; // Fourth listbox is end minute
    const endMinutes = within(endMinuteBox).getAllByRole("option");
    const endMin45 = endMinutes.find((btn) => btn.textContent === "45");
    expect(endMin45).toBeTruthy();
    await user.click(endMin45!);

    // Select end period: PM
    const endPM = within(dialog).getAllByText("PM")[1]!;
    await user.click(endPM);

    // Click Apply to commit changes
    const applyButton = within(dialog).getByRole("button", { name: /apply/i });
    await user.click(applyButton);

    // Verify times were set (convert Instant to PlainDateTime to check time)
    expect(onValueChange).toHaveBeenCalled();
    const lastCall = onValueChange.mock.calls[onValueChange.mock.calls.length - 1]?.[0] as DateTimeRangeValue;
    expect(lastCall).toBeDefined();
    expect(isInstantString(lastCall.from)).toBe(true);
    expect(isInstantString(lastCall.to)).toBe(true);

    const tz = Temporal.Now.timeZoneId();
    const fromDateTime = fromISOInstant(lastCall.from!).toZonedDateTimeISO(tz).toPlainDateTime();
    const toDateTime = fromISOInstant(lastCall.to!).toZonedDateTimeISO(tz).toPlainDateTime();
    expect(fromDateTime.hour).toBe(14);
    expect(fromDateTime.minute).toBe(30);
    expect(toDateTime.hour).toBe(16);
    expect(toDateTime.minute).toBe(45);
  });

  it("updates display with complete datetime range", async () => {
    const user = userEvent.setup();
    render(<DateTimeRangePicker />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");
    const grid = within(dialog).getByRole("grid");

    // Select date range
    const startDate = getDay(grid, 15);
    await user.click(startDate);
    const endDate = getDay(grid, 20);
    await user.click(endDate);

    // Click Apply to commit the range
    const applyButton = within(dialog).getByRole("button", { name: /apply/i });
    await user.click(applyButton);

    // Both fields should display their end (dates may vary by timezone)
    expect(startField().textContent).toMatch(/^\d{2}\/15\/\d{4}/);
    expect(endField().textContent).toMatch(/^\d{2}\/20\/\d{4}/);
  });

  it("handles partial range (only start datetime selected)", async () => {
    const user = userEvent.setup();
    render(<DateTimeRangePicker />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");
    const grid = within(dialog).getByRole("grid");

    // Select only start date
    const startDate = getDay(grid, 15);
    await user.click(startDate);

    // Click Apply to commit partial range
    const applyButton = within(dialog).getByRole("button", { name: /apply/i });
    await user.click(applyButton);

    // A partial range is now self-evident: one field filled, the other empty.
    expect(startField().textContent).toMatch(/^\d{2}\/15\/\d{4}/);
    expect(endField().textContent).toBe("mm/dd/yyyy hh:mm --");
  });

  it("allows clearing and re-selecting range", async () => {
    const user = userEvent.setup();
    const from = "2025-01-15T14:30:00Z";
    const to = "2025-01-20T16:45:00Z";

    render(<DateTimeRangePicker defaultValue={{ from, to }} />);

    expect(startField().textContent).not.toContain("mm/dd/yyyy");

    // Clear both ends
    await user.click(screen.getByRole("button", { name: "Clear end date and time" }));
    await user.click(screen.getByRole("button", { name: "Clear start date and time" }));
    expect(startField().textContent).toBe("mm/dd/yyyy hh:mm --");

    // Re-select a new range
    await openPicker(user);
    const dialog = screen.getByRole("dialog");
    const grid = within(dialog).getByRole("grid");

    const newStartDate = getDay(grid, 10);
    await user.click(newStartDate);
    const newEndDate = getDay(grid, 12);
    await user.click(newEndDate);

    // Apply the changes
    const applyButton = within(dialog).getByRole("button", { name: /apply/i });
    await user.click(applyButton);

    expect(startField().textContent).toMatch(/^\d{2}\/10\/\d{4}/);
    expect(endField().textContent).toMatch(/^\d{2}\/12\/\d{4}/);
  });

  it("validates that end datetime is after start datetime", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(<DateTimeRangePicker onValueChange={onValueChange} />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");
    const grid = within(dialog).getByRole("grid");

    // Select start date (20th)
    const startDate = getDay(grid, 20);
    await user.click(startDate);

    // Try to select earlier end date (15th) - should be prevented or adjusted
    const endDate = getDay(grid, 15);
    await user.click(endDate);

    // Apply the changes to trigger onValueChange
    const applyButton = within(dialog).getByRole("button", { name: /apply/i });
    await user.click(applyButton);

    // Should swap dates or prevent invalid selection
    expect(onValueChange).toHaveBeenCalled();
    const lastCall = onValueChange.mock.calls[onValueChange.mock.calls.length - 1]?.[0] as DateTimeRangeValue;
    expect(lastCall).toBeDefined();
    if (lastCall.from && lastCall.to) {
      expect(Temporal.Instant.compare(fromISOInstant(lastCall.from), fromISOInstant(lastCall.to))).toBeLessThanOrEqual(0);
    }
  });

  // =============================================================================
  // Presets (4 tests)
  // =============================================================================

  it("shows default presets", async () => {
    const user = userEvent.setup();
    render(<DateTimeRangePicker />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");

    // Should show preset buttons
    expect(within(dialog).getByText("Last hour")).toBeInTheDocument();
    expect(within(dialog).getByText("Last 24 hours")).toBeInTheDocument();
    expect(within(dialog).getByText("Last 7 days")).toBeInTheDocument();
  });

  it("applies preset when clicked", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(<DateTimeRangePicker onValueChange={onValueChange} />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");
    const presetButton = within(dialog).getByText("Last 24 hours");
    await user.click(presetButton);

    // Should have called onValueChange with preset value
    expect(onValueChange).toHaveBeenCalled();
    const range = onValueChange.mock.calls[onValueChange.mock.calls.length - 1]?.[0] as DateTimeRangeValue;
    expect(range).toBeDefined();
    expect(range.from).toBeDefined();
    expect(range.to).toBeDefined();

    // Verify range is approximately 24 hours
    if (range.from && range.to) {
      const duration = fromISOInstant(range.from).until(fromISOInstant(range.to));
      expect(Math.abs(duration.total("hours") - 24)).toBeLessThan(1);
    }
  });

  it("accepts custom presets", async () => {
    const user = userEvent.setup();
    const customPresets = [
      {
        label: "Next Week",
        value: () => {
          const now = toISOInstant(TemporalModule.now());
          const nextWeek = addHoursISO(now, 7 * 24);
          return { from: now, to: nextWeek };
        },
      },
    ];

    render(<DateTimeRangePicker presets={customPresets} />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Next Week")).toBeInTheDocument();
  });

  it("hides presets when showPresets is false", async () => {
    const user = userEvent.setup();
    render(<DateTimeRangePicker showPresets={false} />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");

    // Should NOT show preset buttons
    expect(within(dialog).queryByText("Last hour")).not.toBeInTheDocument();
    expect(within(dialog).queryByText("Last 24 hours")).not.toBeInTheDocument();
  });

  // =============================================================================
  // Constraints (6 tests)
  // =============================================================================

  it("respects minDate constraint", async () => {
    const user = userEvent.setup();
    const minDate = "2025-01-15";

    render(<DateTimeRangePicker minDate={minDate} />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");
    const grid = within(dialog).getByRole("grid");

    // Dates before minDate should be disabled
    const date10 = getDay(grid, 10);
    expect(date10).toBeDisabled();

    // Dates on or after minDate should be enabled
    const date15 = getDay(grid, 15);
    expect(date15).not.toBeDisabled();
  });

  it("respects maxDate constraint", async () => {
    const user = userEvent.setup();
    const maxDate = "2025-01-20";

    render(<DateTimeRangePicker maxDate={maxDate} />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");
    const grid = within(dialog).getByRole("grid");

    // Dates after maxDate should be disabled
    const date25 = getDay(grid, 25);
    expect(date25).toBeDisabled();

    // Dates on or before maxDate should be enabled
    const date20 = getDay(grid, 20);
    expect(date20).not.toBeDisabled();
  });

  it("disables dates based on disabledDates matcher", async () => {
    const user = userEvent.setup();
    const isWeekend = { dayOfWeek: ["sat", "sun"] } as const;

    render(<DateTimeRangePicker disabledDates={isWeekend} />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");
    const grid = within(dialog).getByRole("grid");

    // Find a weekend date and verify it's disabled
    // Jan 18, 2025 is a Saturday
    const saturday = getDay(grid, 18);
    expect(saturday).toBeDisabled();

    // Jan 19, 2025 is a Sunday
    const sunday = getDay(grid, 19);
    expect(sunday).toBeDisabled();
  });

  it("respects minTime constraint for both pickers", async () => {
    const user = userEvent.setup();
    // 10:00 in the test timezone (New York, UTC-5 in January), so both hour
    // columns open on AM and "08" means 8 AM, before minTime.
    const from = "2025-01-15T15:00:00Z";
    const to = "2025-01-20T15:00:00Z";
    const minTime = "09:00:00";

    render(<DateTimeRangePicker defaultValue={{ from, to }} minTime={minTime} />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");

    // Get all listboxes
    const listboxes = within(dialog).getAllByRole("listbox");

    // Get start time hour column and check that hours before 9 AM are disabled
    const startHourBox = listboxes[0]!;
    const hour8 = within(startHourBox)
      .getAllByRole("option")
      .find((btn) => btn.textContent === "08");
    expect(hour8).toBeDisabled();

    // Get end time hour column and verify same constraint
    const endHourBox = listboxes[2]!; // Third listbox is end hour (0=start hour, 1=start min, 2=end hour)
    const hour8End = within(endHourBox)
      .getAllByRole("option")
      .find((btn) => btn.textContent === "08");
    expect(hour8End).toBeDisabled();
  });

  it("respects maxTime constraint for both pickers", async () => {
    const user = userEvent.setup();
    const from = "2025-01-15T00:00:00Z";
    const to = "2025-01-20T00:00:00Z";
    const maxTime = "17:00:00";

    render(<DateTimeRangePicker defaultValue={{ from, to }} maxTime={maxTime} />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");

    // Switch to PM to test evening hours
    const pmButtons = within(dialog).getAllByText("PM");
    await user.click(pmButtons[0]!); // Switch start time to PM

    // Get all listboxes
    const listboxes = within(dialog).getAllByRole("listbox");

    // In 12h format with PM selected, hour 6 PM (18:00) is after maxTime 17:00, should be disabled
    const startHourBox = listboxes[0]!;
    const hour6PM = within(startHourBox)
      .getAllByRole("option")
      .find((btn) => btn.textContent === "06");
    expect(hour6PM).toBeDisabled();

    // Switch end time to PM and verify same constraint
    await user.click(pmButtons[1]!); // Switch end time to PM
    const endHourBox = listboxes[2]!; // Third listbox is end hour
    const hour6EndPM = within(endHourBox)
      .getAllByRole("option")
      .find((btn) => btn.textContent === "06");
    expect(hour6EndPM).toBeDisabled();
  });

  it("respects minuteStep in both time pickers", async () => {
    const user = userEvent.setup();
    const from = "2025-01-15T14:00:00Z";
    const to = "2025-01-20T16:00:00Z";

    render(<DateTimeRangePicker defaultValue={{ from, to }} minuteStep={15} />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");

    // Get all listboxes
    const listboxes = within(dialog).getAllByRole("listbox");

    // Get start time minute column (second listbox)
    const startMinuteBox = listboxes[1]!;
    const startMinutes = within(startMinuteBox).getAllByRole("option");

    // Should only have 00, 15, 30, 45
    expect(startMinutes).toHaveLength(4);
    expect(startMinutes.some((btn) => btn.textContent === "00")).toBe(true);
    expect(startMinutes.some((btn) => btn.textContent === "15")).toBe(true);
    expect(startMinutes.some((btn) => btn.textContent === "30")).toBe(true);
    expect(startMinutes.some((btn) => btn.textContent === "45")).toBe(true);

    // Get end time minute column (fourth listbox)
    const endMinuteBox = listboxes[3]!;
    const endMinutes = within(endMinuteBox).getAllByRole("option");

    // Should only have 00, 15, 30, 45
    expect(endMinutes).toHaveLength(4);
  });

  // =============================================================================
  // Time Format (3 tests)
  // =============================================================================

  it("displays in 12-hour format with AM/PM", () => {
    const from = "2025-01-15T14:30:00Z";
    const to = "2025-01-20T16:45:00Z";

    render(<DateTimeRangePicker defaultValue={{ from, to }} clockFormat="12h" />);

    expect(startField().textContent).toMatch(/\d{2}:\d{2} (AM|PM)$/);
  });

  it("displays in 24-hour format", () => {
    const from = "2025-01-15T14:30:00Z";
    const to = "2025-01-20T16:45:00Z";

    render(<DateTimeRangePicker defaultValue={{ from, to }} clockFormat="24h" />);

    expect(startField().textContent).toMatch(/\d{2}:\d{2}$/);
  });

  it("shows seconds when showSeconds is true", () => {
    const from = "2025-01-15T14:30:45Z";
    const to = "2025-01-20T16:45:30Z";

    render(<DateTimeRangePicker defaultValue={{ from, to }} showSeconds />);

    expect(startField().textContent).toMatch(/\d{2}:\d{2}:\d{2} (AM|PM)$/);
  });

  // =============================================================================
  // State Management (3 tests)
  // =============================================================================

  it("works as controlled component", () => {
    const from = "2025-01-15T14:30:00Z";
    const to = "2025-01-20T16:45:00Z";
    const onValueChange = vi.fn();

    const { rerender } = render(<DateTimeRangePicker value={{ from, to }} onValueChange={onValueChange} />);

    expect(startField().textContent).toMatch(/^01\/\d{2}\/2025/);

    // Update controlled value
    const newFrom = "2025-02-01T10:00:00Z";
    const newTo = "2025-02-05T12:00:00Z";
    rerender(<DateTimeRangePicker value={{ from: newFrom, to: newTo }} onValueChange={onValueChange} />);

    expect(startField().textContent).toMatch(/^02\/\d{2}\/2025/);
  });

  it("works as uncontrolled component with defaultValue", () => {
    const from = "2025-01-15T14:30:00Z";
    const to = "2025-01-20T16:45:00Z";

    render(<DateTimeRangePicker defaultValue={{ from, to }} />);

    expect(startField().textContent).toMatch(/^01\/\d{2}\/2025/);
  });

  it("calls onValueChange when range changes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(<DateTimeRangePicker onValueChange={onValueChange} />);

    await openPicker(user);

    const dialog = screen.getByRole("dialog");
    const grid = within(dialog).getByRole("grid");

    // Select a date
    const date15 = getDay(grid, 15);
    await user.click(date15);

    // Apply the changes to trigger onValueChange
    const applyButton = within(dialog).getByRole("button", { name: /apply/i });
    await user.click(applyButton);

    expect(onValueChange).toHaveBeenCalled();
  });

  // =============================================================================
  // Form Integration (2 tests)
  // =============================================================================

  it("submits datetime range values in form", async () => {
    const user = userEvent.setup();
    const from = "2025-01-15T14:30:00Z";
    const to = "2025-01-20T16:45:00Z";

    const handleSubmit = vi.fn((e: React.FormEvent) => {
      e.preventDefault();
      const formData = new FormData(e.target as HTMLFormElement);
      // The hidden inputs already carry canonical ISO instants, so there is
      // nothing for the consumer to parse — this is the whole point of the
      // string boundary.
      return {
        from: formData.get("range.from") as string | null,
        to: formData.get("range.to") as string | null,
      };
    });

    render(
      <form onSubmit={handleSubmit}>
        <DateTimeRangePicker name="range" defaultValue={{ from, to }} />
        <button type="submit">Submit</button>
      </form>
    );

    const submitButton = screen.getByRole("button", { name: "Submit" });
    await user.click(submitButton);

    expect(handleSubmit).toHaveBeenCalled();
    const result = handleSubmit.mock.results[0]!.value;
    expect(typeof result.from).toBe("string");
    expect(typeof result.to).toBe("string");
    expect(isInstantString(result.from)).toBe(true);
    expect(isInstantString(result.to)).toBe(true);
    expect(result.from).toMatch(/^2025-01-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
    expect(result.to).toMatch(/^2025-01-\d{2}T\d{2}:\d{2}:\d{2}Z$/);
  });

  it("uses name prop for form field", () => {
    const from = "2025-01-15T14:30:00Z";
    const to = "2025-01-20T16:45:00Z";

    render(<DateTimeRangePicker name="eventRange" defaultValue={{ from, to }} />);

    // Should have hidden inputs with name + ".from" and name + ".to"
    const hiddenInputs = document.querySelectorAll('input[type="hidden"]');
    expect(hiddenInputs).toHaveLength(2);

    const names = Array.from(hiddenInputs).map((input) => (input as HTMLInputElement).name);
    expect(names).toContain("eventRange.from");
    expect(names).toContain("eventRange.to");
  });

  // =============================================================================
  // Disabled & Invalid States (2 tests)
  // =============================================================================

  it("respects isDisabled prop", () => {
    render(<DateTimeRangePicker isDisabled />);

    expect(screen.getByRole("button", { name: "Open picker for start date and time" })).toBeDisabled();
    expect(startField()).toHaveAttribute("aria-disabled", "true");
  });

  it("applies invalid styling when aria-invalid is true", () => {
    render(<DateTimeRangePicker aria-invalid />);

    // Both fields carry the invalid state, in styling and to assistive tech.
    expect(startField()).toHaveAttribute("aria-invalid", "true");
    expect(endField()).toHaveAttribute("aria-invalid", "true");
    expect(startField().parentElement).toHaveAttribute("data-invalid", "true");
  });

  describe("typeable segments", () => {
    it("types each end independently", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(<DateTimeRangePicker onValueChange={onValueChange} />);

      await user.click(startField());
      await user.keyboard("1520260900a");
      await user.click(endField());
      await user.keyboard("1/6/20260530p");

      expect(startField().textContent).toBe("01/05/2026 09:00 AM");
      expect(endField().textContent).toBe("01/06/2026 05:30 PM");

      const range = onValueChange.mock.calls.at(-1)![0] as { from?: string; to?: string };
      expect(range.from).toBeDefined();
      expect(range.to).toBeDefined();
    });

    it("focuses a segment when either field is clicked anywhere", async () => {
      const user = userEvent.setup();
      render(<DateTimeRangePicker />);

      await user.click(endField());
      expect(document.activeElement).toBe(within(endField()).getByRole("spinbutton", { name: "Month" }));
    });
  });

  describe("Instant Range Value Handling", () => {
    it("accepts and displays Instant range values in user timezone", async () => {
      const range: ISOInstantRange = {
        from: "2025-01-24T16:00:00Z",
        to: "2025-01-24T23:30:00Z",
      };
      render(<DateTimeRangePicker value={range} />);

      // Should display both ends in the local timezone
      expect(startField().textContent).toMatch(/^01\/\d{2}\/2025/);
      expect(endField().textContent).toMatch(/^01\/\d{2}\/2025/);
    });

    it("calls onValueChange with a canonical UTC instant range when user selects dates", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<DateTimeRangePicker onValueChange={onValueChange} />);

      // Open picker
      await openPicker(user);
      const dialog = screen.getByRole("dialog");

      // Select start date (10th)
      await user.click(getDay(dialog, 10));
      // Select end date (15th)
      await user.click(getDay(dialog, 15));

      // Apply
      await user.click(within(dialog).getByRole("button", { name: /apply/i }));

      expect(onValueChange).toHaveBeenCalled();
      const result = onValueChange.mock.calls[0]?.[0];
      expect(result).toBeDefined();
      expect(result).toHaveProperty("from");
      expect(result).toHaveProperty("to");
      if (result?.from) {
        expect(isInstantString(result.from)).toBe(true);
      }
      if (result?.to) {
        expect(isInstantString(result.to)).toBe(true);
      }
    });

    it("preset ranges return canonical UTC instant strings", async () => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();
      render(<DateTimeRangePicker onValueChange={onValueChange} showPresets />);

      await openPicker(user);
      const dialog = screen.getByRole("dialog");

      // Click "Last 24 hours" preset
      await user.click(within(dialog).getByRole("button", { name: /last 24 hours/i }));

      expect(onValueChange).toHaveBeenCalled();
      const result = onValueChange.mock.calls[0]?.[0];
      expect(result).toBeDefined();
      expect(result?.from).toBeDefined();
      expect(result?.to).toBeDefined();
      expect(isInstantString(result?.from)).toBe(true);
      expect(isInstantString(result?.to)).toBe(true);
    });
  });
});

describe("DateTimeRangePicker — ref forwarding", () => {
  it("forwards ref to the trigger wrapper element", () => {
    const ref = vi.fn();
    render(<DateTimeRangePicker ref={ref} />);
    expect(ref).toHaveBeenCalledWith(expect.any(HTMLDivElement));
  });
});
