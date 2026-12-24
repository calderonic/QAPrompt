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
  content: string;
}

export type Folder = {
  id: string;
  name: string;
};

export type PersonalPrompt = {
  id: string;
  title: string;
  content: string;
  folderId: string | null;
  favorite: boolean;
};

export type Favorite = {
  promptId: string;
  isPredefined: boolean;
};
