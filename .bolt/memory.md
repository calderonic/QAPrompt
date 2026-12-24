# Project memory

## Product intent & audience

- **QAPrompt**: a web app for QA professionals to browse, copy, save, and manage AI prompts for QA work. Users copy prompts and use them in external AI tools (no AI execution inside the app).
- Planned MVP modules: Dashboard, Learning Center, QA Prompt Library, My Prompt Management, Favorites, Registration/Login.
- Prompt Library contains five fixed predefined categories: Requirements Analysis, Jira Bug Reports, Test Case Generation, Test Case Review, QA Quality Reports.

## Brand personality & voice

- Professional, focused, tool-like — oriented to working QA engineers.
- No assumptions yet on specific copy tone beyond "professional, modern, minimalist."

## Visual design & UX direction

- Dark minimalist theme: charcoal/slate backgrounds, restrained accent colors (teal accent tokens established in the starter theme).
- Clear visual hierarchy, consistent spacing and typography.
- Responsive: desktop, tablet, mobile.
- Reusable UI components; explicit loading, error, and empty states planned per feature.
- Avoid: generic admin-dashboard templates, excessive gradients, decorative animations, clutter.

## Decisions, constraints & rationale

- **Stack**: React 19 + TypeScript (strict) + Vite + Tailwind CSS v4; Supabase selected as the backend (confirmed available in this environment; provides relational DB, native email/password auth, RLS, JS client, migrations). Bolt Database was the fallback, not used.
- **Architecture**: single frontend app, one backend provider, one relational database; no microservices or extra API layers. Feature-based structure under `src/` (app, components, features/, data, lib, types, styles), with `PROJECT_GUIDE.md` at root as the authoritative source of truth — all future prompts must follow it; conflicting requirements must be flagged before implementation.
- **Auth/security**: use Supabase native auth; no custom auth/JWT, no duplicate users table, no plaintext passwords. Enforce per-user data ownership at the DB level via RLS. Secret keys live only in environment variables (`.env.example` provided); never in frontend code.
- **Persistence**: personal prompts, folders, favorites must use real database persistence, isolated by user account. No LocalStorage as a backend substitute; no mock data simulating finished DB features (LocalStorage allowed only for harmless UI prefs later).
- **Predefined prompts**: static, read-only app content in `data/`, each with a stable unique identifier; validated in the app layer where used in DB relationships Postgres can't directly reference. Not stored as user-owned rows.
- **Personal copies**: saving a predefined prompt creates an independent DB record (copied title/content); not dependent on reading the original, and unaffected by later changes to it.
- **Folders**: one level only; a prompt is in one folder or unfiled; deleting a folder never deletes prompts.
- **Explicitly out of scope**: AI integrations/chatbot, prompt execution, team sharing, nested folders, custom sections, recent prompts, analytics, complex roles, payments.
- **Dependencies**: minimal — react, react-dom, @supabase/supabase-js; dev: Vite, React plugin, Tailwind Vite plugin, TypeScript, React types. No UI framework, state library, ORM, form/validation library without justification.
- **Status**: starter skeleton, theme tokens, Supabase client, and shared types (including the five categories) exist; typecheck and production build pass. No features, DB tables, or auth screens implemented yet — deliberately deferred.

## Open questions & assumptions

- Supabase env vars are provisioned in this Bolt environment; whether the user has their own Supabase project/account for production is unconfirmed.
- Exact DB schema for prompts/folders/favorites not yet designed.
- Learning Center content and Dashboard scope beyond the module list are undefined.
- Development sequence details are documented in `PROJECT_GUIDE.md`; `.bolt/prompt` global instructions also apply to all future turns.