import { X } from "lucide-react";
import type { ReactNode } from "react";
import { Dialog } from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";

interface PromptDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function PromptDetailsDialog({
  open,
  onClose,
  children,
}: PromptDetailsDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Prompt details"
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      {children}
    </Dialog>
  );
}

export function PromptDetailsCloseIcon() {
  return <X aria-hidden className="h-4 w-4" />;
}
