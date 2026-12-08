import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Message } from "@sixthshift/design-system/message";
import { Select } from "@sixthshift/design-system/select";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { useRef, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { AppFrame } from "../AppFrame";

const meta = {
  title: "Patterns/Forms/Validation",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

type Errors = Partial<Record<"name" | "email" | "role", string>>;

function validate(values: { name: string; email: string; role: string }): Errors {
  const errors: Errors = {};
  if (!values.name.trim()) errors.name = "Enter their name.";
  if (!/^\S+@\S+\.\S+$/.test(values.email)) errors.email = "Enter an email address like name@company.com.";
  if (!values.role) errors.role = "Choose a role.";
  return errors;
}

/**
 * **Use for** any form that can be submitted wrong. Check on submit, not on
 * every keystroke, then show the problems in two places:
 *
 * - **A summary at the top** naming each problem, so a screen reader hears
 *   them all and nobody scrolls looking. Focus moves to it.
 * - **A line under each field**, saying how to fix it, not just that it's
 *   wrong ("Enter an email like name@company.com", not "Invalid").
 * - **Clear an error as soon as it's fixed**; don't make them submit again
 *   to find out.
 */
export const Validation: StoryObj = {
  name: "Validation",
  render: () => {
    const [values, setValues] = useState({ name: "", email: "jordan@", role: "" });
    const [errors, setErrors] = useState<Errors>({});
    const [sent, setSent] = useState(false);
    const summary = useRef<HTMLDivElement>(null);
    const set = (key: keyof typeof values, value: string) => {
      const next = { ...values, [key]: value };
      setValues(next);
      // Only clear: errors appear on submit, but disappear as soon as fixed.
      if (errors[key] && !validate(next)[key]) setErrors({ ...errors, [key]: undefined });
    };
    const problems = Object.values(errors).filter(Boolean);
    return (
      <AppFrame current="team">
        <div className="flex max-w-xl flex-col gap-6">
          <Heading>Invite a member</Heading>
          <Card>
            <form
              noValidate
              className="flex flex-col gap-5"
              onSubmit={(event) => {
                event.preventDefault();
                const found = validate(values);
                setErrors(found);
                if (Object.keys(found).length === 0) setSent(true);
                else requestAnimationFrame(() => summary.current?.focus());
              }}
            >
              {problems.length > 0 && (
                <div ref={summary} tabIndex={-1} className="outline-none">
                  <Message intent="danger" title={`${problems.length} thing${problems.length === 1 ? "" : "s"} to fix`}>
                    <ul className="list-disc ps-4">
                      {problems.map((problem) => (
                        <li key={problem}>{problem}</li>
                      ))}
                    </ul>
                  </Message>
                </div>
              )}
              {sent && <Message intent="success" title={`Invite sent to ${values.email}.`} />}
              <FormField label="Name" feedback={errors.name ? { intent: "danger", message: errors.name } : undefined}>
                <TextInput value={values.name} onChange={(e) => set("name", e.target.value)} />
              </FormField>
              <FormField label="Email" feedback={errors.email ? { intent: "danger", message: errors.email } : undefined}>
                <TextInput type="email" value={values.email} onChange={(e) => set("email", e.target.value)} />
              </FormField>
              <FormField label="Role" feedback={errors.role ? { intent: "danger", message: errors.role } : undefined}>
                <Select
                  placeholder="Choose a role"
                  value={values.role}
                  onValueChange={(next) => set("role", next)}
                  options={[
                    { value: "viewer", label: "Viewer" },
                    { value: "developer", label: "Developer" },
                    { value: "admin", label: "Admin" },
                  ]}
                />
              </FormField>
              <Button type="submit" intent="brand" className="self-end">
                Send invite
              </Button>
            </form>
          </Card>
        </div>
      </AppFrame>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Send invite" }));
    const title = await canvas.findByText("3 things to fix");
    // Submit moves focus to the summary a frame later. Wait for it, or on a
    // slow machine it lands after the click into Name and takes the typing.
    await waitFor(() => expect(title.closest("[tabindex='-1']")).toHaveFocus());
    await userEvent.type(canvas.getByLabelText("Name"), "Jordan Lee");
    await expect(await canvas.findByText("2 things to fix")).toBeInTheDocument();
  },
};
