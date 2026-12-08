import { Button } from "@sixthshift/design-system/button";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { CentredAuth } from "./AuthLayout";

const meta = {
  title: "Patterns/Auth/Sign up",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Sign up**, centred. Ask for the least that creates an account: a name,
 * an email and a password. Everything else (workspace, team, use) belongs
 * in onboarding, after the account exists.
 *
 * - Say the password rule before it's broken, as the field's description.
 * - The terms go in a line of small print under the button, not a required
 *   checkbox.
 */
export const SignUp: StoryObj = {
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
