import { useMemo, useState } from "react";
import { Library, Save, X } from "lucide-react";
import { PageHeader } from "../../components/ui/page-header";
import { SearchInput } from "../../components/ui/input";
import { Button } from "../../components/ui/button";
import { Card, CardBody } from "../../components/ui/card";
import { Dialog } from "../../components/ui/dialog";
import { EmptyState } from "../../components/ui/empty-state";
import { ErrorMessage } from "../../components/ui/error-message";
import { Badge } from "../../components/ui/badge";
import { CopyButton } from "../../components/ui/copy-button";
import { PROMPT_CATEGORIES } from "../../data/prompt-categories";
import {
  getPredefinedPromptById,
  PREDEFINED_PROMPTS,
} from "../../data/predefined-prompts";
import { createPrompt } from "../../lib/prompt-service";
import { useAuth } from "../../lib/auth-context";
import { useFavorites } from "../favorites/use-favorites";
import { FavoriteButton } from "../favorites/favorite-button";
import type { PredefinedPrompt } from "../../types";

type DialogState =
  | { kind: "details"; prompt: PredefinedPrompt }
  | { kind: "saved" }
  | null;

export default function PromptLibraryPage() {
  const { user } = useAuth();
  const {
    isFavorite,
    pendingKey,
    togglePredefined,
    error: favoritesError,
  } = useFavorites();
  const [search, setSearch] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );
  const [dialog, setDialog] = useState<DialogState>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [favoriteError, setFavoriteError] = useState<string | null>(null);

  const visiblePrompts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return PREDEFINED_PROMPTS.filter((prompt) => {
      if (
        selectedCategoryId !== null &&
        prompt.categoryId !== selectedCategoryId
      ) {
        return false;
      }
      if (!query) return true;
      return (
        prompt.title.toLowerCase().includes(query) ||
        prompt.description.toLowerCase().includes(query) ||
        prompt.content.toLowerCase().includes(query)
      );
    });
  }, [search, selectedCategoryId]);

  const handleSaveAsCopy = async (prompt: PredefinedPrompt) => {
    if (!user) return;
    setSaveError(null);
    setSaving(true);
    try {
      await createPrompt({
        title: prompt.title,
        description: prompt.description,
        content: prompt.content,
        folderId: null,
        sourcePredefinedId: prompt.id,
      });
      setDialog({ kind: "saved" });
    } catch (error) {
      setSaveError(
        error instanceof Error
          ? error.message
          : "Could not save the prompt copy.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFavorite = async (prompt: PredefinedPrompt) => {
    setFavoriteError(null);
    try {
      await togglePredefined(prompt.id);
    } catch {
      setFavoriteError("Could not update the favorite. Please try again.");
    }
  };

  const activePrompt =
    dialog?.kind === "details"
      ? getPredefinedPromptById(dialog.prompt.id)
      : undefined;

  return (
    <div>
      <PageHeader
        title="QA Prompt Library"
        description="Ready-to-use prompts for common QA work. Copy any prompt into your favorite AI tool, or save it to My Prompts to customize it."
      />

      <div className="mt-8 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="w-full max-w-md">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search title, description, or content…"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={selectedCategoryId === null ? "primary" : "secondary"}
            onClick={() => setSelectedCategoryId(null)}
          >
            All
          </Button>
          {PROMPT_CATEGORIES.map((category) => (
            <Button
              key={category.id}
              size="sm"
              variant={
                selectedCategoryId === category.id ? "primary" : "secondary"
              }
              onClick={() => setSelectedCategoryId(category.id)}
            >
              {category.shortName}
            </Button>
          ))}
        </div>
      </div>

      <section aria-label="Predefined prompts" className="mt-8">
        {visiblePrompts.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visiblePrompts.map((prompt) => {
              const category = PROMPT_CATEGORIES.find(
                (candidate) => candidate.id === prompt.categoryId,
              );
              return (
                <Card
                  key={prompt.id}
                  className="flex h-full flex-col transition-colors hover:border-surface-600"
                >
                  <CardBody className="flex h-full flex-col">
                    <Badge>{category?.name ?? prompt.categoryId}</Badge>
                    <button
                      type="button"
                      onClick={() => setDialog({ kind: "details", prompt })}
                      className="mt-3 cursor-pointer text-left"
                    >
                      <h2 className="text-sm font-semibold text-ink-100 hover:text-accent-300">
                        {prompt.title}
                      </h2>
                    </button>
                    <p className="mt-1.5 line-clamp-3 flex-1 text-sm text-ink-400">
                      {prompt.description}
                    </p>
                    <div className="mt-4 flex items-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => setDialog({ kind: "details", prompt })}
                      >
                        View prompt
                      </Button>
                      <FavoriteButton
                        favorited={isFavorite("predefined", prompt.id)}
                        disabled={
                          pendingKey === `predefined:${prompt.id}` || !user
                        }
                        onToggle={() => void handleToggleFavorite(prompt)}
                      />
                    </div>
                  </CardBody>
                </Card>
              );
            })}
          </div>
        ) : search.trim() ? (
          <EmptyState
            icon={<Library aria-hidden className="h-6 w-6" />}
            title="No matching prompts"
            description={`No predefined prompts match "${search.trim()}". Try a different term or clear the category filter.`}
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch("");
                  setSelectedCategoryId(null);
                }}
              >
                <X aria-hidden className="h-4 w-4" />
                Clear search
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<Library aria-hidden className="h-6 w-6" />}
            title="No prompts in this category yet"
            description="Switch to another category or view the full library."
          />
        )}
      </section>

      {/* Details dialog */}
      {dialog?.kind === "details" && activePrompt ? (
        <Dialog
          open
          onClose={() => setDialog(null)}
          title={activePrompt.title}
          footer={
            <>
              <Button
                variant="secondary"
                onClick={() => handleSaveAsCopy(activePrompt)}
                disabled={saving || !user}
              >
                <Save aria-hidden className="h-4 w-4" />
                {saving ? "Saving…" : "Save as personal prompt"}
              </Button>
              <FavoriteButton
                favorited={isFavorite("predefined", activePrompt.id)}
                disabled={
                  pendingKey === `predefined:${activePrompt.id}` || !user
                }
                onToggle={() => void handleToggleFavorite(activePrompt)}
              />
              <CopyButton content={activePrompt.content} />
            </>
          }
        >
          <div className="space-y-4">
            {favoriteError ? <ErrorMessage message={favoriteError} /> : null}
            {favoritesError && !favoriteError ? (
              <ErrorMessage message={favoritesError} />
            ) : null}
            {saveError ? <ErrorMessage message={saveError} /> : null}
            {!user ? (
              <ErrorMessage message="Sign in to save this prompt as a personal copy. Use the account menu to sign in or register." />
            ) : null}
            <div className="flex flex-wrap items-center gap-2">
              <Badge>
                {PROMPT_CATEGORIES.find(
                  (category) => category.id === activePrompt.categoryId,
                )?.name ?? activePrompt.categoryId}
              </Badge>
            </div>
            <p className="text-sm text-ink-300">{activePrompt.description}</p>
            <pre className="max-h-[50vh] overflow-y-auto whitespace-pre-wrap rounded-lg border border-surface-800 bg-surface-950 p-4 font-mono text-sm text-ink-300">
              {activePrompt.content}
            </pre>
            <p className="text-xs text-ink-400">
              Predefined prompts are read-only. Save a copy to customize it in
              My Prompts.
            </p>
          </div>
        </Dialog>
      ) : null}

      {/* Save success dialog */}
      {dialog?.kind === "saved" ? (
        <Dialog
          open
          onClose={() => setDialog(null)}
          title="Prompt saved"
          footer={<Button onClick={() => setDialog(null)}>Done</Button>}
        >
          <p className="text-sm text-ink-300">
            An independent copy has been saved to My Prompts. You can edit it
            there without affecting the original predefined prompt.
          </p>
        </Dialog>
      ) : null}
    </div>
  );
}
