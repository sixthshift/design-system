import { Button } from "@sixthshift/design-system/button";
import { FormField } from "@sixthshift/design-system/form-field";
import { Heading } from "@sixthshift/design-system/heading";
import { Muted } from "@sixthshift/design-system/muted";
import { TextInput } from "@sixthshift/design-system/text-input";
import type { Meta, StoryObj } from "@storybook/react";
import { CentredAuth, TextLink } from "./AuthLayout";

const meta = {
  title: "Patterns/Auth/Forgot password",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;

/**
 * **Forgot password**: one field and one button. Say what happens next
 * before they press it.
 */
export const ForgotPassword: StoryObj = {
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
