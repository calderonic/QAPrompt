export type PromptCategoryId =
  | "requirements-analysis"
  | "jira-bug-reports"
  | "test-case-generation"
  | "test-case-review"
  | "qa-quality-reports";

export interface PromptCategory {
  id: PromptCategoryId;
  name: string;
  shortName: string;
  description: string;
}

export interface PredefinedPrompt {
  id: string;
  categoryId: PromptCategoryId;
  title: string;
  description: string;
  content: string;
}

export interface FolderRecord {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface PromptRecord {
  id: string;
  title: string;
  description: string | null;
  content: string;
  folderId: string | null;
  sourcePredefinedId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PromptInput {
  title: string;
  description: string | null;
  content: string;
  folderId: string | null;
  sourcePredefinedId?: string | null;
}

export interface FavoriteRecord {
  id: string;
  predefinedPromptId: string | null;
  personalPromptId: string | null;
  personalPrompt: PromptRecord | null;
  createdAt: string;
}
