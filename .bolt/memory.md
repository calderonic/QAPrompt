# Project memory

## Product intent & audience

- **QAPrompt**: web app for QA professionals to browse, copy, save, and manage AI prompts for QA work; prompts are copied into external AI tools (ChatGPT, Claude, Gemini) — no AI execution in-app.
- MVP modules: Dashboard, Learning Center, QA Prompt Library, My Prompt Management, Favorites, Login/Registration.
- Prompt Library has five fixed predefined categories: Requirements Analysis, Jira Bug Reports, Test Case Generation, Test Case Review, QA Quality Reports.

## Brand personality & voice

- Professional, focused, tool-like — for working QA engineers; modern, minimalist.

## Visual design & UX direction

- Dark minimalist theme: charcoal/slate backgrounds, teal accent tokens from the starter theme.
- Clear hierarchy, consistent spacing/typography; responsive desktop/tablet/mobile.
- Reusable UI components; explicit loading, error, and empty states per feature.
- Avoid: generic admin-dashboard templates, excessive gradients, decorative animations, clutter.

## Decisions, constraints & rationale

- **Stack**: React 19 + TypeScript (strict) + Vite + Tailwind CSS v4; Supabase as the sole backend (relational DB, native email/password auth, RLS, migrations). No UI framework, state library, ORM, or test framework installed.
- **Architecture**: single frontend app, feature-based structure under `src/` (app, components, features/ with auth, dashboard, learning, prompt-library, my-prompts, favorites, data, lib, types, styles). `PROJECT_GUIDE.md` at root is authoritative; conflicts must be flagged before implementation.
- **Database**: implemented — PostgreSQL schema for personal prompts, folders, favorites with integrity rules: one-level folders (prompt in one folder or unfiled; folder deletion never deletes prompts), favorites as composite foreign-key references to either predefined or personal prompts (XOR constraint), personal copies of predefined prompts stored as independent DB records unaffected by later catalog changes.
- **Auth/security**: Supabase native auth; no custom auth/JWT, no duplicate users table. RLS policies enforce per-user data isolation at the DB level — frontend restrictions alone are not treated as sufficient for security. Secrets only in environment variables (`.env.example` exists); never in frontend code. Authentication requirements and secure storage references only — no credentials in memory or docs.
- **Predefined prompts**: static read-only content in `data/` with stable unique identifiers, validated in the app layer; not user-owned DB rows.
- **Out of scope**: AI chatbot/API integration, prompt execution, team sharing, nested folders, recent prompts, analytics, complex roles, payments.
- **Docs**: professional technical `README.md` created (only file modified in that task): stack/architecture tables, Mermaid architecture + ER diagrams, per-table schema, auth/RLS explanation (authn vs authz distinction), modules/routes table, env vars, install steps, scripts, testing posture, deployment requirements, MVP exclusions.
- **Routes**: `/`, `/prompts`, `/my-prompts`, `/favorites`, `/learning`, `/login`, `/register`.
- **Testing**: TypeScript validation, lint, production build pass; no unit/integration test framework installed — manual testing recommended for data isolation, predefined-prompt immutability, favorites integrity, protected routes.
- **Deployment**: not yet configured; no public URL. Requirements documented (hosting, build output, env vars, auth redirects, migrations) without claiming the app is online.

## Open questions & assumptions

- Whether the user has their own Supabase project/account for production is unconfirmed; Supabase env vars provisioned in this Bolt environment.
- Learning Center content and Dashboard scope beyond the module list remain undefined.
- GitHub repo URL referenced in README could not be verified as publicly reachable.