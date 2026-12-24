import { supabase } from "./supabase";
import { isValidPredefinedPromptId } from "../data/predefined-prompts";
import type { FavoriteRecord, PromptRecord } from "../types";

interface FavoriteRow {
  id: string;
  predefined_prompt_id: string | null;
  personal_prompt_id: string | null;
  created_at: string;
}

function mapDbError(error: { message: string }, fallback: string): Error {
  if (
    error.message.includes("row-level security") ||
    error.message.includes("permission")
  ) {
    return new Error("You do not have permission to perform this action.");
  }
  return new Error(fallback);
}

function isDuplicateError(error: { message: string }): boolean {
  return error.message.includes("duplicate key");
}

/**
 * Loads the signed-in user's favorites and resolves each row against the
 * right source: predefined favorites against the static catalog (validated
 * with `isValidPredefinedPromptId`), personal favorites against the user's
 * `personal_prompts` records. A predefined favorite whose id is no longer in
 * the catalog is returned with `predefinedPromptId` still set so the page can
 * offer removal instead of crashing or inventing content.
 */
export async function fetchFavoriteEntries(): Promise<FavoriteRecord[]> {
  const [favoritesResult, promptsResult] = await Promise.all([
    supabase
      .from("favorites")
      .select("id, predefined_prompt_id, personal_prompt_id, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("personal_prompts")
      .select(
        "id, title, description, content, folder_id, source_predefined_id, created_at, updated_at",
      )
      .order("updated_at", { ascending: false }),
  ]);
  if (favoritesResult.error) {
    throw mapDbError(favoritesResult.error, "Could not load your favorites.");
  }
  if (promptsResult.error) {
    throw mapDbError(promptsResult.error, "Could not load your favorites.");
  }

  const prompts = promptsResult.data as unknown as PromptRecord[];
  return (favoritesResult.data as FavoriteRow[]).map((row) => ({
    id: row.id,
    predefinedPromptId: row.predefined_prompt_id,
    personalPromptId: row.personal_prompt_id,
    personalPrompt:
      prompts.find((prompt) => prompt.id === row.personal_prompt_id) ?? null,
    createdAt: row.created_at,
  }));
}

export async function addPredefinedFavorite(
  predefinedPromptId: string,
): Promise<void> {
  if (!isValidPredefinedPromptId(predefinedPromptId)) {
    throw new Error("This prompt is not part of the prompt library.");
  }
  const { error } = await supabase.from("favorites").insert({
    predefined_prompt_id: predefinedPromptId,
    personal_prompt_id: null,
  });
  if (error && !isDuplicateError(error)) {
    throw mapDbError(error, "Could not add the favorite.");
  }
}

export async function addPersonalFavorite(personalPromptId: string): Promise<void> {
  const { error } = await supabase.from("favorites").insert({
    predefined_prompt_id: null,
    personal_prompt_id: personalPromptId,
  });
  if (error && !isDuplicateError(error)) {
    throw mapDbError(error, "Could not add the favorite.");
  }
}

export async function removeFavorite(favoriteId: string): Promise<void> {
  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("id", favoriteId);
  if (error) throw mapDbError(error, "Could not remove the favorite.");
}
