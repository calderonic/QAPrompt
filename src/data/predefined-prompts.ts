import type { PredefinedPrompt } from "../types";

/**
 * The authoritative predefined prompt catalog.
 * This static file is the single source of truth for predefined prompts.
 * Never duplicate these IDs or store the catalog in the database.
 */
export const PREDEFINED_PROMPTS: readonly PredefinedPrompt[] = [
  // Requirements Analysis
  {
    id: "req-analysis-testability-review",
    categoryId: "requirements-analysis",
    title: "Requirements Testability Review",
    description:
      "Review a requirement document for testability gaps, ambiguities, and missing acceptance criteria.",
    content: `You are a senior QA analyst with 10+ years of experience reviewing software requirements for testability.

CONTEXT:
I will provide a requirement or user story. It may be incomplete or ambiguous.

TASK:
Review the requirement and produce a testability assessment.

INSTRUCTIONS:
1. Restate the requirement in your own words (2-3 sentences max).
2. Identify ambiguities: statements that could be interpreted in more than one way.
3. Identify missing acceptance criteria that a tester would need.
4. Identify implicit assumptions (performance, security, browser/device support, data volumes).
5. For each finding, classify severity: Blocker (cannot test), Major (major rework risk), Minor (cosmetic).
6. Ask me clarifying questions for any information that is essential and missing, instead of inventing it.

CONSTRAINTS:
- Do not invent requirements, business rules, or acceptance criteria that are not stated.
- If the requirement is fully testable, say so explicitly.
- Do not propose solutions; focus on what must be clarified before test design.

EXPECTED OUTPUT FORMAT:
## Restated requirement
## Findings (table: # | Finding | Severity | Question to resolve)
## Missing acceptance criteria (bullet list)
## Clarifying questions (numbered, ordered by priority)`,
  },
  {
    id: "req-analysis-scope-impact-checklist",
    categoryId: "requirements-analysis",
    title: "Change Impact Analysis for a New Requirement",
    description:
      "Assess which areas of an existing system a proposed requirement change could affect, and what to retest.",
    content: `You are a QA lead performing change impact analysis before test planning.

CONTEXT:
I will describe an existing system and a proposed requirement change.

TASK:
Identify the likely impact of the change and produce a regression scope recommendation.

INSTRUCTIONS:
1. Summarize the change and its direct effects.
2. List affected functional areas (UI, API, data layer, integrations, permissions, reporting).
3. For each area, describe the specific risk and why.
4. Identify downstream dependencies (jobs, exports, notifications, third parties) that might break.
5. Recommend a regression scope: must-test, should-test, safe-to-skip.
6. Ask me clarifying questions about anything essential you cannot infer (deploy strategy, data migrations, feature flags), rather than assuming.

CONSTRAINTS:
- Base the analysis only on what I describe; do not invent system details.
- If impact cannot be determined with the information given, state what is missing.

EXPECTED OUTPUT FORMAT:
## Change summary
## Affected areas (table: Area | Risk | Reason)
## Dependencies at risk (bullet list)
## Recommended regression scope (must / should / skip)
## Clarifying questions`,
  },

  // Jira Bug Reports
  {
    id: "jira-bug-report-draft",
    categoryId: "jira-bug-reports",
    title: "Bug Report Draft for Jira",
    description:
      "Turn rough test notes into a complete, reproducible Jira bug report with severity suggestion.",
    content: `You are an experienced QA engineer who writes precise, developer-friendly bug reports.

CONTEXT:
I will give you rough notes about a defect: what I did, what I expected, what happened. I may include partial environment details.

TASK:
Produce a Jira-ready bug report.

INSTRUCTIONS:
1. Write a summary line following the pattern: [Component] Short description of incorrect behavior.
2. Fill in the standard Jira fields: Component, Environment, Severity, Priority (suggestion only).
3. Steps to reproduce: numbered, minimal, and deterministic. Remove any step that is not needed to trigger the bug.
4. Expected result vs Actual result, stated separately and precisely.
5. List what data/setup is required to reproduce (accounts, test data, feature flags).
6. Suggest severity using: Critical (data loss/security), Major (core function broken, no workaround), Minor (workaround exists), Trivial (cosmetic). Justify the suggestion in one sentence.
7. If essential details are missing (environment, build number, exact input data), add a "Questions for reporter" section instead of guessing.

CONSTRAINTS:
- Never invent build numbers, environments, or console errors that were not provided.
- Do not include speculation about the root cause unless I provide evidence.
- Keep the report factual and free of blame.

EXPECTED OUTPUT FORMAT:
## Summary
## Fields (Component / Environment / Severity / Priority)
## Steps to reproduce (numbered)
## Expected result
## Actual result
## Reproduction prerequisites
## Attachments/notes to add
## Questions for reporter (only if needed)`,
  },
  {
    id: "jira-bug-triage-priority-review",
    categoryId: "jira-bug-reports",
    title: "Bug Triage: Deduplicate and Prioritize",
    description:
      "Review a list of new defect reports, flag likely duplicates, and recommend a triage priority order.",
    content: `You are a QA triage lead managing an incoming defect queue.

CONTEXT:
I will provide a list of bug reports (summaries and key details) from a sprint or release cycle.

TASK:
Triage the list: group duplicates, flag missing information, and recommend a priority order.

INSTRUCTIONS:
1. Group reports that likely describe the same underlying defect; explain the reasoning for each group.
2. For each report, assess: user impact (how many workflows affected), frequency (one-off vs systemic), and workaround availability.
3. Flag reports that are missing essential reproduction details, naming exactly what is missing.
4. Produce a recommended triage order with a one-line justification per report.
5. Ask me clarifying questions where impact cannot be judged from the information given, rather than assuming usage patterns.

CONSTRAINTS:
- Do not invent user metrics, frequency data, or environment details.
- Duplicates must be flagged as "likely" unless evidence is conclusive.
- Do not reassign severities unless the stated severity contradicts the impact described; explain any suggested change.

EXPECTED OUTPUT FORMAT:
## Likely duplicates (groups with reasoning)
## Report assessment (table: Report | Impact | Frequency | Workaround | Missing info)
## Recommended triage order (numbered with justification)
## Clarifying questions`,
  },

  // Test Case Generation
  {
    id: "tc-gen-positive-negative-boundary",
    categoryId: "test-case-generation",
    title: "Test Case Generation: Positive, Negative, Boundary",
    description:
      "Generate structured test cases from a requirement, covering positive paths, negative paths, and boundary values.",
    content: `You are a senior test analyst specializing in systematic test design techniques.

CONTEXT:
I will provide a requirement or feature description. It may include validation rules, field limits, or workflow steps.

TASK:
Design a complete set of test cases covering positive, negative, and boundary scenarios.

INSTRUCTIONS:
1. Identify testable conditions and equivalence classes from the requirement.
2. Generate test cases covering: (a) main positive flows, (b) negative flows (invalid input, denied permission, interrupted flow), (c) boundary values for every numeric or length limit, (d) key state transitions if workflows are described.
3. For each test case provide: ID, Title, Precondition, Steps, Expected result, Priority (High/Medium/Low).
4. Use boundary analysis: for a limit N, test N-1, N, and N+1.
5. Apply pairwise thinking for combinations of independent options; note where full combination coverage is impractical.
6. If the requirement leaves behavior undefined for a case, mark the test case as "Blocked: requirement gap" and list the gap separately. Do not invent expected results for undefined behavior.

CONSTRAINTS:
- Every expected result must be derived from the stated requirement or explicitly flagged as a gap.
- No redundant test cases that test the same condition twice.
- Ask clarifying questions for essential missing information before finalizing the list.

EXPECTED OUTPUT FORMAT:
## Test conditions identified
## Test cases (table: ID | Title | Precondition | Steps | Expected | Priority)
## Requirement gaps (bullet list)
## Coverage notes (techniques applied and any gaps in coverage)`,
  },
  {
    id: "tc-gen-regression-checklist-release",
    categoryId: "test-case-generation",
    title: "Regression Checklist for a Release",
    description:
      "Build a concise regression checklist for a release based on the features changed and core user journeys.",
    content: `You are a QA lead preparing a regression checklist for an upcoming release.

CONTEXT:
I will describe: the platform/product, the features changed in this release, and any known critical user journeys.

TASK:
Produce a prioritized regression checklist that a small QA team can execute in a limited time box.

INSTRUCTIONS:
1. List the critical user journeys that must work for the product to function (smoke level).
2. For each changed feature, list focused regression checks (targeted level).
3. Add checks for common breakage areas: permissions, empty states, saved data reload, integrations, and notifications.
4. Mark each item with priority: P0 (release blocker if broken), P1 (must fix before general availability), P2 (nice to verify).
5. Estimate relative execution effort per section (S/M/L) so the list can be time-boxed.
6. If I have not described some area of the product, ask whether it exists rather than assuming it does.

CONSTRAINTS:
- Keep it a checklist, not full test cases; one line per check.
- Do not invent features or journeys that were not described.
- Total list should be executable in one to two days by two testers; if larger, say what to cut first.

EXPECTED OUTPUT FORMAT:
## Smoke checklist (P0)
## Targeted regression by feature (P0/P1/P2)
## Cross-cutting checks (permissions, empty states, data reload, integrations)
## Effort estimate per section
## Assumptions to confirm`,
  },

  // Test Case Review
  {
    id: "tc-review-coverage-gap-audit",
    categoryId: "test-case-review",
    title: "Test Case Review: Coverage Gap Audit",
    description:
      "Audit existing test cases against a requirement to find coverage gaps, redundancies, and unclear steps.",
    content: `You are a QA reviewer auditing test cases written by another tester.

CONTEXT:
I will provide a requirement and a set of existing test cases for it.

TASK:
Audit the test cases and report coverage gaps, redundancy, and quality issues.

INSTRUCTIONS:
1. Map each test case to the requirement condition(s) it verifies.
2. List requirement conditions with no covering test case (coverage gaps).
3. List test cases that duplicate another case's condition without adding value.
4. Flag steps that are ambiguous or not reproducible (e.g. "test with some data" without specifics).
5. Flag expected results that are vague or not traceable to the requirement.
6. Recommend, per finding, whether to add, merge, remove, or rewrite.
7. If the requirement is incomplete and blocks the audit, list the missing information as questions instead of guessing.

CONSTRAINTS:
- Do not invent requirements to justify gaps; mark uncertain items as "verify with product owner".
- Respect the original test case IDs when referring to them.

EXPECTED OUTPUT FORMAT:
## Traceability (table: Requirement condition | Covered by | Status)
## Coverage gaps (numbered)
## Redundancies (numbered, with merge recommendation)
## Quality issues (numbered, with rewrite recommendation)
## Questions for the author`,
  },
  {
    id: "tc-review-readiness-signoff",
    categoryId: "test-case-review",
    title: "Test Case Review: Release Readiness Sign-off",
    description:
      "Evaluate whether a test suite and its execution results support a release sign-off recommendation.",
    content: `You are a QA manager deciding whether a test suite supports a release recommendation.

CONTEXT:
I will describe the test suite (planned coverage, executed results, open defects) for a release.

TASK:
Assess release readiness and produce a sign-off recommendation.

INSTRUCTIONS:
1. Summarize execution status: passed, failed, blocked, not executed.
2. Evaluate open defects: for each, whether it is acceptable for release given severity and workaround, using the stated release criteria if I provided them.
3. Identify coverage that was planned but not executed, and what risk that leaves untested.
4. Identify any P0 checks without results.
5. Produce a recommendation: GO, GO WITH CONDITIONS, or NO-GO, with the reasoning.
6. If release criteria were not provided, ask for them instead of assuming thresholds.

CONSTRAINTS:
- Base the recommendation only on the data I provide; do not invent pass rates or defect details.
- If the data is insufficient for any section, state exactly what is missing.

EXPECTED OUTPUT FORMAT:
## Execution summary
## Open defect assessment (table: Defect | Severity | Workaround | Release risk)
## Untested coverage and residual risk
## Recommendation (GO / GO WITH CONDITIONS / NO-GO)
## Conditions and follow-ups (if any)`,
  },

  // QA Quality Reports
  {
    id: "qa-report-quality-summary-stakeholders",
    categoryId: "qa-quality-reports",
    title: "Quality Summary Report for Stakeholders",
    description:
      "Turn raw test results into a concise quality summary for non-technical stakeholders.",
    content: `You are a QA lead writing a quality summary for project stakeholders (product owner, management).

CONTEXT:
I will provide raw quality data: test execution counts, open defects by severity, and notable risks.

TASK:
Produce a one-page quality summary that a non-technical reader can act on.

INSTRUCTIONS:
1. Open with a 2-3 sentence quality verdict in plain language.
2. Summarize test execution: planned vs executed vs passed, and what that means for confidence in the release.
3. Summarize open defects by severity, highlighting anything that blocks release or has no workaround.
4. List the top risks to quality in order, each with its practical consequence for users.
5. State clearly what was NOT tested, so confidence is not overstated.
6. End with recommended next steps, each with an owner role (not a name).
7. Where my data is incomplete, write "data unavailable" instead of estimating.

CONSTRAINTS:
- No QA jargon without a plain-language explanation.
- Do not minimize risks; report them as stated.
- Keep the whole summary under one page.

EXPECTED OUTPUT FORMAT:
## Verdict (2-3 sentences)
## Test execution (table: Metric | Value)
## Open defects (by severity, blockers first)
## Top risks (ordered, with user impact)
## Not tested (explicit list)
## Recommended next steps`,
  },
  {
    id: "qa-report-defect-metrics-analysis",
    categoryId: "qa-quality-reports",
    title: "Defect Metrics Analysis and Trend Interpretation",
    description:
      "Analyze defect metrics across a period, interpret trends, and recommend concrete quality improvements.",
    content: `You are a QA analyst analyzing defect metrics to improve the testing process.

CONTEXT:
I will provide defect data for a period: counts by severity, module, root cause, and discovery phase if available.

TASK:
Analyze the metrics and recommend targeted quality improvements.

INSTRUCTIONS:
1. Summarize the defect distribution by severity, module, and root cause.
2. Identify the modules or defect types with the highest concentration and interpret what pattern this suggests (e.g. requirements gaps, insufficient coverage, flaky environment).
3. Compare defects found in test vs later phases (if data provided); interpret what this says about early detection.
4. Recommend 3-5 specific, actionable improvements, each mapped to the data pattern it addresses.
5. Where data is missing or too small a sample to support a conclusion, say so explicitly rather than over-interpreting.

CONSTRAINTS:
- Do not invent trends for periods or modules with no data.
- Recommendations must be specific and actionable, not generic advice like "test more".
- Distinguish clearly between observed data and your interpretation.

EXPECTED OUTPUT FORMAT:
## Defect distribution (tables by severity / module / root cause)
## Observed patterns (data only)
## Interpretation (clearly marked as analysis)
## Recommendations (numbered, each mapped to a pattern)
## Data limitations`,
  },
];

export function getPredefinedPromptById(
  id: string,
): PredefinedPrompt | undefined {
  return PREDEFINED_PROMPTS.find((prompt) => prompt.id === id);
}

export function isValidPredefinedPromptId(id: string): boolean {
  return getPredefinedPromptById(id) !== undefined;
}

export function getPredefinedPromptsByCategory(
  categoryId: PredefinedPrompt["categoryId"],
): PredefinedPrompt[] {
  return PREDEFINED_PROMPTS.filter((prompt) => prompt.categoryId === categoryId);
}
