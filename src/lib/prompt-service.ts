import { supabase } from "./supabase";
import type { FolderRecord, PromptInput, PromptRecord } from "../types";

interface PromptRow {
  id: string;
  title: string;
  description: string | null;
  content: string;
  folder_id: string | null;
  source_predefined_id: string | null;
  created_at: string;
  updated_at: string;
}

interface FolderRow {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

function toPromptRecord(row: PromptRow): PromptRecord {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    content: row.content,
    folderId: row.folder_id,
    sourcePredefinedId: row.source_predefined_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function toFolderRecord(row: FolderRow): FolderRecord {
  return {
    id: row.id,
    name: row.name,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapDbError(error: { message: string }, fallback: string): Error {
  if (error.message.includes("duplicate key")) {
    return new Error("A folder with this name already exists.");
  }
  if (
    error.message.includes("row-level security") ||
    error.message.includes("permission")
  ) {
    return new Error("You do not have permission to perform this action.");
  }
  return new Error(fallback);
}

export async function fetchPrompts(): Promise<PromptRecord[]> {
  const { data, error } = await supabase
    .from("personal_prompts")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw mapDbError(error, "Could not load your prompts.");
  return (data as PromptRow[]).map(toPromptRecord);
}

export async function fetchPromptCount(): Promise<number> {
  const { count, error } = await supabase
    .from("personal_prompts")
    .select("id", { count: "exact", head: true });
  if (error) throw mapDbError(error, "Could not load your prompt count.");
  return count ?? 0;
}

export async function createPrompt(input: PromptInput): Promise<PromptRecord> {
  const { data, error } = await supabase
    .from("personal_prompts")
    .insert({
      title: input.title,
      description: input.description,
      content: input.content,
      folder_id: input.folderId,
      source_predefined_id: input.sourcePredefinedId ?? null,
    })
    .select("*")
    .maybeSingle();
  if (error) throw mapDbError(error, "Could not create the prompt.");
  return toPromptRecord(data as PromptRow);
}

export async function updatePrompt(
  id: string,
  input: PromptInput,
): Promise<PromptRecord> {
  const { data, error } = await supabase
    .from("personal_prompts")
    .update({
      title: input.title,
      description: input.description,
      content: input.content,
      folder_id: input.folderId,
    })
    .eq("id", id)
    .select("*")
    .maybeSingle();
  if (error) throw mapDbError(error, "Could not save your changes.");
  return toPromptRecord(data as PromptRow);
}

export async function deletePrompt(id: string): Promise<void> {
  const { error } = await supabase
    .from("personal_prompts")
    .delete()
    .eq("id", id);
  if (error) throw mapDbError(error, "Could not delete the prompt.");
}

export async function fetchFolders(): Promise<FolderRecord[]> {
  const { data, error } = await supabase
    .from("prompt_folders")
    .select("*")
    .order("name", { ascending: true });
  if (error) throw mapDbError(error, "Could not load your folders.");
  return (data as FolderRow[]).map(toFolderRecord);
}

export async function createFolder(name: string): Promise<FolderRecord> {
  const { data, error } = await supabase
    .from("prompt_folders")
    .insert({ name })
    .select("*")
    .maybeSingle();
  if (error) throw mapDbError(error, "Could not create the folder.");
  return toFolderRecord(data as FolderRow);
}

export async function renameFolder(id: string, name: string): Promise<void> {
  const { error } = await supabase
    .from("prompt_folders")
    .update({ name })
    .eq("id", id);
  if (error) throw mapDbError(error, "Could not rename the folder.");
}

/**
 * Atomically unfiles all prompts in the folder and deletes it.
 * Runs as a single server-side operation: if any part fails, nothing changes.
 */
export async function unfileAndDeleteFolder(
  folderId: string,
): Promise<{ unfiledCount: number }> {
  const { data, error } = await supabase.rpc("unfile_and_delete_folder", {
    p_folder_id: folderId,
  });
  if (error) throw mapDbError(error, "Could not delete the folder.");
  const result = data as { unfiled_count: number } | null;
  return { unfiledCount: result?.unfiled_count ?? 0 };
}
