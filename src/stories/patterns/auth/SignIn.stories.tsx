import { Button } from "@sixthshift/design-system/button";
import { Checkbox } from "@sixthshift/design-system/checkbox";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { Separator } from "@sixthshift/design-system/separator";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { KeyRound } from "lucide-react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { SplitAuth, TextLink } from "./AuthLayout";

const meta = {
  title: "Patterns/Auth/Sign in",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Sign in**, on the split layout: the brand panel beside the form.
 *
 * - The email first, then the password, with "Forgot password?" beside the
 *   password's label, where people look when they're stuck.
 * - One primary button, full width. Single sign-on is a secondary option
 *   under a divider, never a rival primary.
 * - A wrong password is one message above the form, not under a field: don't
 *   say which of the two was wrong. Try it with any password.
 */
export const SignIn: StoryObj = {
  name: "Sign in",
  render: () => {
    const [failed, setFailed] = useState(false);
    return (
      <SplitAuth
        panel={
          <div className="flex max-w-sm flex-col gap-3">
            <p className="font-semibold text-2xl leading-tight">Ship every branch to its own URL.</p>
            <p className="text-sm">Preview, review and roll back in one place.</p>
          </div>
        }
      >
        <div className="flex flex-col gap-1">
          <Heading>Sign in</Heading>
          <Muted>Welcome back.</Muted>
        </div>
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            setFailed(true);
          }}
        >
          {failed && <Message intent="danger" title="That email and password don't match." />}
          <FormField label="Email">
            <TextInput type="email" autoComplete="email" defaultValue="mei@acme.example" />
          </FormField>
          <div className="flex flex-col gap-1.5">
            <FormField label="Password">
              <TextInput type="password" autoComplete="current-password" />
            </FormField>
            <span className="self-end text-sm">
              <TextLink href="#forgot">Forgot password?</TextLink>
            </span>
          </div>
          <Checkbox label="Keep me signed in" />
          <Button type="submit" intent="brand" className="w-full">
            Sign in
          </Button>
        </form>
        <div className="flex items-center gap-3 text-fg-subtle text-xs">
          <Separator className="flex-1" />
          or
          <Separator className="flex-1" />
        </div>
        <Button variant="outline" intent="neutral" className="w-full">
          <KeyRound />
          Continue with single sign-on
        </Button>
        <Muted className="text-center">
          No account yet? <TextLink href="#sign-up">Sign up</TextLink>
        </Muted>
      </SplitAuth>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Password"), "wrong");
    await userEvent.click(canvas.getByRole("button", { name: "Sign in" }));
    await expect(await canvas.findByText("That email and password don't match.")).toBeInTheDocument();
  },
};
