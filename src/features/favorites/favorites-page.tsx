import { useMemo, useState } from "react";
import { Library, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../../components/ui/page-header";
import { EmptyState } from "../../components/ui/empty-state";
import { LoadingIndicator } from "../../components/ui/loading-indicator";
import { ErrorMessage } from "../../components/ui/error-message";
import { Button } from "../../components/ui/button";
import { Card, CardBody } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Dialog } from "../../components/ui/dialog";
import { CopyButton } from "../../components/ui/copy-button";
import { useFavorites } from "./use-favorites";
import { FavoriteButton } from "./favorite-button";
import { getPredefinedPromptById } from "../../data/predefined-prompts";
import { PROMPT_CATEGORIES } from "../../data/prompt-categories";
import type { FavoriteRecord, PredefinedPrompt, PromptRecord } from "../../types";

type FavoriteTarget =
  | { kind: "predefined"; prompt: PredefinedPrompt; favorite: FavoriteRecord }
  | { kind: "personal"; prompt: PromptRecord; favorite: FavoriteRecord }
  | { kind: "unavailable"; favorite: FavoriteRecord };

interface ViewerState {
  title: string;
  description: string | null;
  content: string;
  meta: string;
}

function resolveTarget(entry: FavoriteRecord): FavoriteTarget | null {
  if (entry.predefinedPromptId !== null) {
    const prompt = getPredefinedPromptById(entry.predefinedPromptId);
    return prompt
      ? { kind: "predefined", prompt, favorite: entry }
      : { kind: "unavailable", favorite: entry };
  }
  if (entry.personalPromptId !== null && entry.personalPrompt) {
    return { kind: "personal", prompt: entry.personalPrompt, favorite: entry };
  }
  return null;
}

function viewerMeta(target: FavoriteTarget): string {
  if (target.kind === "personal") {
    return `Personal prompt · updated ${new Date(
      target.prompt.updatedAt,
    ).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
  }
  if (target.kind === "predefined") {
    const category = PROMPT_CATEGORIES.find(
      (candidate) => candidate.id === target.prompt.categoryId,
    );
    return category?.name ?? "Library prompt";
  }
  return "Library prompt";
}

export default function FavoritesPage() {
  const {
    entries,
    loading,
    error,
    pendingKey,
    togglePredefined,
    togglePersonal,
    reload,
  } = useFavorites();
  const navigate = useNavigate();
  const [viewer, setViewer] = useState<ViewerState | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const resolved = useMemo(
    () =>
      entries
        .map((entry) => ({ entry, target: resolveTarget(entry) }))
        .filter((item): item is { entry: FavoriteRecord; target: FavoriteTarget } =>
          item.target !== null,
        ),
    [entries],
  );

  const handleToggle = async (target: FavoriteTarget) => {
    setActionError(null);
    try {
      if (target.kind === "predefined") {
        await togglePredefined(target.prompt.id);
      } else if (target.kind === "personal") {
        await togglePersonal(target.prompt.id);
      } else {
        await togglePredefined(target.favorite.predefinedPromptId ?? "");
      }
      setViewer(null);
    } catch {
      setActionError("Could not update this favorite. Please try again.");
    }
  };

  if (loading) {
    return <LoadingIndicator label="Loading your favorites…" />;
  }

  return (
    <div>
      <PageHeader
        title="Favorites"
        description="Prompts you starred, from the library or your own collection."
      />

      {error ? (
        <div className="mt-6 space-y-4">
          <ErrorMessage message={error} />
          <Button variant="secondary" onClick={() => void reload()}>
            Try again
          </Button>
        </div>
      ) : null}
      {actionError ? (
        <div className="mt-6">
          <ErrorMessage message={actionError} />
        </div>
      ) : null}

      <div className="mt-8">
        {resolved.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {resolved.map(({ entry, target }) => {
              const pending =
                pendingKey === `predefined:${entry.predefinedPromptId}` ||
                pendingKey === `personal:${entry.personalPromptId}`;
              return (
                <Card
                  key={entry.id}
                  className="flex h-full flex-col transition-colors hover:border-surface-600"
                >
                  <CardBody className="flex h-full flex-col">
                    <div className="flex items-center gap-2">
                      <Badge>
                        {target.kind === "personal"
                          ? "Personal prompt"
                          : target.kind === "predefined"
                            ? (PROMPT_CATEGORIES.find(
                                (candidate) =>
                                  candidate.id === target.prompt.categoryId,
                              )?.name ?? "Library prompt")
                            : "Library prompt"}
                      </Badge>
                    </div>
                    {target.kind === "unavailable" ? (
                      <>
                        <h2 className="mt-3 text-sm font-semibold text-ink-400">
                          Prompt no longer available
                        </h2>
                        <p className="mt-1.5 flex-1 text-sm text-ink-400">
                          This favorite points to a library prompt that is no
                          longer in the catalog. You can remove it from your
                          favorites.
                        </p>
                        <div className="mt-4">
                          <Button
                            size="sm"
                            variant="danger"
                            disabled={pending}
                            onClick={() => void handleToggle(target)}
                          >
                            Remove favorite
                          </Button>
                        </div>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setViewer({
                              title: target.prompt.title,
                              description: target.prompt.description,
                              content: target.prompt.content,
                              meta: viewerMeta(target),
                            })
                          }
                          className="mt-3 cursor-pointer text-left"
                        >
                          <h2 className="text-sm font-semibold text-ink-100 hover:text-accent-300">
                            {target.prompt.title}
                          </h2>
                        </button>
                        <p className="mt-1.5 line-clamp-3 flex-1 text-sm text-ink-400">
                          {target.prompt.description ?? "No description."}
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <Button
                            size="sm"
                            onClick={() =>
                              setViewer({
                                title: target.prompt.title,
                                description: target.prompt.description,
                                content: target.prompt.content,
                                meta: viewerMeta(target),
                              })
                            }
                          >
                            View prompt
                          </Button>
                          <FavoriteButton
                            favorited
                            disabled={pending}
                            onToggle={() => void handleToggle(target)}
                          />
                        </div>
                      </>
                    )}
                  </CardBody>
                </Card>
              );
            })}
          </div>
        ) : !error ? (
          <EmptyState
            icon={<Star aria-hidden className="h-6 w-6" />}
            title="No favorites yet"
            description="Star a prompt in the QA Prompt Library or in My Prompts and it will show up here for quick access."
            action={
              <Button onClick={() => void navigate("/prompts")}>
                <Library aria-hidden className="h-4 w-4" />
                Browse the prompt library
              </Button>
            }
          />
        ) : null}
      </div>

      {viewer ? (
        <Dialog
          open
          onClose={() => setViewer(null)}
          title={viewer.title}
          footer={<CopyButton content={viewer.content} />}
        >
          <div className="space-y-4">
            <Badge>{viewer.meta}</Badge>
            {viewer.description ? (
              <p className="text-sm text-ink-300">{viewer.description}</p>
            ) : null}
            <pre className="max-h-[50vh] overflow-y-auto whitespace-pre-wrap rounded-lg border border-surface-800 bg-surface-950 p-4 font-mono text-sm text-ink-300">
              {viewer.content}
            </pre>
          </div>
        </Dialog>
      ) : null}
    </div>
  );
}
