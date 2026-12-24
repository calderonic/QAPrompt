# Project memory

## Product intent & audience

- **QAPrompt**: a web app for QA professionals to browse, copy, save, and manage AI prompts for QA work. Users copy prompts and use them in external AI tools (no AI execution inside the app).
- Planned MVP modules: Dashboard, Learning Center, QA Prompt Library, My Prompt Management, Favorites, Registration/Login.
- Prompt Library contains five fixed predefined categories: Requirements Analysis, Jira Bug Reports, Test Case Generation, Test Case Review, QA Quality Reports.

## Brand personality & voice

- Professional, focused, tool-like — oriented to working QA engineers.
- Copy tone: professional, modern, minimalist.

## Visual design & UX direction

- Dark minimalist theme: charcoal/slate backgrounds, teal accent tokens from the starter theme.
- Clear hierarchy, consistent spacing/typography; responsive desktop/tablet/mobile.
- Reusable UI components; explicit loading, error, empty, and success states per feature. Confirmation dialogs for destructive actions; double-submission prevention on saving states.
- Avoid: generic admin-dashboard templates, excessive gradients, decorative animations, clutter.

## Decisions, constraints & rationale

- **Stack**: React 19 + TypeScript (strict) + Vite + Tailwind CSS v4; Supabase backend (relational DB, native email/password auth, RLS, JS client, migrations).
- **Architecture**: single frontend app, one backend provider, one relational database. Feature-based structure under `src/` (app, components, features/, data, lib, types, styles). `PROJECT_GUIDE.md` at root is authoritative; conflicting requirements must be flagged before implementation.
- **Auth/security**: Supabase native auth; ownership always derived from the signed-in session (never from frontend-supplied user IDs). RLS enforced at DB level; cross-user access rejected by RLS and composite foreign keys (e.g., folder assignment must reference the user's own folder). Secrets only in environment variables.
- **Persistence**: all user data persisted in the database, isolated per user; no LocalStorage as a data store, no mock data (LocalStorage allowed only for harmless UI prefs).
- **Predefined prompts**: static read-only content in `data/` with stable unique IDs; not user-owned DB rows. Saving a copy creates an independent DB record; deleting a copy never affects the original.
- **My Prompt Management (implemented)**: full CRUD for personal prompts (title/content required, whitespace-rejected, length limits, optional description/folder), delete removes the associated favorite per DB design. Search spans title/description/content, scoped to the user. Folder sidebar with All prompts, Unfiled, and per-folder counts.
- **Folders (implemented)**: one level only; a prompt is in one folder or unfiled. Case-insensitive duplicate folder names blocked at the DB level. Populated-folder deletion requires an explicit "Move N to Unfiled and delete" confirmation; the move-then-delete runs as an atomic server-side database function (verifies ownership, sets `folder_id = NULL`, deletes folder in one transaction), preserving prompts and favorites. Deleting a folder never deletes prompts. Accepted security-linter note: the delete-folder function is callable by any signed-in user but refuses folders the caller doesn't own (documented in `PROJECT_GUIDE.md`).
- **Explicitly out of scope**: AI integrations/chatbot, prompt execution, team sharing, nested folders, custom sections, tags, recent prompts, analytics, complex roles, payments.
- **Dependencies**: minimal — react, react-dom, @supabase/supabase-js; Vite, React/Tailwind/TypeScript tooling. No UI framework, state library, ORM, or form library without justification.
- **Status**: auth, DB schema/policies, and My Prompt Management done; typecheck and production build pass (bundle-size warning only). Schema, policies, and the atomic function verified live against the database. Remaining modules: QA Prompt Library (next, Prompt 4), Favorites, Dashboard, Learning Center. Interactive end-to-end scenarios (persistence across refresh/login, two-account isolation) not yet exercised in the preview.

## Open questions & assumptions

- Whether the user has their own Supabase project/account for production is unconfirmed (env vars provisioned in this Bolt environment).
- Learning Center content and Dashboard scope beyond the module list are undefined.
- Interactive verification of My Prompt Management flows in the running preview is pending user testing.
- `.bolt/prompt` global instructions and `PROJECT_GUIDE.md` apply to all future turns.