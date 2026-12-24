import { Folder, Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import { Card, CardBody } from "../../components/ui/card";

interface PromptCardProps {
  title: string;
  description: string | null;
  folderName: string | null;
  updatedAt: string;
  folderIcon?: ReactNode;
  onOpen: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

export function PromptCard({
  title,
  description,
  folderName,
  updatedAt,
  folderIcon,
  onOpen,
  onEdit,
  onDelete,
}: PromptCardProps) {
  return (
    <Card className="transition-colors hover:border-surface-600">
      <CardBody>
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={onOpen}
            className="cursor-pointer text-left"
          >
            <h3 className="text-sm font-semibold text-ink-100 hover:text-accent-300">
              {title}
            </h3>
          </button>
          {(onEdit || onDelete) && (
            <div className="flex shrink-0 items-center gap-1">
              {onEdit && (
                <button
                  type="button"
                  onClick={onEdit}
                  aria-label={`Edit ${title}`}
                  className="cursor-pointer rounded-md p-1.5 text-ink-400 transition-colors hover:bg-surface-800 hover:text-ink-100"
                >
                  <Pencil aria-hidden className="h-3.5 w-3.5" />
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={onDelete}
                  aria-label={`Delete ${title}`}
                  className="cursor-pointer rounded-md p-1.5 text-ink-400 transition-colors hover:bg-surface-800 hover:text-danger-500"
                >
                  <Trash2 aria-hidden className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
        {description ? (
          <p className="mt-1.5 line-clamp-2 text-sm text-ink-400">{description}</p>
        ) : null}
        <div className="mt-3 flex items-center gap-2 text-xs text-ink-400">
          {folderIcon}
          <span>{folderName ?? "Unfiled"}</span>
          <span aria-hidden>·</span>
          <span>
            Updated{" "}
            {new Date(updatedAt).toLocaleDateString(undefined, {
              month: "short",
              day: "numeric",
            })}
          </span>
        </div>
      </CardBody>
    </Card>
  );
}

export function FolderChip({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-1">
      <Folder aria-hidden className="h-3.5 w-3.5" />
      {name}
    </span>
  );
}
