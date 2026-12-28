import type { PromptCategory } from "../types";

export const PROMPT_CATEGORIES: PromptCategory[] = [
  {
    id: "requirements-analysis",
    name: "Requirements Analysis",
    shortName: "Requirements",
    description: "Analyze requirements for testability and gaps.",
  },
  {
    id: "jira-bug-reports",
    name: "Jira Bug Reports",
    shortName: "Bug Reports",
    description: "Write clear, reproducible bug reports in Jira.",
  },
  {
    id: "test-case-generation",
    name: "Test Case Generation",
    shortName: "Test Cases",
    description: "Generate structured test cases from requirements.",
  },
  {
    id: "test-case-review",
    name: "Test Case Review",
    shortName: "Review",
    description: "Review test cases for coverage and quality.",
  },
  {
    id: "qa-quality-reports",
    name: "QA Quality Reports",
    shortName: "Quality Reports",
    description: "Summarize quality status for stakeholders.",
  },
];
