import { Button } from "@sixthshift/design-system/button";
import { Card } from "@sixthshift/design-system/card";
import { FormField } from "@sixthshift/design-system/form-field";
import { Modal } from "@sixthshift/design-system/modal";
import { Muted } from "@sixthshift/design-system/muted";
import { Popover } from "@sixthshift/design-system/popover";
import { Select } from "@sixthshift/design-system/select";
import { Sheet } from "@sixthshift/design-system/sheet";
import { Switch } from "@sixthshift/design-system/switch";
import { TextInput } from "@sixthshift/design-system/text-input";
import { Toast } from "@sixthshift/design-system/toast";
import { Tooltip } from "@sixthshift/design-system/tooltip";
import { useState } from "react";
import { environmentOptions } from "../fixtures";
import { Screen } from "../Screen";

/**
 * Overlays opened from inside other overlays, the way real flows nest them:
 * an edit sheet that opens a confirm dialog, a dialog with a dropdown and a
 * popover in it, a toast arriving over all of it. Each overlay's own stories
 * open it alone, so stacking order, focus moving between layers and a blur
 * behind a blur are only ever seen here. The `Layers` story's play function
 * opens the whole stack and asserts the top layer is on top.
 */
export function LayersScreen() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);

  return (
    <Screen title="Layers" description="Overlays opened from inside overlays: a sheet, then a dialog, then a dropdown, a popover and a toast.">
      <Card title="Nested overlays" className="lg:col-span-2">
        <div className="flex flex-col gap-3">
          <Muted>Open the sheet, then the dialog from inside it, then the dropdown and popover from inside that.</Muted>
          <div>
            <Button onClick={() => setSheetOpen(true)}>Edit deployment</Button>
          </div>
        </div>

        <Sheet open={sheetOpen} onOpenChange={setSheetOpen} closable aria-label="Edit deployment">
          <Sheet.Header>Edit deployment</Sheet.Header>
          <Sheet.Body>
            <div className="flex flex-col gap-4">
              <FormField label="Name">
                <TextInput defaultValue="api · main" />
              </FormField>
              <Switch label="Protect production" defaultChecked />
              <div>
                <Button intent="danger" variant="outline" onClick={() => setModalOpen(true)}>
                  Delete deployment
                </Button>
              </div>
            </div>
          </Sheet.Body>
        </Sheet>

        {modalOpen && (
          <Modal onOpenChange={setModalOpen} closable size="sm" aria-label="Delete deployment">
            <Modal.Header>Delete deployment</Modal.Header>
            <Modal.Body>
              <div className="flex flex-col gap-3">
                <FormField label="Move traffic to">
                  <Select aria-label="Move traffic to" options={environmentOptions} defaultValue="staging" />
                </FormField>
                <div className="flex items-center gap-2">
                  <Popover>
                    <Popover.Trigger asChild>
                      <Button size="sm" variant="outline" intent="neutral">
                        What happens?
                      </Button>
                    </Popover.Trigger>
                    <Popover.Body aria-label="What happens" className="w-64">
                      <Muted>Traffic moves first, then the deployment is removed. This can't be undone.</Muted>
                    </Popover.Body>
                  </Popover>
                  <Tooltip>
                    <Tooltip.Trigger asChild>
                      <Button size="sm" variant="ghost" intent="neutral">
                        Hover me
                      </Button>
                    </Tooltip.Trigger>
                    <Tooltip.Body>A tooltip inside a dialog inside a sheet.</Tooltip.Body>
                  </Tooltip>
                </div>
              </div>
            </Modal.Body>
            <Modal.Footer>
              <Button variant="ghost" intent="neutral" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button
                intent="danger"
                onClick={() => {
                  setModalOpen(false);
                  setToastOpen(true);
                }}
              >
                Delete
              </Button>
            </Modal.Footer>
          </Modal>
        )}

        <Toast open={toastOpen} intent="success" title="Deployment deleted" onClose={() => setToastOpen(false)}>
          Traffic moved to staging.
        </Toast>
      </Card>
    </Screen>
  );
}
