import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Folder,
  FolderPlus,
  Pencil,
  MoreVertical,
  Plus,
  Trash2,
} from "lucide-react";
import { useFavorites } from "../favorites/use-favorites";
import { FavoriteButton } from "../favorites/favorite-button";
import { PageHeader } from "../../components/ui/page-header";
import { SearchInput } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { EmptyState } from "../../components/ui/empty-state";
import { LoadingIndicator } from "../../components/ui/loading-indicator";
import { ErrorMessage } from "../../components/ui/error-message";
import {
  DropdownMenu,
  DropdownMenuItem,
} from "../../components/ui/dropdown-menu";
import {
  createFolder,
  createPrompt,
  deletePrompt,
  fetchFolders,
  fetchPrompts,
  renameFolder,
  unfileAndDeleteFolder,
  updatePrompt,
} from "../../lib/prompt-service";
import { useAuth } from "../../lib/auth-context";
import type { FolderRecord, PromptInput, PromptRecord } from "../../types";
import { PromptFormDialog } from "./prompt-form-dialog";
import { PromptViewerDialog } from "./prompt-viewer-dialog";
import { PromptCard } from "./prompt-card";
import {
  ConfirmDialog,
  DeleteFolderDialog,
  FolderNameDialog,
} from "./folder-dialogs";

type Filter =
  | { kind: "all" }
  | { kind: "unfiled" }
  | { kind: "folder"; id: string };

type DialogState =
  | { kind: "prompt-form"; editing: PromptRecord | null }
  | { kind: "viewer"; prompt: PromptRecord }
  | { kind: "prompt-delete"; prompt: PromptRecord }
  | { kind: "folder-create" }
  | { kind: "folder-rename"; folder: FolderRecord }
  | { kind: "folder-delete"; folder: FolderRecord }
  | null;

export default function MyPromptsPage() {
  const { user } = useAuth();
  const {
    isFavorite,
    pendingKey,
    togglePersonal,
  } = useFavorites();
  const [prompts, setPrompts] = useState<PromptRecord[]>([]);
  const [folders, setFolders] = useState<FolderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>({ kind: "all" });
  const [dialog, setDialog] = useState<DialogState>(null);
  const [favoriteError, setFavoriteError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const [promptList, folderList] = await Promise.all([
        fetchPrompts(),
        fetchFolders(),
      ]);
      setPrompts(promptList);
      setFolders(folderList);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not load your prompts.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      void load();
    }
  }, [user, load]);

  const folderName = useCallback(
    (folderId: string | null) =>
      folderId
        ? (folders.find((folder) => folder.id === folderId)?.name ?? null)
        : null,
    [folders],
  );

  const folderPromptCount = useCallback(
    (folderId: string) =>
      prompts.filter((prompt) => prompt.folderId === folderId).length,
    [prompts],
  );

  const visiblePrompts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return prompts.filter((prompt) => {
      if (filter.kind === "unfiled" && prompt.folderId !== null) return false;
      if (filter.kind === "folder" && prompt.folderId !== filter.id)
        return false;
      if (!query) return true;
      return (
        prompt.title.toLowerCase().includes(query) ||
        (prompt.description?.toLowerCase().includes(query) ?? false) ||
        prompt.content.toLowerCase().includes(query)
      );
    });
  }, [prompts, search, filter]);

  const handlePromptSubmit = async (input: PromptInput) => {
    const editing = dialog?.kind === "prompt-form" ? dialog.editing : null;
    if (editing) {
      const updated = await updatePrompt(editing.id, input);
      setPrompts((previous) =>
        previous.map((prompt) => (prompt.id === updated.id ? updated : prompt)),
      );
    } else {
      const created = await createPrompt(input);
      setPrompts((previous) => [created, ...previous]);
    }
  };

  const handlePromptDelete = async (prompt: PromptRecord) => {
    await deletePrompt(prompt.id);
    setPrompts((previous) => previous.filter((item) => item.id !== prompt.id));
  };

  const handleToggleFavorite = async (prompt: PromptRecord) => {
    setFavoriteError(null);
    try {
      await togglePersonal(prompt.id);
    } catch {
      setFavoriteError("Could not update the favorite. Please try again.");
    }
  };

  const handleFolderDelete = async (folder: FolderRecord) => {
    await unfileAndDeleteFolder(folder.id);
    setFolders((previous) => previous.filter((item) => item.id !== folder.id));
    setPrompts((previous) =>
      previous.map((prompt) =>
        prompt.folderId === folder.id ? { ...prompt, folderId: null } : prompt,
      ),
    );
    if (filter.kind === "folder" && filter.id === folder.id) {
      setFilter({ kind: "all" });
    }
  };

  if (loading) {
    return <LoadingIndicator label="Loading your prompts…" />;
  }

  if (loadError) {
    return (
      <div className="space-y-4">
        <ErrorMessage message={loadError} />
        <Button variant="secondary" onClick={() => void load()}>
          Try again
        </Button>
      </div>
    );
  }

  const activeFolder =
    filter.kind === "folder"
      ? (folders.find((folder) => folder.id === filter.id) ?? null)
      : null;

  return (
    <div>
      <PageHeader
        title="My Prompts"
        description="Your personal prompt collection. Organize prompts into folders and edit them any time."
        actions={
          <Button
            onClick={() => setDialog({ kind: "prompt-form", editing: null })}
          >
            <Plus aria-hidden className="h-4 w-4" />
            New prompt
          </Button>
        }
      />

      <div className="mt-8 flex flex-col gap-4 lg:flex-row">
        {/* Folder navigation */}
        <aside aria-label="Folders" className="shrink-0 lg:w-56">
          <div className="rounded-xl border border-surface-800 bg-surface-900 p-3">
            <div className="flex items-center justify-between px-2 pb-2">
              <span className="text-xs font-semibold tracking-wide text-ink-400 uppercase">
                Folders
              </span>
              <Button
                variant="ghost"
                size="sm"
                aria-label="New folder"
                onClick={() => setDialog({ kind: "folder-create" })}
              >
                <FolderPlus aria-hidden className="h-3.5 w-3.5" />
              </Button>
            </div>
            <ul className="space-y-1">
              <li>
                <button
                  type="button"
                  onClick={() => setFilter({ kind: "all" })}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors ${
                    filter.kind === "all"
                      ? "bg-accent-500/10 font-medium text-accent-300"
                      : "text-ink-300 hover:bg-surface-800"
                  }`}
                >
                  All prompts
                  <span className="text-xs text-ink-400">{prompts.length}</span>
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setFilter({ kind: "unfiled" })}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-sm transition-colors ${
                    filter.kind === "unfiled"
                      ? "bg-accent-500/10 font-medium text-accent-300"
                      : "text-ink-300 hover:bg-surface-800"
                  }`}
                >
                  Unfiled
                  <span className="text-xs text-ink-400">
                    {prompts.filter((prompt) => prompt.folderId === null).length}
                  </span>
                </button>
              </li>
              {folders.map((folder) => (
                <li key={folder.id} className="group/folder relative">
                  <button
                    type="button"
                    onClick={() =>
                      setFilter({ kind: "folder", id: folder.id })
                    }
                    className={`flex w-full cursor-pointer items-center justify-between rounded-lg pr-8 pl-2 py-1.5 text-sm transition-colors ${
                      filter.kind === "folder" && filter.id === folder.id
                        ? "bg-accent-500/10 font-medium text-accent-300"
                        : "text-ink-300 hover:bg-surface-800"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Folder aria-hidden className="h-4 w-4 shrink-0" />
                      <span className="truncate">{folder.name}</span>
                    </span>
                    <span className="text-xs text-ink-400">
                      {folderPromptCount(folder.id)}
                    </span>
                  </button>
                  <div className="absolute top-1/2 right-1 -translate-y-1/2">
                    <DropdownMenu
                      trigger={
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label={`Folder options for ${folder.name}`}
                          className="opacity-0 group-hover/folder:opacity-100 focus:opacity-100"
                        >
                          <MoreVertical aria-hidden className="h-3.5 w-3.5" />
                        </Button>
                      }
                    >
                      <DropdownMenuItem
                        onSelect={() =>
                          setDialog({ kind: "folder-rename", folder })
                        }
                      >
                        <span className="flex items-center gap-2">
                          <Pencil aria-hidden className="h-3.5 w-3.5" />
                          Rename
                        </span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onSelect={() =>
                          setDialog({ kind: "folder-delete", folder })
                        }
                      >
                        <span className="flex items-center gap-2">
                          <Trash2 aria-hidden className="h-3.5 w-3.5" />
                          Delete
                        </span>
                      </DropdownMenuItem>
                    </DropdownMenu>
                  </div>
                </li>
              ))}
              {folders.length === 0 ? (
                <li className="px-2 py-1.5 text-xs text-ink-400">
                  No folders yet. Use the + button to create one.
                </li>
              ) : null}
            </ul>
          </div>
        </aside>

        {/* Prompt list area */}
        <div className="min-w-0 flex-1">
          <div className="max-w-md">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search title, description, or content…"
            />
          </div>

          <div className="mt-6">
            {visiblePrompts.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {visiblePrompts.map((prompt) => (
                  <PromptCard
                    key={prompt.id}
                    title={prompt.title}
                    description={prompt.description}
                    folderName={folderName(prompt.folderId)}
                    updatedAt={prompt.updatedAt}
                    folderIcon={
                      <Folder aria-hidden className="h-3.5 w-3.5 shrink-0" />
                    }
                    favoriteSlot={
                      <FavoriteButton
                        favorited={isFavorite("personal", prompt.id)}
                        disabled={
                          pendingKey === `personal:${prompt.id}` || !user
                        }
                        onToggle={() => void handleToggleFavorite(prompt)}
                      />
                    }
                    onOpen={() => setDialog({ kind: "viewer", prompt })}
                    onEdit={() =>
                      setDialog({ kind: "prompt-form", editing: prompt })
                    }
                    onDelete={() =>
                      setDialog({ kind: "prompt-delete", prompt })
                    }
                  />
                ))}
              </div>
            ) : search.trim() ? (
              <EmptyState
                title="No matching prompts"
                description={`No prompts match "${search.trim()}". Try a different search term.`}
              />
            ) : filter.kind === "unfiled" ? (
              <EmptyState
                title="Nothing unfiled"
                description="Every prompt belongs to a folder. Create a new prompt without a folder to see it here."
              />
            ) : filter.kind === "folder" && activeFolder ? (
              <EmptyState
                title={`"${activeFolder.name}" is empty`}
                description="Move or create prompts into this folder to see them here."
              />
            ) : (
              <EmptyState
                title="No prompts yet"
                description="Create your first personal prompt, or save one from the QA Prompt Library."
                action={
                  <Button
                    onClick={() =>
                      setDialog({ kind: "prompt-form", editing: null })
                    }
                  >
                    <Plus aria-hidden className="h-4 w-4" />
                    New prompt
                  </Button>
                }
              />
            )}
          </div>
        </div>
      </div>

      {/* Dialogs */}
      <PromptFormDialog
        open={dialog?.kind === "prompt-form"}
        onClose={() => setDialog(null)}
        folders={folders}
        editing={dialog?.kind === "prompt-form" ? dialog.editing : null}
        defaultFolderId={filter.kind === "folder" ? filter.id : null}
        onSubmit={handlePromptSubmit}
      />
      {favoriteError ? (
        <div className="mt-4">
          <ErrorMessage message={favoriteError} />
        </div>
      ) : null}
      {dialog?.kind === "viewer" ? (
        <PromptViewerDialog
          prompt={dialog.prompt}
          favoriteSlot={
            <FavoriteButton
              favorited={isFavorite("personal", dialog.prompt.id)}
              disabled={pendingKey === `personal:${dialog.prompt.id}` || !user}
              onToggle={() => void handleToggleFavorite(dialog.prompt)}
            />
          }
          onClose={() => setDialog(null)}
          onEdit={(prompt) =>
            setDialog({ kind: "prompt-form", editing: prompt })
          }
          onDelete={(prompt) =>
            setDialog({ kind: "prompt-delete", prompt })
          }
        />
      ) : null}
      {dialog?.kind === "prompt-delete" ? (
        <ConfirmDialog
          open
          onClose={() => setDialog(null)}
          title={`Delete "${dialog.prompt.title}"?`}
          message="This personal prompt will be permanently deleted, along with any favorite you starred it with. This cannot be undone."
          confirmLabel="Delete prompt"
          onConfirm={() => handlePromptDelete(dialog.prompt)}
        />
      ) : null}
      <FolderNameDialog
        open={dialog?.kind === "folder-create"}
        onClose={() => setDialog(null)}
        title="New folder"
        submitLabel="Create folder"
        onSubmit={async (name) => {
          const created = await createFolder(name);
          setFolders((previous) =>
            [...previous, created].sort((a, b) =>
              a.name.localeCompare(b.name),
            ),
          );
        }}
      />
      {dialog?.kind === "folder-rename" ? (
        <FolderNameDialog
          open
          onClose={() => setDialog(null)}
          title={`Rename "${dialog.folder.name}"`}
          submitLabel="Rename"
          initialName={dialog.folder.name}
          onSubmit={async (name) => {
            await renameFolder(dialog.folder.id, name);
            setFolders((previous) =>
              previous
                .map((folder) =>
                  folder.id === dialog.folder.id ? { ...folder, name } : folder,
                )
                .sort((a, b) => a.name.localeCompare(b.name)),
            );
          }}
        />
      ) : null}
      {dialog?.kind === "folder-delete" ? (
        <DeleteFolderDialog
          open
          onClose={() => setDialog(null)}
          folderName={dialog.folder.name}
          promptCount={folderPromptCount(dialog.folder.id)}
          onMoveToUnfiled={() => handleFolderDelete(dialog.folder)}
        />
      ) : null}
    </div>
  );
}
