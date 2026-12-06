/// <reference types="@testing-library/jest-dom" />
import { DatePicker } from "@sixthshift/design-system/date-picker";
import { DateTimePicker } from "@sixthshift/design-system/datetime-picker";
import { DateTimeRangePicker } from "@sixthshift/design-system/datetime-range-picker";
import { FormField } from "@sixthshift/design-system/form-field";
import { Input } from "@sixthshift/design-system/input";
import { NumberStepper } from "@sixthshift/design-system/number-stepper";
import { SearchInput } from "@sixthshift/design-system/search-input";
import { Select } from "@sixthshift/design-system/select";
import { TagInput } from "@sixthshift/design-system/tag-input";
import { Textarea } from "@sixthshift/design-system/textarea";
import { TimePicker } from "@sixthshift/design-system/time-picker";
import { render } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { fieldBox } from "./field";

// The fields are one family: these are the contracts every member keeps, held
// in one place so a new field (or a drifting one) fails next to its siblings.

const noop = () => {};
const options = [{ value: "a", label: "A" }];

/** Every field, rendered with the given extra props. */
const FIELDS: Record<string, (props: Record<string, unknown>) => ReactElement> = {
  Input: (p) => <Input aria-label="f" {...p} />,
  "Input with icon": (p) => <Input aria-label="f" iconLeft={<span />} {...p} />,
  Textarea: (p) => <Textarea aria-label="f" {...p} />,
  Select: (p) => <Select aria-label="f" options={options} {...p} />,
  "Select, searchable": (p) => <Select aria-label="f" options={options} searchable {...p} />,
  SearchInput: (p) => <SearchInput aria-label="f" value="" onValueChange={noop} {...p} />,
  TagInput: (p) => <TagInput aria-label="f" value={[]} onValueChange={noop} {...p} />,
  NumberStepper: (p) => <NumberStepper aria-label="f" {...p} />,
  DatePicker: (p) => <DatePicker {...p} />,
  "DatePicker, range": (p) => <DatePicker mode="range" {...p} />,
  "DatePicker, multiple": (p) => <DatePicker mode="multiple" {...p} />,
  TimePicker: (p) => <TimePicker {...p} />,
  DateTimePicker: (p) => <DateTimePicker {...p} />,
  DateTimeRangePicker: (p) => <DateTimeRangePicker {...p} />,
};

/**
 * The fields FormField wires directly, and the element whose recipe cell must
 * then match: the control itself for a native field, the root for a composite
 * whose tokens live there.
 */
const INVALID_HOOK: Record<string, string> = {
  Input: '.input[aria-invalid="true"]',
  "Input with icon": '.input[aria-invalid="true"]',
  Textarea: '.textarea[aria-invalid="true"]',
  Select: '.select-trigger[data-invalid="true"]',
  "Select, searchable": '.select-trigger[data-invalid="true"]',
  SearchInput: '.search-input[data-invalid="true"]',
  TagInput: '.tag-input[data-invalid="true"]',
  NumberStepper: '.number-stepper[data-invalid="true"]',
};

/** The pickers take `isInvalid` rather than `aria-invalid`. */
const PICKER_INVALID_HOOK: Record<string, string> = {
  DatePicker: '.picker-field[data-invalid="true"]',
  "DatePicker, range": '.picker-field[data-invalid="true"]',
  "DatePicker, multiple": '.date-picker-field[aria-invalid="true"]',
  TimePicker: '.picker-field[data-invalid="true"]',
  DateTimePicker: '.picker-field[data-invalid="true"]',
  DateTimeRangePicker: '.picker-field[data-invalid="true"]',
};

describe("form fields", () => {
  describe("danger feedback reaches the field's invalid cell", () => {
    it.each(Object.entries(INVALID_HOOK))("%s, inside FormField", (name, hook) => {
      const { container } = render(
        <FormField label="Field" feedback={{ intent: "danger", message: "Required" }}>
          {FIELDS[name]!({ "aria-label": undefined })}
        </FormField>
      );
      expect(container.querySelector('[aria-invalid="true"]')).not.toBeNull();
      expect(container.querySelector(hook)).not.toBeNull();
    });

    it.each(Object.entries(PICKER_INVALID_HOOK))("%s, with isInvalid", (name, hook) => {
      const { container } = render(FIELDS[name]!({ isInvalid: true }));
      expect(container.querySelector(hook)).not.toBeNull();
    });

    it("ignores aria-invalid values that are not a failed field", () => {
      const { container } = render(<SearchInput aria-label="f" value="" onValueChange={noop} aria-invalid="spelling" />);
      expect(container.querySelector("[data-invalid]")).toBeNull();
    });
  });

  describe("readOnly reaches the field's read-only cell", () => {
    it.each([
      ["Input", '.input[data-readonly="true"]'],
      ["Input with icon", '.input[data-readonly="true"]'],
      ["Textarea", '.textarea[data-readonly="true"]'],
      ["SearchInput", '.search-input[data-readonly="true"]'],
      ["NumberStepper", '.number-stepper[data-readonly="true"]'],
    ])("%s", (name, hook) => {
      const { container } = render(FIELDS[name]!({ readOnly: true }));
      expect(container.querySelector(hook)).not.toBeNull();
      expect(container.querySelector("[readonly]")).not.toBeNull();
    });

    it("leaves an editable field without the attribute", () => {
      const { container } = render(<Input aria-label="f" />);
      expect(container.querySelector("[data-readonly]")).toBeNull();
    });
  });

  describe("size reads the shared scale", () => {
    // Textarea has no fixed height and TagInput grows, so neither is here:
    // their own tests cover them.
    const FIXED = Object.keys(FIELDS).filter((name) => name !== "Textarea" && name !== "TagInput");

    /** The element that draws the box: the root, unless it is only a positioning wrapper. */
    const box = (container: HTMLElement) =>
      container.querySelector<HTMLElement>(".picker-field, .date-picker-field, .select-trigger > button, .select-trigger > input") ??
      (container.firstElementChild as HTMLElement);

    it.each(FIXED.flatMap((name) => (["sm", "md", "lg"] as const).map((size) => [name, size] as const)))("%s at %s", (name, size) => {
      const { container } = render(FIELDS[name]!({ size }));
      for (const cls of fieldBox[size].split(" ")) expect(box(container)).toHaveClass(cls);
    });

    it("defaults to md", () => {
      const { container } = render(<Input aria-label="f" />);
      expect(container.firstElementChild).toHaveClass("h-9", "text-sm");
    });

    it("lets className still outrank the scale", () => {
      const { container } = render(<Input aria-label="f" size="sm" className="h-12" />);
      expect(container.firstElementChild).toHaveClass("h-12");
      expect(container.firstElementChild).not.toHaveClass("h-8");
    });

    it("sizes TagInput by minimum height, so it can grow", () => {
      const { container } = render(<TagInput aria-label="f" value={[]} onValueChange={noop} size="lg" />);
      expect(container.firstElementChild).toHaveClass("min-h-10", "text-sm");
    });

    it("sizes Textarea by type and padding only", () => {
      const { container } = render(<Textarea aria-label="f" size="sm" />);
      expect(container.firstElementChild).toHaveClass("text-xs", "py-1.5");
      expect(container.firstElementChild?.className).not.toMatch(/\bh-\d/);
    });
  });

  describe("className lands on the outermost element", () => {
    it.each(Object.entries(FIELDS))("%s", (_, field) => {
      const { container } = render(field({ className: "w-40" }));
      expect(container.firstElementChild).toHaveClass("w-40");
    });
  });
});
