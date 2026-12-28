import { useEffect, useState, type FormEvent } from "react";
import { Field, Input, Textarea } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { ErrorMessage } from "../../components/ui/error-message";
import type { FolderRecord, PromptInput, PromptRecord } from "../../types";

export const MAX_TITLE_LENGTH = 120;
export const MAX_DESCRIPTION_LENGTH = 500;
export const MAX_CONTENT_LENGTH = 10000;

interface PromptFormDialogProps {
  open: boolean;
  onClose: () => void;
  folders: FolderRecord[];
  editing: PromptRecord | null;
  defaultFolderId: string | null;
  onSubmit: (input: PromptInput) => Promise<void>;
}

interface FormErrors {
  title?: string;
  content?: string;
}

export function PromptFormDialog({
  open,
  onClose,
  folders,
  editing,
  defaultFolderId,
  onSubmit,
}: PromptFormDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");
  const [folderId, setFolderId] = useState<string>("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTitle(editing?.title ?? "");
    setDescription(editing?.description ?? "");
    setContent(editing?.content ?? "");
    setFolderId(editing ? (editing.folderId ?? "") : (defaultFolderId ?? ""));
    setErrors({});
    setFormError(null);
  }, [open, editing, defaultFolderId]);

  if (!open) return null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setFormError(null);
    const nextErrors: FormErrors = {};
    if (!title.trim()) nextErrors.title = "Title is required.";
    else if (title.trim().length > MAX_TITLE_LENGTH)
      nextErrors.title = `Title must be at most ${MAX_TITLE_LENGTH} characters.`;
    if (!content.trim()) nextErrors.content = "Prompt content is required.";
    else if (content.trim().length > MAX_CONTENT_LENGTH)
      nextErrors.content = `Content must be at most ${MAX_CONTENT_LENGTH} characters.`;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim() ? description.trim() : null,
        content: content,
        folderId: folderId === "" ? null : folderId,
      });
      onClose();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Could not save the prompt.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={editing ? "Edit prompt" : "New prompt"}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl border border-surface-700 bg-surface-900 shadow-xl shadow-black/40"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="border-b border-surface-800 px-5 py-4">
          <h2 className="text-sm font-semibold text-ink-100">
            {editing ? "Edit prompt" : "New prompt"}
          </h2>
        </div>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="space-y-4 overflow-y-auto px-5 py-4">
            {formError ? <ErrorMessage message={formError} /> : null}
            <Field label="Title" htmlFor="prompt-title" error={errors.title}>
              <Input
                id="prompt-title"
                value={title}
                maxLength={MAX_TITLE_LENGTH}
                placeholder="e.g. Boundary value test cases"
                invalid={Boolean(errors.title)}
                onChange={(event) => setTitle(event.target.value)}
              />
            </Field>
            <Field label="Description (optional)" htmlFor="prompt-description">
              <Input
                id="prompt-description"
                value={description}
                maxLength={MAX_DESCRIPTION_LENGTH}
                placeholder="What this prompt is for"
                onChange={(event) => setDescription(event.target.value)}
              />
            </Field>
            <Field
              label="Prompt content"
              htmlFor="prompt-content"
              error={errors.content}
            >
              <Textarea
                id="prompt-content"
                rows={10}
                value={content}
                placeholder="The complete prompt text…"
                invalid={Boolean(errors.content)}
                onChange={(event) => setContent(event.target.value)}
              />
              <p className="mt-1 text-xs text-ink-400">
                {content.length.toLocaleString()} /{" "}
                {MAX_CONTENT_LENGTH.toLocaleString()} characters
              </p>
            </Field>
            <Field label="Folder (optional)" htmlFor="prompt-folder">
              <select
                id="prompt-folder"
                value={folderId}
                onChange={(event) => setFolderId(event.target.value)}
                className="h-10 w-full rounded-lg border border-surface-700 bg-surface-900 px-3 text-sm text-ink-100 transition-colors hover:border-surface-600 focus:border-accent-500 focus:outline-none focus:ring-2 focus:ring-accent-500/40"
              >
                <option value="">Unfiled</option>
                {folders.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="flex justify-end gap-2 border-t border-surface-800 px-5 py-4">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting
                ? "Saving…"
                : editing
                  ? "Save changes"
                  : "Create prompt"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
