import { useEffect, useState, type FormEvent } from "react";
import { Dialog } from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";
import { Field, Input } from "../../components/ui/input";
import { ErrorMessage } from "../../components/ui/error-message";

const MAX_FOLDER_NAME_LENGTH = 60;

export function FolderNameDialog({
  open,
  onClose,
  title,
  submitLabel,
  initialName,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  submitLabel: string;
  initialName?: string;
  onSubmit: (name: string) => Promise<void>;
}) {
  const [name, setName] = useState(initialName ?? "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (open) {
      setName(initialName ?? "");
      setError(null);
    }
  }, [open, initialName]);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Folder name is required.");
      return;
    }
    if (trimmed.length > MAX_FOLDER_NAME_LENGTH) {
      setError(
        `Folder name must be at most ${MAX_FOLDER_NAME_LENGTH} characters.`,
      );
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(trimmed);
      onClose();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Could not save the folder.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="folder-name-form" disabled={submitting}>
            {submitting ? "Saving…" : submitLabel}
          </Button>
        </>
      }
    >
      <form id="folder-name-form" onSubmit={handleSubmit} noValidate>
        <Field
          label="Folder name"
          htmlFor="folder-name"
          error={error ?? undefined}
        >
          <Input
            id="folder-name"
            value={name}
            maxLength={MAX_FOLDER_NAME_LENGTH}
            placeholder="e.g. Regression suite"
            invalid={Boolean(error)}
            onChange={(event) => setName(event.target.value)}
            autoFocus
          />
        </Field>
      </form>
    </Dialog>
  );
}

export function DeleteFolderDialog({
  open,
  onClose,
  folderName,
  promptCount,
  onMoveToUnfiled,
}: {
  open: boolean;
  onClose: () => void;
  folderName: string;
  promptCount: number;
  onMoveToUnfiled: () => Promise<void>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [working, setWorking] = useState(false);

  if (!open) return null;

  const handleMoveToUnfiled = async () => {
    setError(null);
    setWorking(true);
    try {
      await onMoveToUnfiled();
      onClose();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Could not delete the folder.",
      );
    } finally {
      setWorking(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Delete "${folderName}"?`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={working}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleMoveToUnfiled}
            disabled={working}
          >
            {working
              ? "Working…"
              : `Move ${promptCount} to Unfiled and delete`}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {error ? <ErrorMessage message={error} /> : null}
        <p className="text-sm text-ink-300">
          This folder contains {promptCount}{" "}
          {promptCount === 1 ? "prompt" : "prompts"}.
        </p>
        <p className="text-sm text-ink-400">
          The folder will be deleted, and all its prompts will be moved to
          Unfiled. No prompts or favorites will be lost.
        </p>
      </div>
    </Dialog>
  );
}

export function ConfirmDialog({
  open,
  onClose,
  title,
  message,
  confirmLabel,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => Promise<void>;
}) {
  const [error, setError] = useState<string | null>(null);
  const [working, setWorking] = useState(false);

  if (!open) return null;

  const handleConfirm = async () => {
    setError(null);
    setWorking(true);
    try {
      await onConfirm();
      onClose();
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : "Operation failed.",
      );
    } finally {
      setWorking(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={working}>
            Cancel
          </Button>
          <Button variant="danger" onClick={handleConfirm} disabled={working}>
            {working ? "Deleting…" : confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {error ? <ErrorMessage message={error} /> : null}
        <p className="text-sm text-ink-300">{message}</p>
      </div>
    </Dialog>
  );
}
