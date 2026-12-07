import { Badge } from "@sixthshift/design-system/badge";
import { Body } from "@sixthshift/design-system/body";
import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { Checkbox } from "@sixthshift/design-system/checkbox";
import { DataList, DataListItem } from "@sixthshift/design-system/data-list";
import { FormField } from "@sixthshift/design-system/form-field";
import { HoverCard } from "@sixthshift/design-system/hover-card";
import { Message } from "@sixthshift/design-system/message";
import { Modal } from "@sixthshift/design-system/modal";
import { Muted } from "@sixthshift/design-system/muted";
import { Popover } from "@sixthshift/design-system/popover";
import { SectionTitle } from "@sixthshift/design-system/section-title";
import { Select } from "@sixthshift/design-system/select";
import { Sheet } from "@sixthshift/design-system/sheet";
import { Switch } from "@sixthshift/design-system/switch";
import { TextInput } from "@sixthshift/design-system/text-input";
import { Tooltip } from "@sixthshift/design-system/tooltip";
import { useState } from "react";
import { environmentOptions } from "../fixtures";
import { Screen } from "../Screen";

export function OverlaysScreen() {
  const [modalOpen, setModalOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [bottomSheetOpen, setBottomSheetOpen] = useState(false);
  return (
    <Screen title="Overlays" description="Every floating layer. Open each to judge its surface, elevation and blur.">
      {/* Overlays */}
      <Card title="Overlays" className="lg:col-span-2">
        <div className="flex flex-wrap items-center gap-3">
          <Tooltip>
            <Tooltip.Trigger asChild>
              <Button variant="outline" intent="neutral" size="sm">
                Tooltip
              </Button>
            </Tooltip.Trigger>
            <Tooltip.Body>Deployed from main at 09:41.</Tooltip.Body>
          </Tooltip>

          <Popover>
            <Popover.Trigger asChild>
              <Button variant="outline" intent="neutral" size="sm">
                Popover
              </Button>
            </Popover.Trigger>
            <Popover.Body aria-label="Quick settings" className="flex w-64 flex-col gap-3">
              <SectionTitle>Quick settings</SectionTitle>
              <Switch defaultChecked label="Protect production" />
              <Popover.Close asChild>
                <Button size="sm" intent="brand">
                  Done
                </Button>
              </Popover.Close>
            </Popover.Body>
          </Popover>

          <HoverCard>
            <HoverCard.Trigger>
              <Button variant="outline" intent="neutral" size="sm">
                Hover card
              </Button>
            </HoverCard.Trigger>
            <HoverCard.Body className="w-64">
              <div className="flex flex-col gap-1">
                <Body className="m-0 font-medium">api · main</Body>
                <Muted>Last deployed 2 minutes ago by CI.</Muted>
              </div>
            </HoverCard.Body>
          </HoverCard>

          <Button variant="outline" intent="neutral" size="sm" onClick={() => setModalOpen(true)}>
            Modal
          </Button>
          <Button variant="outline" intent="neutral" size="sm" onClick={() => setSheetOpen(true)}>
            Sheet
          </Button>
          <Button variant="outline" intent="neutral" size="sm" onClick={() => setBottomSheetOpen(true)}>
            Bottom sheet
          </Button>
        </div>

        {modalOpen && (
          <Modal onOpenChange={setModalOpen} closable size="sm">
            <Modal.Header>Confirm deploy</Modal.Header>
            <Modal.Body>
              <div className="flex flex-col gap-3">
                <Body className="m-0">Deploy api · main to production? The palette applies in here too.</Body>
                <FormField label="Confirm environment">
                  <Select aria-label="Confirm environment" options={environmentOptions} defaultValue="production" />
                </FormField>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="ghost" intent="neutral" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button intent="brand" onClick={() => setModalOpen(false)}>
                Deploy
              </Button>
            </Modal.Footer>
          </Modal>
        )}

        <Sheet open={sheetOpen} onOpenChange={setSheetOpen} closable size="sm">
          <Sheet.Header>Deployment detail</Sheet.Header>
          <Sheet.Body>
            <div className="flex flex-col gap-3">
              <DataList>
                <DataListItem label="Service">api · main</DataListItem>
                <DataListItem label="Status">
                  <Badge intent="success">Live</Badge>
                </DataListItem>
              </DataList>
              <Message intent="neutral" size="sm">
                Sheets stay non-modal — the page behind remains interactive.
              </Message>
            </div>
          </Sheet.Body>
        </Sheet>

        <Sheet open={bottomSheetOpen} onOpenChange={setBottomSheetOpen} side="bottom" closable>
          <Sheet.Header>Share deployment</Sheet.Header>
          <Sheet.Body>
            <div className="flex flex-col gap-3">
              <FormField label="Invite by email">
                <TextInput placeholder="name@example.com" />
              </FormField>
              <Checkbox label="Can redeploy" />
            </div>
          </Sheet.Body>
        </Sheet>
      </Card>
    </Screen>
  );
}
