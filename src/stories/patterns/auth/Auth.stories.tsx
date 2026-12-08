import { Button } from "@sixthshift/design-system/button";
import { Checkbox } from "@sixthshift/design-system/checkbox";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Message } from "@sixthshift/design-system/message";
import { Muted } from "@sixthshift/design-system/muted";
import { Separator } from "@sixthshift/design-system/separator";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { KeyRound, MailCheck } from "lucide-react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { CentredAuth, SplitAuth } from "./AuthLayout";

const meta = {
  title: "Patterns/Auth",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj;

/** A link styled as text, for "Forgot password?" and "Sign up". */
const TextLink = ({ href, children }: { href: string; children: string }) => (
  <Button asChild inline intent="brand">
    <a href={href}>{children}</a>
  </Button>
);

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
export const SignIn: Story = {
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
    await expect(canvas.getByText("That email and password don't match.")).toBeInTheDocument();
  },
};

/**
 * **Sign up**, centred. Ask for the least that creates an account: a name,
 * an email and a password. Everything else (workspace, team, use) belongs
 * in onboarding, after the account exists.
 *
 * - Say the password rule before it's broken, as the field's description.
 * - The terms go in a line of small print under the button, not a required
 *   checkbox.
 */
export const SignUp: Story = {
  name: "Sign up",
  render: () => (
    <CentredAuth>
      <form className="flex flex-col gap-5" onSubmit={(event) => event.preventDefault()}>
        <div className="flex flex-col gap-1">
          <Heading>Create your account</Heading>
          <Muted>Free for personal projects.</Muted>
        </div>
        <FormField label="Name">
          <TextInput autoComplete="name" />
        </FormField>
        <FormField label="Work email">
          <TextInput type="email" autoComplete="email" />
        </FormField>
        <FormField label="Password" description="At least 12 characters.">
          <TextInput type="password" autoComplete="new-password" />
        </FormField>
        <Button type="submit" intent="brand" className="w-full">
          Create account
        </Button>
        <Muted className="text-center text-xs">By creating an account you agree to the Terms and Privacy Policy.</Muted>
      </form>
    </CentredAuth>
  ),
};

/**
 * **Forgot password**: one field and one button. Say what happens next
 * before they press it.
 */
export const ForgotPassword: Story = {
  name: "Forgot password",
  render: () => (
    <CentredAuth>
      <form className="flex flex-col gap-5" onSubmit={(event) => event.preventDefault()}>
        <div className="flex flex-col gap-1">
          <Heading>Reset your password</Heading>
          <Muted>We'll email you a link to choose a new one.</Muted>
        </div>
        <FormField label="Email">
          <TextInput type="email" autoComplete="email" />
        </FormField>
        <Button type="submit" intent="brand" className="w-full">
          Send reset link
        </Button>
        <Muted className="text-center">
          <TextLink href="#sign-in">Back to sign in</TextLink>
        </Muted>
      </form>
    </CentredAuth>
  ),
};

/**
 * **Check your email**: the step people land on and wonder if it worked.
 * Name the address it went to, and give them a way out if it didn't arrive.
 * Don't confirm whether an account exists for that address: say the same
 * thing either way.
 */
export const CheckEmail: Story = {
  name: "Check your email",
  render: () => (
    <CentredAuth>
      <div className="flex flex-col items-center gap-4 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-bg-brand-subtle text-fg-on-brand-subtle">
          <MailCheck aria-hidden className="size-6" />
        </span>
        <div className="flex flex-col gap-1">
          <Heading>Check your email</Heading>
          <Muted>If there's an account for mei@acme.example, a reset link is on its way. It works for 30 minutes.</Muted>
        </div>
        <Button variant="outline" intent="neutral" className="w-full">
          Resend the link
        </Button>
        <Muted>
          <TextLink href="#sign-in">Back to sign in</TextLink>
        </Muted>
      </div>
    </CentredAuth>
  ),
};
