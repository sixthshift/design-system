import { cn } from "@sixthshift/design-system/utils";
import * as React from "react";
import { type FieldSize, fieldBox } from "../../internal/field";

export type TextInputSize = FieldSize;

/** The input types the field is drawn for. Choices, checkboxes and buttons have their own components. */
export type TextInputType = "text" | "email" | "password" | "number" | "search" | "tel" | "url" | "date" | "time" | "file";

export type TextInputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "type"> & {
  /**
   * The kind of entry, forwarded to the native input so each keeps the browser's own keyboard, validation and role.
   * `number` bounds the arrow keys and validation with `min`, `max` and `step`, and has the `spinbutton` role; its value is still a string, so read `event.target.valueAsNumber` for a number (`NaN` when empty).
   * @default "text"
   */
  type?: TextInputType | undefined;
  /** An icon inside the field, at the start. */
  iconLeft?: React.ReactNode;
  /** An icon, or an icon button, inside the field at the end. */
  iconRight?: React.ReactNode;
  /** Height and type size, matching Button's sizes of the same name. Default `md`. Replaces the native `size` attribute, which sets a width in characters — use `className` for width. @default "md" */
  size?: TextInputSize | undefined;
};

const iconSlotStyles = `absolute top-1/2 -translate-y-1/2 text-(--text-input-icon-fg)
  [&_svg]:h-4 [&_svg]:w-4
  [&_button]:flex [&_button]:cursor-pointer [&_button]:appearance-none
  [&_button]:border-0 [&_button]:bg-transparent`;

/**
 * Single-line text input for free-form text entry.
 *
 * Renders a plain `<input>` unless `iconLeft` or `iconRight` is supplied, in
 * which case it wraps the input in a relatively positioned container so an
 * icon — or an icon-styled button — can sit inside the field's padding
 * without affecting layout.
 *
 * Controlled or uncontrolled exactly like a native input (`value`/`onChange`
 * or `defaultValue`). `type` picks the kind of entry — `email`, `password`,
 * `number`, `date` and the rest — and is forwarded as-is, so each keeps the
 * browser's own keyboard, validation and role. For a small whole number set
 * with buttons, use `NumberStepper` instead of `type="number"`.
 *
 * Meant to be wrapped by `FormField` for label, description and validation
 * wiring. For search, use `SearchInput`, which draws its own field.
 */
const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(({ className, type, iconLeft, iconRight, size = "md", ...props }, ref) => {
  if (iconLeft || iconRight) {
    return (
      <div className={cn("relative w-full text-input", fieldBox[size], className)}>
        {iconLeft && <span className={cn(iconSlotStyles, "left-3")}>{iconLeft}</span>}
        <input
          type={type}
          className={cn(
            `border-(color:--text-input-border) focus-visible:focus-ring-flush focus-visible:ring-(color:--text-input-ring) flex h-full w-full rounded-md border bg-(--text-input-bg) py-1 text-[length:inherit] text-input shadow-xs transition-colors file:border-0 file:bg-(--text-input-file-bg) file:font-medium file:text-(--text-input-file-fg) file:text-sm placeholder:text-(--text-input-placeholder-fg) disabled:cursor-not-allowed disabled:opacity-disabled data-[readonly=true]:shadow-none`,
            iconLeft ? "pl-9" : "pl-3",
            iconRight ? "pr-9" : "pr-3"
          )}
          ref={ref}
          data-readonly={props.readOnly || undefined}
          {...props}
        />
        {iconRight && <span className={cn(iconSlotStyles, "right-3")}>{iconRight}</span>}
      </div>
    );
  }

  return (
    <input
      type={type}
      className={cn(
        `border-(color:--text-input-border) focus-visible:focus-ring-flush focus-visible:ring-(color:--text-input-ring) flex w-full rounded-md border bg-(--text-input-bg) px-3 py-1 text-input shadow-xs transition-colors file:border-0 file:bg-(--text-input-file-bg) file:font-medium file:text-(--text-input-file-fg) file:text-sm placeholder:text-(--text-input-placeholder-fg) disabled:cursor-not-allowed disabled:opacity-disabled data-[readonly=true]:shadow-none`,
        fieldBox[size],
        className
      )}
      ref={ref}
      data-readonly={props.readOnly || undefined}
      {...props}
    />
  );
});
TextInput.displayName = "TextInput";

export { TextInput };
