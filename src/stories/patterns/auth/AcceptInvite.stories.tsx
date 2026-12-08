import { Avatar } from "@sixthshift/design-system/avatar";
import { Button } from "@sixthshift/design-system/button";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { CentredAuth, TextLink } from "./AuthLayout";

const meta = {
  title: "Patterns/Auth/Accept invite",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Use for** someone arriving from an invite email. They already know who
 * asked them and why; show it, so the page feels expected rather than a
 * cold sign-up.
 *
 * - Lead with who invited them and to what, with the inviter's face.
 * - The email is already known: show it, don't ask for it.
 * - Ask only for what's missing (a name and a password), and say what role
 *   they're joining as.
 */
export const AcceptInvite: StoryObj = {
  name: "Accept invite",
  render: () => (
    <CentredAuth>
      <form className="flex flex-col gap-5" onSubmit={(event) => event.preventDefault()}>
        <div className="flex flex-col items-center gap-3 text-center">
          <Avatar name="Mei Tanaka" size="lg" aria-hidden />
          <div className="flex flex-col gap-1">
            <Heading>Join Acme on Acme Cloud</Heading>
            <Muted>Mei Tanaka invited you as a Developer.</Muted>
          </div>
        </div>
        <FormField label="Email" description="The address the invite was sent to.">
          <TextInput value="jordan@acme.example" readOnly />
        </FormField>
        <FormField label="Your name">
          <TextInput autoComplete="name" />
        </FormField>
        <FormField label="Password" description="At least 12 characters.">
          <TextInput type="password" autoComplete="new-password" />
        </FormField>
        <Button type="submit" intent="brand" className="w-full">
          Join workspace
        </Button>
        <Muted className="text-center">
          Already have an account? <TextLink href="#sign-in">Sign in to accept</TextLink>
        </Muted>
      </form>
    </CentredAuth>
  ),
};
