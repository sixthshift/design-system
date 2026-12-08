import { Button } from "@sixthshift/design-system/button";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { CentredAuth, TextLink } from "./AuthLayout";

const meta = {
  title: "Patterns/Auth/Magic link",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use when** there is no password at all: the email is the key, and a
 * link signs you in. One field, then a "check your email" step in the same
 * card, so it never feels like the page changed under you.
 *
 * - Say where the link went and how long it lasts.
 * - "Use a different email" puts them back on the first step with the
 *   field filled, not empty.
 */
export const MagicLink: StoryObj = {
  name: "Magic link",
  render: () => {
    const [email, setEmail] = useState("");
    const [sent, setSent] = useState(false);
    return (
      <CentredAuth>
        {sent ? (
          <div className="flex flex-col items-center gap-4 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-bg-brand-subtle text-fg-on-brand-subtle">
              <MailCheck aria-hidden className="size-6" />
            </span>
            <div className="flex flex-col gap-1">
              <Heading>Check your email</Heading>
              <Muted>We sent a sign-in link to {email}. It works for 15 minutes.</Muted>
            </div>
            <Button variant="ghost" intent="neutral" onClick={() => setSent(false)}>
              Use a different email
            </Button>
          </div>
        ) : (
          <form
            className="flex flex-col gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (email.includes("@")) setSent(true);
            }}
          >
            <div className="flex flex-col gap-1">
              <Heading>Sign in</Heading>
              <Muted>We'll email you a link. No password needed.</Muted>
            </div>
            <FormField label="Email">
              <TextInput type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </FormField>
            <Button type="submit" intent="brand" className="w-full">
              Email me a link
            </Button>
            <Muted className="text-center">
              Prefer a password? <TextLink href="#sign-in">Sign in with one</TextLink>
            </Muted>
          </form>
        )}
      </CentredAuth>
    );
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText("Email"), "mei@acme.example");
    await userEvent.click(canvas.getByRole("button", { name: "Email me a link" }));
    await expect(await canvas.findByText(/sent a sign-in link to mei@acme.example/)).toBeInTheDocument();
  },
};
