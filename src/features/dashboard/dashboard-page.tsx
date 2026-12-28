import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, FolderOpen, Library, Star } from "lucide-react";
import { PageHeader } from "../../components/ui/page-header";
import { Card, CardBody } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { EmptyState } from "../../components/ui/empty-state";
import { ErrorMessage } from "../../components/ui/error-message";
import { Dialog } from "../../components/ui/dialog";
import { CopyButton } from "../../components/ui/copy-button";
import { useAuth } from "../../lib/auth-context";
import { fetchPromptCount } from "../../lib/prompt-service";
import {
  fetchFavoriteCount,
  fetchFavoriteEntries,
  resolveFavoriteEntry,
} from "../../lib/favorite-service";
import { PROMPT_CATEGORIES } from "../../data/prompt-categories";
import type { FavoriteRecord } from "../../types";

const modules = [
  {
    to: "/prompts",
    label: "QA Prompt Library",
    description: "Browse predefined prompts by category.",
    icon: <Library aria-hidden />,
  },
  {
    to: "/my-prompts",
    label: "My Prompts",
    description: "Create and organize your personal prompts.",
    icon: <FolderOpen aria-hidden />,
  },
  {
    to: "/favorites",
    label: "Favorites",
    description: "Quick access to prompts you saved.",
    icon: <Star aria-hidden />,
  },
  {
    to: "/learning",
    label: "Learning Center",
    description: "Guides and topics for QA practice.",
    icon: <BookOpen aria-hidden />,
  },
];

interface ViewerState {
  title: string;
  description: string | null;
  content: string;
  meta: string;
}

function favoriteMeta(favorite: FavoriteRecord): string {
  const resolved = resolveFavoriteEntry(favorite);
  if (resolved?.kind === "personal") {
    return "Personal prompt";
  }
  if (resolved?.kind === "predefined") {
    return (
      PROMPT_CATEGORIES.find(
        (category) => category.id === resolved.prompt.categoryId,
      )?.name ?? "Library prompt"
    );
  }
  return "Library prompt";
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [promptCount, setPromptCount] = useState<number | null>(null);
  const [promptCountError, setPromptCountError] = useState<string | null>(null);
  const [favoriteCount, setFavoriteCount] = useState<number | null>(null);
  const [favoriteCountError, setFavoriteCountError] = useState<string | null>(
    null,
  );
  const [favorites, setFavorites] = useState<FavoriteRecord[] | null>(null);
  const [favoritesError, setFavoritesError] = useState<string | null>(null);
  const [favoritesLoading, setFavoritesLoading] = useState(true);
  const [viewer, setViewer] = useState<ViewerState | null>(null);

  const loadStats = async () => {
    setPromptCountError(null);
    setFavoriteCountError(null);
    const [promptResult, favoriteResult] = await Promise.allSettled([
      fetchPromptCount(),
      fetchFavoriteCount(),
    ]);
    if (promptResult.status === "fulfilled") {
      setPromptCount(promptResult.value);
    } else {
      setPromptCountError("Could not load your prompt count.");
    }
    if (favoriteResult.status === "fulfilled") {
      setFavoriteCount(favoriteResult.value);
    } else {
      setFavoriteCountError("Could not load your favorites count.");
    }
  };

  const loadFavoritesPreview = async () => {
    setFavoritesLoading(true);
    setFavoritesError(null);
    try {
      setFavorites(await fetchFavoriteEntries());
    } catch {
      setFavoritesError("Could not load your favorites.");
    } finally {
      setFavoritesLoading(false);
    }
  };

  useEffect(() => {
    if (!user) return;
    void loadStats();
    void loadFavoritesPreview();
  }, [user]);

  const previewEntries = useMemo(
    () =>
      (favorites ?? [])
        .flatMap((favorite) => {
          const resolved = resolveFavoriteEntry(favorite);
          return resolved !== null && resolved.kind !== "unavailable"
            ? [{ favorite, resolved }]
            : [];
        })
        .slice(0, 4),
    [favorites],
  );

  const emailName = user?.email?.split("@")[0] ?? null;

  const renderStat = (
    label: string,
    icon: React.ReactNode,
    value: number | null,
    error: string | null,
  ) => (
    <Card>
      <CardBody className="flex items-center justify-between">
        <span className="text-sm text-ink-400">{label}</span>
        {error ? (
          <ErrorMessage message={error} />
        ) : value === null ? (
          <span className="text-sm text-ink-400" aria-live="polite">
            Loading…
          </span>
        ) : (
          <span className="flex items-center gap-2 text-lg font-semibold text-ink-100">
            <span aria-hidden className="[&>svg]:h-4 [&>svg]:w-4 text-accent-400">
              {icon}
            </span>
            {value}
          </span>
        )}
      </CardBody>
    </Card>
  );

  return (
    <div>
      <PageHeader
        title={
          authLoading
            ? "Dashboard"
            : emailName
              ? `Welcome back, ${emailName}`
              : "Welcome back"
        }
        description="Your overview of prompts, favorites, and learning resources."
      />

      <section aria-labelledby="stats-heading" className="mt-8">
        <h2 id="stats-heading" className="sr-only">
          Statistics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {renderStat(
            "My prompts",
            <FolderOpen aria-hidden />,
            promptCount,
            promptCountError,
          )}
          {renderStat(
            "Favorites",
            <Star aria-hidden />,
            favoriteCount,
            favoriteCountError,
          )}
        </div>
      </section>

      <section aria-labelledby="quick-access-heading" className="mt-10">
        <h2
          id="quick-access-heading"
          className="text-sm font-semibold text-ink-100"
        >
          Quick access
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {modules.map((module) => (
            <Link key={module.to} to={module.to} className="group">
              <Card className="h-full transition-colors group-hover:border-surface-600">
                <CardBody className="flex h-full items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent-500/10 text-accent-400 [&>svg]:h-4 [&>svg]:w-4"
                      >
                        {module.icon}
                      </span>
                      <h3 className="text-sm font-semibold text-ink-100">
                        {module.label}
                      </h3>
                    </div>
                    <p className="mt-2 text-sm text-ink-400">
                      {module.description}
                    </p>
                  </div>
                  <ArrowRight
                    aria-hidden
                    className="mt-1 h-4 w-4 shrink-0 text-ink-400 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-100"
                  />
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="favorites-preview-heading" className="mt-10">
        <div className="flex items-center justify-between">
          <h2
            id="favorites-preview-heading"
            className="text-sm font-semibold text-ink-100"
          >
            Recent favorites
          </h2>
          <Link
            to="/favorites"
            className="text-sm font-medium text-accent-400 hover:text-accent-300"
          >
            View all favorites
          </Link>
        </div>
        <div className="mt-4">
          {favoritesError ? (
            <div className="space-y-4">
              <ErrorMessage message={favoritesError} />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => void loadFavoritesPreview()}
              >
                Try again
              </Button>
            </div>
          ) : favoritesLoading ? (
            <span className="text-sm text-ink-400">Loading favorites…</span>
          ) : previewEntries.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {previewEntries.map(({ favorite, resolved }) => (
                <Card key={favorite.id}>
                  <CardBody>
                    <Badge>{favoriteMeta(favorite)}</Badge>
                    <button
                      type="button"
                      onClick={() =>
                        setViewer({
                          title: resolved.prompt.title,
                          description: resolved.prompt.description,
                          content: resolved.prompt.content,
                          meta: favoriteMeta(favorite),
                        })
                      }
                      className="mt-3 block cursor-pointer text-left"
                    >
                      <h3 className="text-sm font-semibold text-ink-100 hover:text-accent-300">
                        {resolved.prompt.title}
                      </h3>
                    </button>
                    <p className="mt-1.5 line-clamp-2 text-sm text-ink-400">
                      {resolved.prompt.description ?? "No description."}
                    </p>
                  </CardBody>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<Star aria-hidden className="h-6 w-6" />}
              title="No favorites yet"
              description="Star a prompt in the QA Prompt Library and it will show up here."
              action={
                <Button onClick={() => void navigate("/prompts")}>
                  <Library aria-hidden className="h-4 w-4" />
                  Browse the prompt library
                </Button>
              }
            />
          )}
        </div>
      </section>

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
