import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { CheckboxGroup } from "@sixthshift/design-system/checkbox-group";
import { FormField } from "@sixthshift/design-system/form-field";
import { NumberStepper } from "@sixthshift/design-system/number-stepper";
import { RadioButtonGroup } from "@sixthshift/design-system/radio-button-group";
import { Steps } from "@sixthshift/design-system/steps";
import { TextInline } from "@sixthshift/design-system/text-inline";
import { Toggle } from "@sixthshift/design-system/toggle";
import { Bold, Italic, Underline } from "lucide-react";
import { useState } from "react";
import { dayOptions, onboardingSteps, themeOptions } from "../fixtures";
import { Screen } from "../Screen";

export function SettingsScreen() {
  const [step, setStep] = useState(1);
  const [appTheme, setAppTheme] = useState("system");
  const [days, setDays] = useState(["mon", "wed", "fri"]);
  const [seats, setSeats] = useState(5);
  const [servings, setServings] = useState(1.5);
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);
  return (
    <Screen title="Settings" description="Onboarding steps and the preference controls: segmented choices, steppers, toggles.">
      {/* Onboarding */}
      <Card title="Onboarding">
        <div className="flex flex-col gap-4">
          <Steps aria-label="Workspace setup" steps={onboardingSteps} current={step} onStepClick={setStep} />
          <TextInline gap="sm" className="justify-end">
            <Button variant="ghost" intent="neutral" size="sm" disabled={step === 0} onClick={() => setStep((n) => Math.max(0, n - 1))}>
              Back
            </Button>
            <Button
              size="sm"
              intent="brand"
              disabled={step === onboardingSteps.length - 1}
              onClick={() => setStep((n) => Math.min(onboardingSteps.length - 1, n + 1))}
            >
              Continue
            </Button>
          </TextInline>
        </div>
      </Card>
      {/* Preferences */}
      <Card title="Preferences">
        <div className="flex flex-col gap-4">
          <FormField label="Appearance">
            <RadioButtonGroup
              appearance="segmented"
              orientation="horizontal"
              value={appTheme}
              onValueChange={setAppTheme}
              options={themeOptions}
              aria-label="Appearance"
            />
          </FormField>
          <FormField label="Working days">
            <CheckboxGroup appearance="separate" orientation="horizontal" value={days} onValueChange={setDays} options={dayOptions} aria-label="Working days" />
          </FormField>
          <div className="flex flex-wrap items-end gap-6">
            <FormField label="Seats">
              <NumberStepper aria-label="Seats" value={seats} onValueChange={setSeats} min={1} max={50} />
            </FormField>
            <FormField label="Servings">
              <NumberStepper aria-label="Servings" value={servings} onValueChange={setServings} min={0.5} max={12} step={0.5} />
            </FormField>
          </div>
          <FormField label="Signature style">
            <TextInline gap="sm">
              <Toggle variant="outline" pressed={bold} onPressedChange={setBold} aria-label="Bold" iconOnly>
                <Bold />
              </Toggle>
              <Toggle variant="outline" pressed={italic} onPressedChange={setItalic} aria-label="Italic" iconOnly>
                <Italic />
              </Toggle>
              <Toggle variant="outline" pressed={underline} onPressedChange={setUnderline} aria-label="Underline" iconOnly>
                <Underline />
              </Toggle>
            </TextInline>
          </FormField>
        </div>
      </Card>
    </Screen>
  );
}
