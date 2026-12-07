import { Badge } from "@sixthshift/design-system/badge";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { CheckboxGroup } from "@sixthshift/design-system/checkbox-group";
import { DataList, DataListItem } from "@sixthshift/design-system/data-list";
import { FormField } from "@sixthshift/design-system/form-field";
import { NumberStepper } from "@sixthshift/design-system/number-stepper";
import { RadioButtonGroup } from "@sixthshift/design-system/radio-button-group";
import { Slider } from "@sixthshift/design-system/slider";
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
  const [logDays, setLogDays] = useState(30);
  const [seats, setSeats] = useState(5);
  const [servings, setServings] = useState(1.5);
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);
  return (
    <Screen
      title="Settings"
      description="Onboarding steps, account details with per-row actions, and the preference controls: segmented choices, steppers, toggles."
    >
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
      {/* Account: read-only details, each with its own action */}
      <Card title="Account">
        <DataList dividers>
          <DataListItem
            label="Email"
            action={
              <Button inline intent="brand">
                Change
              </Button>
            }
          >
            mei@example.com
          </DataListItem>
          <DataListItem
            label="Password"
            action={
              <Button inline intent="brand">
                Change
              </Button>
            }
          >
            Last changed 3 months ago
          </DataListItem>
          <DataListItem
            label="Two-factor"
            action={
              <Button inline intent="brand">
                Enable
              </Button>
            }
          >
            <Badge intent="warning" variant="soft">
              Off
            </Badge>
          </DataListItem>
          <DataListItem label="Phone">{null}</DataListItem>
          <DataListItem label="Workspace ID" mono copyable>
            ws_8c41f0
          </DataListItem>
        </DataList>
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
          <FormField label="Keep logs for" description={`${logDays} days`}>
            <Slider min={1} max={90} value={logDays} onValueChange={setLogDays} />
          </FormField>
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
