/// <reference types="@testing-library/jest-dom" />
import { DatePicker } from "@sixthshift/design-system/date-picker";
import { DateTimePicker } from "@sixthshift/design-system/datetime-picker";
import { DateTimeRangePicker } from "@sixthshift/design-system/datetime-range-picker";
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

describe("form fields", () => {
  describe("className lands on the outermost element", () => {
    it.each(Object.entries(FIELDS))("%s", (_, field) => {
      const { container } = render(field({ className: "w-40" }));
      expect(container.firstElementChild).toHaveClass("w-40");
    });
  });
});
