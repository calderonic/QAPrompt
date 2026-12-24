import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { Dialog } from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";
import type { PromptRecord } from "../../types";

import type { ReactNode } from "react";

interface PromptViewerDialogProps {
  prompt: PromptRecord | null;
  favoriteSlot?: ReactNode;
  onClose: () => void;
  onEdit: (prompt: PromptRecord) => void;
  onDelete: (prompt: PromptRecord) => void;
}

export function PromptViewerDialog({
  prompt,
  favoriteSlot,
  onClose,
  onEdit,
  onDelete,
}: PromptViewerDialogProps) {
  const [copied, setCopied] = useState(false);

  if (!prompt) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(prompt.content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={prompt.title}
      footer={
        <>
          {favoriteSlot}
          <Button variant="ghost" onClick={() => onDelete(prompt)}>
            Delete
          </Button>
          <Button variant="secondary" onClick={() => onEdit(prompt)}>
            Edit
          </Button>
          <Button onClick={handleCopy}>
            {copied ? (
              <>
                <Check aria-hidden className="h-4 w-4" />
                Copied
              </>
            ) : (
              <>
                <Copy aria-hidden className="h-4 w-4" />
                Copy prompt
              </>
            )}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {prompt.description ? (
          <p className="text-sm text-ink-300">{prompt.description}</p>
        ) : null}
        <pre className="max-h-96 overflow-y-auto whitespace-pre-wrap rounded-lg border border-surface-800 bg-surface-950 p-4 font-mono text-sm text-ink-300">
          {prompt.content}
        </pre>
        <p className="text-xs text-ink-400">
          Last updated{" "}
          {new Date(prompt.updatedAt).toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </p>
      </div>
    </Dialog>
  );
}
