import { useCallback, useEffect, useState } from "react";
import {
  addPersonalFavorite,
  addPredefinedFavorite,
  fetchFavoriteEntries,
  removeFavorite,
} from "../../lib/favorite-service";
import { useAuth } from "../../lib/auth-context";
import type { FavoriteRecord } from "../../types";

export type FavoriteKind = "predefined" | "personal";

interface UseFavoritesResult {
  entries: FavoriteRecord[];
  loading: boolean;
  error: string | null;
  pendingKey: string | null;
  isFavorite: (kind: FavoriteKind, id: string) => boolean;
  togglePredefined: (id: string) => Promise<void>;
  togglePersonal: (id: string) => Promise<void>;
  reload: () => Promise<void>;
}

export function useFavorites(): UseFavoritesResult {
  const { user } = useAuth();
  const [entries, setEntries] = useState<FavoriteRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingKey, setPendingKey] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      setEntries(await fetchFavoriteEntries());
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Could not load favorites.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      setLoading(true);
      void reload();
    }
  }, [user, reload]);

  const isFavorite = useCallback(
    (kind: FavoriteKind, id: string) =>
      entries.some((entry) =>
        kind === "predefined"
          ? entry.predefinedPromptId === id
          : entry.personalPromptId === id,
      ),
    [entries],
  );

  const toggle = useCallback(
    async (kind: FavoriteKind, id: string) => {
      const key = `${kind}:${id}`;
      if (pendingKey) return;
      const existing = entries.find((entry) =>
        kind === "predefined"
          ? entry.predefinedPromptId === id
          : entry.personalPromptId === id,
      );
      setPendingKey(key);
      try {
        if (existing) {
          await removeFavorite(existing.id);
        } else if (kind === "predefined") {
          await addPredefinedFavorite(id);
        } else {
          await addPersonalFavorite(id);
        }
        await reload();
      } catch (caught) {
        const message =
          caught instanceof Error
            ? caught.message
            : "Could not update the favorite.";
        setError(message);
        throw caught instanceof Error ? caught : new Error(message);
      } finally {
        setPendingKey(null);
      }
    },
    [entries, pendingKey, reload],
  );

  const togglePredefined = useCallback(
    (id: string) => toggle("predefined", id),
    [toggle],
  );
  const togglePersonal = useCallback(
    (id: string) => toggle("personal", id),
    [toggle],
  );

  return {
    entries,
    loading,
    error,
    pendingKey,
    isFavorite,
    togglePredefined,
    togglePersonal,
    reload,
  };
}
