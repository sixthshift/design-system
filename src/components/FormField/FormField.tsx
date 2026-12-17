"use client";

import { Label } from "@sixthshift/design-system/label";
import type { MessageIntentName } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { cn } from "@sixthshift/design-system/utils";
import { CircleAlert, CircleCheck, type LucideIcon, TriangleAlert } from "lucide-react";
import * as React from "react";

export type FormFieldFeedback = {
  message: string;
  /** Message's intents, less `neutral` — feedback always reports an outcome. */
  intent: Exclude<MessageIntentName, "neutral">;
};

export type FormFieldProps = React.HTMLAttributes<HTMLDivElement> & {
  /** The field's visible label. */
  label: React.ReactNode;
  /** Help text under the label, linked to the control for screen readers. */
  description?: React.ReactNode;
  /** One line under the control. Pass `undefined` when there's nothing to say, so `error ? {…} : undefined` works. */
  feedback?: FormFieldFeedback | undefined;
  /** Mark the field required: shown beside the label and set on the control. @default false */
  required?: boolean | undefined;
  /**
   * `vertical` (default): label, description, then the control, for forms.
   * `horizontal`: label and description on the left, the control on the right,
   * for settings rows (a switch, a select, a button). Stacks to vertical under
   * the `narrow` variant.
   * @default "vertical"
   */
  orientation?: FormFieldOrientation | undefined;
};

export type FormFieldOrientation = "vertical" | "horizontal";

/** What FormField knows about the control it wraps — see `useFormField`. */
export type FormFieldContextValue = {
  /** The id the control should carry, and the label's `htmlFor` target. */
  id: string;
  /**
   * The label's id, for `aria-labelledby`. A native input is named by
   * `htmlFor` alone; a composite whose field is not a labelable element (a
   * picker's segment group) needs this to be named at all.
   */
  labelId: string;
  /** Space-separated ids of the description/feedback texts, for `aria-describedby`. `undefined` when there are none. */
  describedBy: string | undefined;
  /** True when `feedback.intent` is `"danger"` — the control should set `aria-invalid`. */
  invalid: boolean;
  /** Mirrors the `required` prop, for `aria-required`/`required` on the control. */
  required: boolean;
};

const FormFieldContext = React.createContext<FormFieldContextValue | null>(null);

/** A shape cue beside the colour, so the outcome does not rest on hue alone. */
const FEEDBACK_ICONS: Record<string, LucideIcon> = {
  danger: CircleAlert,
  warning: TriangleAlert,
  success: CircleCheck,
};

/**
 * The wiring `FormField` provides to whatever control it wraps: `id`,
 * `labelId`, `describedBy`, `invalid`, `required`. Direct element children get these
 * cloned on automatically; a control nested deeper — inside a wrapper div, a
 * render prop, a custom composite — can call this instead and apply them
 * itself. Returns `null` outside a `FormField`.
 */
export const useFormField = () => React.useContext(FormFieldContext);

/**
 * Wraps a form control with a label, optional description, and optional
 * validation feedback — the composition point for `TextInput`, `Textarea`,
 * `Select` and similar controls inside a form.
 *
 * Generates an `id` (or uses the one passed in) and wires it, plus
 * `aria-labelledby` (pointing at the label, unless the child names itself
 * with `aria-label` or `aria-labelledby`), `aria-describedby` (pointing at
 * the description and/or feedback text),
 * `aria-invalid` (when `feedback.intent` is `"danger"`) and `aria-required`
 * (when `required`), onto the first element child. A child's own attributes
 * win: an explicit `id` is kept (and becomes the label's `htmlFor` target),
 * an existing `aria-describedby` is merged with FormField's rather than
 * replaced. Controls that aren't the first element child can self-wire via
 * `useFormField`.
 *
 * `feedback` renders as one quiet line under the control — small text in the
 * intent's colour, with an icon — not as a `Message` panel. A filled panel
 * per field outweighs the field it describes; keep `Message` for form-level
 * alerts (a cross-field or submission error at the top of the form). The line
 * is a live region with Message's politeness: `danger` is `role="alert"`,
 * anything else `role="status"`.
 *
 * `orientation="horizontal"` is the settings-page row: the label and its
 * description on the left, the control on the right, feedback under the
 * text. The Patterns → Settings pages show it in use.
 *
 * Distinct from `DataList`, which displays read-only label/value pairs rather
 * than wrapping an interactive control.
 */
const FormField = React.forwardRef<HTMLDivElement, FormFieldProps>(
  ({ className, label, description, feedback, required = false, orientation = "vertical", children, id, ...props }, ref) => {
    const generatedId = React.useId();
    const fieldId = id ?? generatedId;

    // The label must point at the id the control actually carries: when the
    // (first element) child brings its own id, that id wins over ours.
    const childArray = React.Children.toArray(children);
    const firstElementIndex = childArray.findIndex((child) => React.isValidElement(child));
    const firstElement = firstElementIndex === -1 ? null : (childArray[firstElementIndex] as React.ReactElement<React.HTMLAttributes<HTMLElement>>);
    const controlId = firstElement?.props.id ?? fieldId;

    // `htmlFor` names only labelable elements (input, select, button…). The
    // pickers' field is a group of spinbuttons, which `htmlFor` cannot reach,
    // so the label is also referenced by id.
    const labelId = `${fieldId}-label`;
    const descriptionId = description ? `${fieldId}-description` : undefined;
    const feedbackId = feedback ? `${fieldId}-feedback` : undefined;
    const invalid = feedback?.intent === "danger";

    const contextValue = React.useMemo<FormFieldContextValue>(
      () => ({
        id: controlId,
        labelId,
        describedBy: cn(descriptionId, feedbackId) || undefined,
        invalid,
        required,
      }),
      [controlId, labelId, descriptionId, feedbackId, invalid, required]
    );

    // A control with content of its own is an action, not a value: a "Change
    // password" button in a settings row. Its text is its name; the row's label
    // becomes context, read as part of its description, rather than replacing
    // it (a button labelled "Password" says nothing about what it does).
    const firstProps = (firstElement?.props ?? {}) as React.HTMLAttributes<HTMLElement>;
    // Text among its direct children, not just any children: a wrapper div
    // around a nested control has children too, and still wants the label.
    const namedByContent = React.Children.toArray(firstProps.children).some((node) => typeof node === "string" || typeof node === "number");

    const wiredChildren = childArray.map((child, index) => {
      if (index !== firstElementIndex || !React.isValidElement(child)) return child;
      const childProps = child.props as React.HTMLAttributes<HTMLElement>;
      const namesItself = namedByContent || childProps["aria-label"] != null || childProps["aria-labelledby"] != null;
      return React.cloneElement(child, {
        id: controlId,
        "aria-labelledby": namesItself ? childProps["aria-labelledby"] : labelId,
        // The child's own describedby (a tooltip, an external hint) is kept and
        // FormField's ids are appended, rather than overwritten.
        "aria-describedby": cn(childProps["aria-describedby"], namedByContent && labelId, descriptionId, feedbackId) || undefined,
        "aria-invalid": childProps["aria-invalid"] ?? (invalid ? true : undefined),
        "aria-required": childProps["aria-required"] ?? (required ? true : undefined),
      } as React.HTMLAttributes<HTMLElement>);
    });

    const labelLine = (
      <Label id={labelId} htmlFor={namedByContent ? undefined : controlId}>
        {label}
        {required && <span className="form-field-required ms-0.5 text-(--form-field-required-fg)">*</span>}
      </Label>
    );
    const control = <FormFieldContext.Provider value={contextValue}>{wiredChildren}</FormFieldContext.Provider>;
    const feedbackLine = feedback && <FormFieldFeedbackLine id={feedbackId} {...feedback} />;

    if (orientation === "horizontal") {
      // Wide: text in the first column, the control in the second spanning both
      // rows, feedback under the text. Narrow: one column, in reading order.
      return (
        <div
          ref={ref}
          data-orientation="horizontal"
          className={cn("grid not-narrow:grid-cols-[minmax(0,1fr)_auto] not-narrow:items-center gap-x-6 gap-y-1.5", className)}
          {...props}
        >
          <div className="flex min-w-0 flex-col gap-1">
            {labelLine}
            {description && <Muted id={descriptionId}>{description}</Muted>}
          </div>
          <div className="not-narrow:col-start-2 not-narrow:row-span-2 not-narrow:row-start-1 flex not-narrow:justify-end">{control}</div>
          {feedbackLine}
        </div>
      );
    }

    return (
      <div ref={ref} className={cn("flex flex-col gap-1.5", className)} {...props}>
        {labelLine}
        {description && <Muted id={descriptionId}>{description}</Muted>}
        {control}
        {feedbackLine}
      </div>
    );
  }
);
FormField.displayName = "FormField";

function FormFieldFeedbackLine({ id, message, intent }: FormFieldFeedback & { id: string | undefined }) {
  const Icon = FEEDBACK_ICONS[intent];
  return (
    <p
      id={id}
      role={intent === "danger" ? "alert" : "status"}
      data-intent={intent}
      className="form-field-feedback flex items-start gap-1.5 text-(--form-field-feedback-fg) text-xs"
    >
      {Icon && <Icon aria-hidden className="mt-px size-3.5 shrink-0" />}
      <span>{message}</span>
    </p>
  );
}

export { FormField };
