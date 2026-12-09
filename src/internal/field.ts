/**
 * The geometry every form field shares: one size scale, and one reading of
 * `aria-invalid`.
 *
 * Fields duplicate each other's look on purpose (see component-authoring.md,
 * "Never build a component on another's look"), so each keeps its own classes
 * and `--{field}-*` tokens. The height scale is the exception. It is not a look
 * but a contract with Button: a field and a button of the same `size` must sit
 * on one baseline in a toolbar row. Eight copies of `h-9` had already drifted
 * once, so the scale lives here and every field reads it.
 *
 * Heights match Button's `sm`/`md`/`lg` (32/36/40px), and so does the type
 * size: `text-xs` at `sm`, `text-sm` above.
 *
 * Internal. Not exported from the package.
 */

import type { AriaAttributes } from "react";

export type FieldSize = "sm" | "md" | "lg";

/** Fixed height and type size, for a single-line field's box. */
export const fieldBox: Record<FieldSize, string> = {
  sm: "h-8 text-xs",
  md: "h-9 text-sm",
  lg: "h-10 text-sm",
};

/** Minimum height and type size, for a box that wraps onto more lines (TagInput). */
export const fieldMinBox: Record<FieldSize, string> = {
  sm: "min-h-8 text-xs",
  md: "min-h-9 text-sm",
  lg: "min-h-10 text-sm",
};

/** Type size and vertical padding only, for a box whose height the content decides (Textarea). */
export const fieldText: Record<FieldSize, string> = {
  sm: "py-1.5 text-xs",
  md: "py-2 text-sm",
  lg: "py-2.5 text-sm",
};

/**
 * Whether an `aria-invalid` value means invalid. FormField sets `true`; a
 * caller may pass the string. `"grammar"` and `"spelling"` are proofreading
 * hints, not a failed field, so they do not turn the border red.
 */
export const isAriaInvalid = (value: unknown): boolean => value === true || value === "true";

/** Whether an `aria-required` (or other booleanish ARIA) value is on. */
export const isAriaTrue = (value: unknown): boolean => value === true || value === "true";

/**
 * The attributes `FormField` clones onto the control it wraps. A native field
 * takes them as ordinary DOM props; a composite field (the pickers) accepts
 * them and forwards each one to the element that is the field, so a picker in
 * a FormField is labelled, described, required and invalid like a TextInput.
 */
export type FieldAriaProps = {
  /** Lands on the field itself: the segment group, or the input in `multiple` mode. */
  id?: string | undefined;
  /** Names the field. FormField points it at its label. */
  "aria-labelledby"?: string | undefined;
  /** FormField points it at its description and feedback lines. */
  "aria-describedby"?: string | undefined;
  /** `true` draws the danger border and ring, the same as every field. */
  "aria-invalid"?: AriaAttributes["aria-invalid"] | undefined;
  /** Mark the field required for screen readers. `FormField` sets it. */
  "aria-required"?: AriaAttributes["aria-required"] | undefined;
};
