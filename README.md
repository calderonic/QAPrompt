# QAPrompt

A web application for QA Engineers to discover, organize, create, and reuse high-quality prompts for everyday software testing activities. QAPrompt ships a curated library of predefined QA prompts, personal prompt management with one-level folders, and persistent favorites — with per-user data isolation enforced at the database level.

Frontend: React 19 + TypeScript (strict) + Vite + Tailwind CSS v4.
Backend: Supabase (managed PostgreSQL, email/password authentication, Row Level Security).

`PROJECT_GUIDE.md` is the authoritative source of truth for architecture, conventions, and product decisions.

## Key Features

All modules listed below are **implemented**. Intentionally excluded features are listed under [Product Scope](#product-scope-and-technical-limitations); no module is simulated or partial.

**Dashboard (`/`)**
- Main application overview with quick navigation to every module.
- Real per-user statistics: exact personal prompt and favorites counts queried server-side under RLS.
- Recent favorites preview (latest 4) with a link to the full favorites page.
- Loading, zero, nonzero, and error states are distinguished; a failed query never renders as `0`.

**QA Prompt Library (`/prompts`)**
- Ten predefined prompts across five fixed categories: Requirements Analysis, Jira Bug Reports, Test Case Generation, Test Case Review, QA Quality Reports.
- Search across title/description/content plus category filtering.
- Prompt details dialog, one-click copy, and star-to-favorite.
- Read-only predefined content; "Save as personal prompt" creates an independent copy in My Prompts.

**My Prompt Management (`/my-prompts`)**
- Create, view, search, edit, and delete personal prompts.
- Optional one-level folders with create, rename, and delete (deleting a folder unfiles its prompts, never deletes them).
- Unfiled view; favorite toggle on cards and in the viewer dialog.

**Favorites (`/favorites`)**
- Favorite both predefined and personal prompts; every favorite is a persistent database row scoped to the user.
- Unified page showing both types with open, copy, and remove actions.
- Predefined references are validated against the static catalog; stale IDs render as "unavailable" with a removal action instead of crashing or fabricating content.

**Guide & About (`/learning`)**
- Static product guide: prompt engineering essentials (six principles with QA examples, a weak-vs-improved comparison), what QAPrompt offers, creator/vision profile, and an informational roadmap (all items explicitly marked "Planned").
- No database or AI integration; purely static content.

**Authentication (`/login`, `/register`)**
- Email/password registration and login, logout, persistent sessions across reloads.
- All five app routes are protected; unauthenticated visitors are redirected to login with the intended destination preserved.

### Application routes

| Route | Module | Protection | Description |
|---|---|---|---|
| `/` | Dashboard | RequireAuth | Application overview and statistics |
| `/prompts` | QA Prompt Library | RequireAuth | Browse predefined QA prompts |
| `/my-prompts` | My Prompts | RequireAuth | Manage personal prompts and folders |
| `/favorites` | Favorites | RequireAuth | Manage favorite prompts |
| `/learning` | Guide & About | RequireAuth | Product guide and creator/community info |
| `/login` | Login | RedirectIfAuthenticated | Authenticate |
| `/register` | Registration | RedirectIfAuthenticated | Create an account |

Unknown paths redirect to `/`.

## Technology Stack

| Layer | Technology | Language / Type | Purpose | Version |
|---|---|---|---|---|
| Frontend framework | React | JavaScript library (TSX) | UI architecture, component model | 19.2.4 |
| Programming language | TypeScript | Typed JavaScript superset | All application code, strict mode | 5.9.3 |
| Build tool | Vite | JavaScript tooling | Dev server and production builds | 7.3.0 |
| Styling | Tailwind CSS | Utility-first CSS | Design tokens, responsive layouts | 4.1.18 |
| Routing | react-router-dom | Client-side router | Page routes, protected routes, nested layout | 7.18.8 |
| Icons | lucide-react | SVG icon library | Consistent line icons across the UI | 1.96.0 |
| Backend | Supabase | Managed platform (no custom server code) | Managed PostgreSQL, auth, and APIs | — |
| Database | PostgreSQL | SQL (Postgres dialect) | Persistent relational data | Managed by Supabase |
| Authentication | Supabase Auth (GoTrue) | Managed service | Email/password identity, JWT sessions | — |
| Database client | @supabase/supabase-js | TypeScript SDK | Browser-to-database communication over HTTPS | 2.89.0 |
| Testing | Manual verification + `tsc` + production build | — | No automated unit/integration test framework is installed | — |
| Deployment | Not yet configured | — | Static build output deployable to any static host | — |
| Version control | Git | — | Source control | — |

### Programming languages

- **TypeScript** — the primary and only application language. All frontend code, types, and configuration for the build are written in TypeScript (`tsconfig.json` uses `strict`, `noUnusedLocals`, `noUnusedParameters`, and `verbatimModuleSyntax`). There is no separate backend server, so there is no additional backend application language.
- **SQL (Postgres dialect)** — used for the database schema, constraints, indexes, triggers, and Row Level Security policies, all version-controlled as migration files under `supabase/migrations/` and applied to the managed PostgreSQL database.
- **PL/pgSQL** — small amounts of procedural SQL for the `set_updated_at()` trigger function and the `unfile_and_delete_folder()` helper function.
- **Node.js** — used only as the JavaScript runtime for tooling (Vite, TypeScript, npm). QAPrompt does not run a Node.js application server.

### Frameworks and libraries

| Purpose | Dependency | Responsibility in QAPrompt |
|---|---|---|
| Frontend framework | `react` / `react-dom` 19.2.4 | Component tree, rendering, StrictMode |
| Routing | `react-router-dom` 7.18.8 | `BrowserRouter`, nested layout route, auth guards, catch-all redirect |
| Styling | `tailwindcss` 4.1.18 + `@tailwindcss/vite` | Utility classes generated from design tokens in `src/styles/index.css` |
| Database integration & auth | `@supabase/supabase-js` 2.89.0 | Single shared client (`src/lib/supabase.ts`) for queries and auth |
| Icons | `lucide-react` 1.96.0 | All iconography |
| Build & dev tooling | `vite` 7.3.0, `@vitejs/plugin-react`, `typescript` 5.9.3 | Dev server, bundling, type checking |

There is no state-management library, UI component framework, form/validation library, ORM, or test framework installed. All state is React state (context for auth, local state per feature), and validation is hand-rolled at form and service boundaries.

## Technical Architecture

QAPrompt is a single-page application with **no custom backend server**. The browser application talks directly to a managed Supabase project: PostgreSQL for data, GoTrue for authentication, and the PostgREST-based Data API (accessed through `@supabase/supabase-js`) for queries. Authorization is enforced inside the database with Row Level Security (RLS) rather than in application code.

```mermaid
flowchart TD
    U[User / Browser]
    FE[React 19 + TypeScript SPA]
    AUTH[Supabase Auth<br/>email/password, JWT sessions]
    SDK[ supabase-js client<br/>src/lib/supabase.ts ]
    RLS[Row Level Security policies]
    DB[(PostgreSQL<br/>prompt_folders · personal_prompts · favorites)]
    STATIC[Static predefined prompt catalog<br/>src/data/predefined-prompts.ts]

    U --> FE
    FE --> AUTH
    FE --> SDK
    SDK --> RLS
    RLS --> DB
    FE --> STATIC
```

Key layers and responsibilities:

1. **Frontend application (`src/`)** — feature-based React modules. Pages own their local state and call the data-access layer; they never issue raw database queries inline.
2. **Data-access layer (`src/lib/`)** — `prompt-service.ts`, `favorite-service.ts`, and `auth-service.ts` wrap every Supabase call, map row shapes to TypeScript types, and translate database errors into user-facing messages. UI code depends only on these functions.
3. **Authentication provider (`src/lib/auth-context.tsx`)** — React context exposing `session`, `user`, `loading`, and `signOut`. Restores sessions with `getSession()` on load and keeps state current via `onAuthStateChange`.
4. **Database (`public` schema in Supabase PostgreSQL)** — three tables with RLS enabled; all ownership checks run here.
5. **Static application content (`src/data/`)** — the authoritative predefined prompt catalog (10 prompts across five fixed categories) with stable string IDs. Never stored as database rows.
6. **Shared UI components (`src/components/`)** — small primitives (button, card, dialog, badge, inputs, empty/error/loading states) plus the app layout, sidebar navigation, and account menu.

### Data flow (typical operation)

Example: a signed-in user loads My Prompts.

1. On page load, `AuthProvider` restores the session from Supabase Auth; the user holds a JWT.
2. The My Prompts page calls `fetchPrompts()` in `prompt-service.ts`.
3. The service issues `supabase.from("personal_prompts").select("*")` — the JWT is attached automatically; **no user ID is sent or trusted from the client**.
4. Inside PostgreSQL, the RLS policy `select_own_prompts` rewrites the query to `WHERE user_id = auth.uid()`, so only the caller's rows can possibly be returned.
5. The service maps snake_case rows to `PromptRecord` types and the page renders loading → data / empty / error states.

Writes follow the same pattern: the `user_id` column defaults to `auth.uid()` at the database, and INSERT policies verify ownership (and, for favorites, that the referenced personal prompt belongs to the same user) before a row is accepted.

### Architectural decisions

- **Managed backend, no server code.** A dedicated backend server would add deployment and maintenance cost without adding capability: Supabase's database-level RLS provides the authorization enforcement a custom server would otherwise implement. Edge Functions exist as an option but none are currently required.
- **Frontend / database separation.** The frontend owns presentation, form state, and UX; the database owns identity resolution, ownership checks, integrity constraints, and cascading deletes. Security never depends on frontend behavior.
- **Static predefined prompts.** The curated catalog is read-only application content. Storing it in the database would force per-user copies or public rows; shipping it as a typed module gives instant load, immutability, and source control history.
- **Shared services and components.** All database access flows through `src/lib/` services, and all presentation flows through `src/components/ui/` primitives, so query logic and UI patterns exist exactly once.

## Project Structure

```text
src/
├── app/                    # Application shell
│   ├── App.tsx             # Router: routes, guards, layout nesting
│   └── auth-guards.tsx     # RequireAuth / RedirectIfAuthenticated
├── components/
│   ├── ui/                 # Reusable primitives (button, card, dialog, badge, input,
│   │                       #   empty-state, error-message, loading-indicator, …)
│   └── layout/             # AppLayout (sidebar + top bar), SidebarNav, AccountMenu, AuthLayout
├── features/               # One folder per product module
│   ├── auth/               # /login, /register pages
│   ├── dashboard/          # / — stats + favorites preview
│   ├── favorites/          # /favorites page, use-favorites hook, FavoriteButton
│   ├── learning/           # /learning — Guide & About (static content)
│   ├── my-prompts/         # /my-prompts page, prompt CRUD dialogs, folder dialogs, cards
│   └── prompt-library/     # /prompts — predefined catalog browsing
├── data/                   # Static content
│   ├── predefined-prompts.ts   # Authoritative catalog + isValidPredefinedPromptId
│   └── prompt-categories.ts    # Five fixed category definitions
├── lib/                    # Shared clients and services
│   ├── supabase.ts         # Single supabase-js client from Vite env vars
│   ├── auth-context.tsx    # AuthProvider + useAuth
│   ├── auth-service.ts     # signUp / signIn / signOut with error mapping
│   ├── prompt-service.ts   # personal_prompts + prompt_folders CRUD, count
│   └── favorite-service.ts # favorites CRUD, count, catalog resolution
├── types/                  # Shared TypeScript interfaces
└── styles/                 # Tailwind v4 theme tokens and global styles

supabase/
└── migrations/             # Version-controlled SQL schema and RLS policies
```

Organization is feature-based: each `features/*` folder contains the pages, dialogs, and component pieces for one module, while cross-cutting concerns (data access, auth, primitives, types) live in shared folders. Presentation and data access are strictly separated — pages import service functions, never the Supabase client directly (services do that).

## Database Architecture

### Overview

- **Provider:** Supabase (managed PostgreSQL).
- **Engine:** PostgreSQL with the Postgres SQL dialect; procedural logic in PL/pgSQL.
- **Connection:** the browser reaches the database through the Supabase Data API (REST) using the anon key plus the user's JWT; PostgREST translates REST calls to SQL. There is no direct TCP connection from the app.
- **Migration strategy:** ordered SQL files in `supabase/migrations/` applied to the live database; the full schema can be rebuilt by replaying them in order on an empty database.
- **Identity integration:** application tables reference `auth.users(id)` directly, and ownership is derived from `auth.uid()` — never from client-supplied values.
- **Data integrity:** constraints (CHECK, FOREIGN KEY, partial UNIQUE) enforce business rules at the database level, with RLS enforcing row visibility and write authorization.

### Schema

The `public` schema contains three tables.

**`prompt_folders`** — user-created, one-level folders for organizing personal prompts.

| Aspect | Detail |
|---|---|
| Columns | `id` (uuid PK), `user_id` (uuid NOT NULL, default `auth.uid()`, FK → `auth.users` ON DELETE CASCADE), `name` (text NOT NULL), `created_at` / `updated_at` (timestamptz) |
| Constraints | `CHECK (length(trim(name)) > 0)`; case-insensitive unique folder name per user: unique index on `(user_id, lower(name))` |
| Indexes | `user_id`; unique `(id, user_id)` supporting the composite FK from `personal_prompts` |

**`personal_prompts`** — user-owned prompt records (saved copies of predefined prompts or user-created prompts).

| Aspect | Detail |
|---|---|
| Columns | `id` (uuid PK), `user_id` (uuid NOT NULL, default `auth.uid()`, FK → `auth.users` ON DELETE CASCADE), `title` (text NOT NULL), `description` (text), `content` (text NOT NULL), `folder_id` (uuid), `source_predefined_id` (text — provenance only, deliberately no FK), `created_at` / `updated_at` |
| Constraints | CHECKs: non-empty trimmed `title` and `content`. Composite FK `(folder_id, user_id) → prompt_folders(id, user_id)` ON DELETE SET NULL — a prompt can only be filed into a folder the same user owns; deleting a folder unfiles its prompts, never deletes them |
| Indexes | `user_id`, `folder_id`; unique `(id, user_id)` supporting the composite FK from `favorites` |
| Triggers | `BEFORE UPDATE` → `set_updated_at()` keeps `updated_at` current |

**`favorites`** — a user's starred prompts. Each row references exactly one prompt type.

| Aspect | Detail |
|---|---|
| Columns | `id` (uuid PK), `user_id` (uuid NOT NULL, default `auth.uid()`, FK → `auth.users` ON DELETE CASCADE), `predefined_prompt_id` (text, nullable — no FK; references static catalog), `personal_prompt_id` (uuid, nullable), `created_at` |
| Constraints | XOR CHECK `favorites_exactly_one_reference`: exactly one of the two reference columns is non-null. Composite FK `(personal_prompt_id, user_id) → personal_prompts(id, user_id)` ON DELETE CASCADE — a favorite can only point at a personal prompt owned by the same user, and is removed when that prompt is deleted |
| Indexes | `user_id`; two partial unique indexes — `(user_id, predefined_prompt_id)` and `(user_id, personal_prompt_id)` (each restricted to rows where the column is non-null) — prevent duplicate favorites |

### Entity relationships

```mermaid
erDiagram
    AUTH_USERS ||--o{ PROMPT_FOLDERS : owns
    AUTH_USERS ||--o{ PERSONAL_PROMPTS : owns
    AUTH_USERS ||--o{ FAVORITES : creates
    PROMPT_FOLDERS |o--o{ PERSONAL_PROMPTS : "organizes (SET NULL on delete)"
    PERSONAL_PROMPTS ||--o{ FAVORITES : "referenced_by (CASCADE on delete)"
```

### Data integrity and business rules

- **User ownership.** Every row carries `user_id`, defaulted from `auth.uid()`; every RLS policy and every foreign key is scoped to it. A user cannot read, write, or even reference another user's rows.
- **Folder ownership.** The composite FK on `personal_prompts.folder_id` makes cross-user folder assignment impossible at the database level.
- **Optional folders.** `folder_id` is nullable; SET NULL on folder deletion means folders never delete prompts.
- **Favorite uniqueness.** Partial unique indexes make a duplicate favorite (same user + same prompt) a database error; the service layer treats duplicate inserts as harmless no-ops.
- **XOR favorite reference.** The CHECK constraint rejects rows that reference both prompt types or neither.
- **Cascade cleanup.** Deleting a personal prompt removes its favorites via `ON DELETE CASCADE`; deleting a user (via auth) removes all their data.
- **Timestamps.** `updated_at` is maintained by a `BEFORE UPDATE` trigger, not by application code.

### Static predefined prompts

Predefined QA prompts live in `src/data/predefined-prompts.ts` — the single source of truth, with stable string IDs such as `req-analysis-testability-review`. PostgreSQL cannot have a foreign key into a TypeScript file, so `favorites.predefined_prompt_id` has no FK. Instead, the application layer validates every insert with `isValidPredefinedPromptId(id)` before writing, and resolves stored IDs back to the catalog when displaying favorites. A favorite whose ID is no longer in the catalog renders as "unavailable" with a removal action — never as fabricated content.

### Independent personal copies

Saving a predefined prompt creates a **new, independent row** in `personal_prompts` with its own copied title, description, and content. The `source_predefined_id` column records provenance only — personal copies never re-read or synchronize with the original predefined prompt, and later catalog changes do not affect saved copies.

## Authentication and Database Security

- **Registration** (`signUp`) — email/password via Supabase Auth; email confirmation is off for the MVP.
- **Login** (`signInWithPassword`) and **logout** (`signOut`) with user-friendly error mapping (invalid credentials, rate limits, network failures).
- **Session persistence & restoration** — `AuthProvider` restores the session with `getSession()` on refresh and subscribes to `onAuthStateChange`, so tabs and reloads stay authenticated.
- **Protected routes** — the `RequireAuth` guard redirects unauthenticated visitors to `/login` (preserving the intended destination); `RedirectIfAuthenticated` keeps signed-in users away from the auth screens.
- **Database authorization** — Row Level Security is enabled on all three tables, with separate policies per CRUD verb (never `FOR ALL`), scoped `TO authenticated`, and using `auth.uid()`:

| Table | Policies |
|---|---|
| `prompt_folders` | SELECT / INSERT / UPDATE / DELETE, all `auth.uid() = user_id` |
| `personal_prompts` | Same, plus INSERT/UPDATE WITH CHECK verifying folder ownership |
| `favorites` | SELECT / INSERT / DELETE, INSERT additionally verifying the referenced personal prompt is owned by the same user |

**Authentication vs. authorization.** Authentication verifies *who* the user is (the JWT from Supabase Auth). Authorization determines *what* they may access — in QAPrompt this is enforced exclusively inside PostgreSQL via RLS. A user cannot access another user's prompts, folders, or favorites even with direct API calls, because the policies filter and reject rows server-side. Frontend restrictions (route guards, hidden buttons) exist for user experience only and are never the security mechanism.

Secrets: only the publishable anon key reaches the browser. The service-role key is never used in frontend code.

## Application Modules

| Module | Route | Technical responsibility |
|---|---|---|
| Dashboard | `/` | Exact-count statistics via `count: "exact", head: true` queries (per-user, RLS-scoped), favorites preview resolved through the shared favorite service, quick navigation |
| QA Prompt Library | `/prompts` | Static predefined catalog: search, category filter, view dialog, copy, save-as-personal-copy, favorite toggle |
| My Prompts | `/my-prompts` | Database-backed personal prompt CRUD, one-level folder management (create/rename/delete with atomic unfile-and-delete RPC), favorite toggle |
| Favorites | `/favorites` | Persistent favorites for both prompt types; predefined IDs resolved and validated against the static catalog; graceful handling of stale references |
| Guide & About | `/learning` | Static product-guide content (five sections, roadmap, community links) — informational only |
| Login | `/login` | Email/password sign-in |
| Registration | `/register` | Account creation |

## Environment and Configuration

| Variable | Purpose | Required |
|---|---|---|
| `VITE_SUPABASE_URL` | Project URL; initializes the supabase-js client | Yes |
| `VITE_SUPABASE_ANON_KEY` | Publishable anon key; identifies the Supabase project and role (user JWTs are attached per request) | Yes |

Both are **public (browser-exposed) by design** — security comes from RLS, not key secrecy. No private/service-role key is used by the frontend. Values come from the Supabase project settings. `.env.example` exists at the repository root documenting the expected names; supply real values in a local `.env` (git-ignored) and in the hosting provider's environment settings for production.

## Prerequisites

- **Node.js** 20 or later (developed against Node 24) — serves as the tooling runtime only; the app itself has no server.
- **npm** (bundled with Node) — the only package manager used; a lockfile for `npm` is committed.
- **Git** — to clone the repository.
- A **Supabase project** (free tier is sufficient) — provides the PostgreSQL database and email/password authentication. No other accounts or API keys are required.

## Installation and Development

Steps:

1. Clone the repository:
   ```bash
   git clone https://github.com/calderonic/QAPrompt.git
   cd QAPrompt
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your Supabase project.
4. Apply the database migrations to your Supabase project (via the Supabase dashboard SQL editor or the migration files in `supabase/migrations/`, in filename order).
5. Start the development server:
   ```bash
   npm run dev
   ```
6. Open the served URL and register an account; all application data is scoped to your new user automatically.

## Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server with hot module replacement |
| `npm run build` | Type-check (`tsc -b`) and produce the production bundle in `dist/` |
| `npm run preview` | Serve the production build locally for verification |
| `npm run typecheck` | Validate the whole codebase with TypeScript, no emit |

There is no lint script and no test runner configured; code quality is enforced by the strict TypeScript configuration (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`).

## Testing and Quality Assurance

QAPrompt has **no automated test framework** (no unit, integration, or browser-automation tests are installed). Current quality enforcement:

- `npm run typecheck` — static type safety across the codebase on every build.
- `npm run build` — fails on any type error; verifies the production bundle compiles.
- Manual verification of each module against its acceptance criteria during development.

Recommended manual checks that matter most for this codebase:

- **User data isolation** — with two accounts, each user sees and can modify only their own prompts, folders, and favorites (verified against live RLS policies during development, not by an automated suite).
- **Favorite reference integrity** — the XOR constraint and duplicate-prevention behavior.
- **Cascade behavior** — deleting a personal prompt removes its favorites; deleting a folder never deletes prompts.
- **Predefined prompt immutability** — catalog content is read-only in the UI.
- **Independent personal copies** — saved copies never change when the catalog changes.

## Deployment Architecture

Deployment is **not yet configured**; the application is not published online. Requirements when deploying:

- **Frontend hosting:** any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages with SPA fallback) serving the `dist/` output of `npm run build` — the app is a client-side SPA, so configure all paths to fall back to `index.html`.
- **Backend & database:** remain hosted by Supabase; nothing self-hosted.
- **Environment variables:** set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the hosting provider's settings (they are embedded at build time).
- **Auth configuration:** add the production URL to Supabase Auth's allowed redirect/site URLs.
- **Migrations:** apply `supabase/migrations/` to the production Supabase project in filename order before go-live.
- **Verification:** register a real account in production, exercise CRUD + favorites, and confirm per-user isolation.

## Troubleshooting

Practical issues seen with this exact stack:

- **Blank page, requests to `supabase` fail, or every query returns an empty array on a fresh clone** — `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are missing or misspelled in `.env`. Both variables must be present at dev-server start; restart `npm run dev` after changing them.
- **"Could not load your prompts/favorites" or write errors with `42501` in the browser network tab** — RLS is working but the request failed it: either the user is not signed in (the anon client has no `auth.uid()`), or the migrations defining the policies/grants were not applied. Re-apply `supabase/migrations/` in filename order.
- **Login fails with "Email not confirmed"** — Supabase projects may have email confirmation enabled by default; the MVP expects it **off** (Auth → Providers → Email). Disable it or confirm the address before signing in.
- **`npm run build` fails with TypeScript errors** — expected behavior: the build runs `tsc -b` first and refuses to bundle on type errors. Fix the reported errors rather than bypassing the check.
- **Styling looks unstyled or tokens are missing** — Tailwind v4 loads its theme from `src/styles/index.css` via the `@tailwindcss/vite` plugin; verify that import chain is intact if styles disappear.
- **Duplicate-favorite or folder-name errors surface as generic messages** — these are database constraint violations caught by the service layer and are harmless (the UI prevents them first).

## Product Scope and Technical Limitations

QAPrompt is a prompt management platform for QA Engineers: browse a curated prompt library, save independent personal copies, organize them in folders, and keep favorites at hand. Prompts are copied into **external** AI tools (ChatGPT, Claude, Gemini, …) — QAPrompt does not execute them.

Intentionally excluded from the MVP:

- Internal AI chatbot or AI API integration
- Prompt execution
- Team sharing or collaboration
- Nested folders
- Advanced analytics or activity feeds
- Subscriptions or payments

These exclusions are documented as product decisions in `PROJECT_GUIDE.md` and require updating that document before being introduced.
