# PROJECT_GUIDE.md

This document is the **authoritative source of truth** for QAPrompt. All future development prompts must follow it. If a future requirement conflicts with this document, identify the conflict before implementing the change. When a decision changes, update this document in the same change and keep it consistent with the actual implementation. Do not create competing architecture documents.

---

## 1. Project Purpose and MVP Scope

QAPrompt is a web application for QA Engineers. Users browse a curated library of predefined prompts (organized into fixed categories), copy prompts for use in **external** AI tools, save personal copies, create and manage their own prompts, organize personal prompts into optional one-level folders, and favorite both predefined and personal prompts.

MVP modules (in planned delivery order):

1. Registration and Login
2. Dashboard
3. QA Prompt Library
4. My Prompt Management
5. Favorites
6. Learning Center

The five predefined QA Prompt Library categories are fixed:

- Requirements Analysis
- Jira Bug Reports
- Test Case Generation
- Test Case Review
- QA Quality Reports

---

## 2. Selected Frontend Technologies

- **React 19** with **TypeScript** (strict mode)
- **Vite** as the build tool and dev server
- **Tailwind CSS v4** (via the `@tailwindcss/vite` plugin, configured in `vite.config.ts` with design tokens in `src/styles/index.css`)

No state-management, UI component framework, form library, validation library, or ORM is currently installed. Two frontend libraries are justified exceptions:

- **react-router-dom**: client-side routing for the documented page routes (`/`, `/learning`, `/prompts`, `/my-prompts`, `/favorites`, `/login`, `/register`), the shared `AppLayout` with nested `Outlet`, and a catch-all redirect to `/`. Routing is fundamental and hand-rolling it would be error-prone.
- **lucide-react**: consistent line icons across navigation, buttons, and empty states, replacing ad-hoc emoji or inline SVG.

Add further libraries only when a concrete requirement appears and justify the addition in this document.

---

## 3. Selected Backend and Database Provider

**Selected: Supabase.**

- **PostgreSQL** as the relational database.
- **Supabase Auth** for email/password authentication.
- **Supabase Row Level Security (RLS)** for per-user data isolation and authorization.
- **Supabase JavaScript client** (`@supabase/supabase-js`) for frontend-to-backend communication directly from the browser.
- **Database migrations** for version-controlled schema changes.

The Supabase integration is available in this Bolt environment, so the Bolt Database fallback is **not** used. Do not combine providers. Do not switch providers without updating this document first.

A separate Express.js/Node backend is **not** used. Supabase's database, auth, and API capabilities serve as the backend. Server-side Edge Functions are only introduced when genuinely necessary (private credentials or privileged server-side logic).

### Environment variables

The frontend reads two Vite env vars, defined in `.env` (local) and pre-provisioned in the Bolt hosting environment:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Only the anon (publishable) key is exposed to the browser. The service-role key must never appear in frontend code. See `.env.example` for the expected variable names.

The client is initialized once in `src/lib/supabase.ts` and imported wherever database or auth access is needed.

---

## 4. Authentication Approach

- Supabase **email/password** authentication. No magic links, no social providers.
- **No custom authentication and no custom JWT system.**
- **No second `users` table duplicating auth records.** User identity comes from Supabase Auth (`auth.users`, accessed via `auth.uid()` in policies). If profile data is ever needed, add a separate `profiles` table keyed by the auth user id — do not mirror credentials.
- Email confirmation is off for the MVP unless stated otherwise.
- Data ownership is enforced at the database level with RLS policies using `auth.uid()` — never only in the frontend.

---

## 5. Database and Security Principles

- Every table has **Row Level Security enabled**, with separate policies per CRUD verb (`SELECT` / `INSERT` / `UPDATE` / `DELETE`), never a single `FOR ALL` policy. Policies scope to `TO authenticated` and check `auth.uid()`.
- `USING (true)` (fully public) is only acceptable for genuinely public, read-only content — never as a shortcut around ownership checks.
- Explicit `GRANT`s are required for every table/sequence the app touches, scoped to the roles its policies target and only the privileges actually used.
- Never store plain-text passwords. Never expose secret keys or privileged credentials in frontend code.
- Do not use LocalStorage as a replacement for backend persistence. LocalStorage is allowed later only for harmless UI preferences.
- Do not use mock data to simulate completed database functionality.

### Data model (implemented)

- `prompt_folders`: user-owned, one level only. Case-insensitive unique folder name per user.
- `personal_prompts`: user-owned; belongs to at most one folder; stores its own copied `title` and `content` (a saved copy of a predefined prompt is a **new independent record**, not a reference that re-reads the original). `source_predefined_id` records provenance only and is deliberately not a foreign key.
- `favorites`: user-owned; exactly one of `predefined_prompt_id` (text, no FK — static content) or `personal_prompt_id` (FK to own personal prompt) is set, enforced by CHECK constraint. Partial unique indexes prevent duplicate favorites. Deleting a personal prompt cascades to its favorites; deleting a folder sets its prompts' `folder_id` to null (never deletes prompts).
- Same-user ownership is enforced at the database level with composite foreign keys: `(folder_id, user_id) → prompt_folders(id, user_id)` and `(personal_prompt_id, user_id) → personal_prompts(id, user_id)`, reinforced in the RLS INSERT/UPDATE policies.
- `updated_at` is maintained automatically by a `BEFORE UPDATE` trigger on both `prompt_folders` and `personal_prompts`.
- Predefined prompts are **static application content** in `src/data/` with stable unique ids, and remain read-only. They are never stored as user-owned rows.

### Guide & About module (implemented)

- Route `/learning` (navigation label "Guide & About"), protected by `RequireAuth`. Static product-guide page — no database, no AI integration, no new dependencies. All content is local to `src/features/learning/learning-page.tsx`; constants hold the creator/community links.
- Five sections with sticky in-page anchor navigation and a back-to-top control: (1) Hero/intro with CSS-only prompt-workspace illustration, (2) Prompt Engineering Essentials (six principle cards with QA examples plus a weak-vs-improved comparison), (3) What QAPrompt Offers (feature cards describing the actually-implemented modules), (4) About/creator profile card with the real GitHub avatar and mission/vision cards, (5) Roadmap timeline — all four roadmap items are explicitly informational "Planned" badges, not implemented features — plus a community CTA (mailto, GitHub, LinkedIn).
- Subtle entrance animations are defined in `src/styles/index.css` (`.guide-fade-up`, disabled under `prefers-reduced-motion`).

### Dashboard module (implemented)

- Route `/` (the post-login landing page), protected by `RequireAuth`. Shows a welcome header derived from the session email (generic message when unavailable) plus two exact-count statistics queried with server-side `count: "exact", head: true` (no row downloads) via `fetchPromptCount` / `fetchFavoriteCount`, so the queries run under the user's RLS scope only.
- Stat cards distinguish loading (never show a fabricated zero before the query completes), zero, nonzero, and error states independently; a failed count shows an error, never `0`.
- A small favorites preview (latest 4) reuses `fetchFavoriteEntries` and `resolveFavoriteEntry` to resolve predefined favorites against the static catalog and personal favorites against their current personal prompt records, with a "View all favorites" link, an empty state linking to the QA Prompt Library, and an error state with retry. Quick-access cards link to the four module routes. No analytics, activity feeds, charts, or recommendations.

### Favorites module (implemented)

- Route `/favorites`, protected by `RequireAuth` like the other app pages. Backend access lives in `src/lib/favorite-service.ts`; shared state in the `useFavorites` hook (`src/features/favorites/use-favorites.ts`), used by the Library page, My Prompts page, and the Favorites page so the starred state stays consistent across modules.
- A favorites row references exactly one prompt type: `predefined_prompt_id` (validated against the static catalog at insert time; no FK) **or** `personal_prompt_id` (composite FK to the user's own `personal_prompts`, `ON DELETE CASCADE`). The XOR CHECK constraint and partial unique indexes enforce this at the database level; duplicate inserts are tolerated as no-ops by the service layer.
- Unfavoriting deletes only the `favorites` row — never the underlying prompt. The QA Prompt Library and My Prompts interfaces expose a shared `FavoriteButton` (star toggle); the Favorites page reuses the existing `Dialog` and `CopyButton` components for viewing and copying full prompt content. Personal favorites display the prompt's current stored content from `personal_prompts`.

**Predefined prompt ID validation (mandatory):** `favorites.predefined_prompt_id` cannot have a PostgreSQL foreign key because predefined prompts are static application content, not database rows. Before inserting a favorite with a `predefined_prompt_id`, the application layer **must** validate the ID against the authoritative predefined prompt catalog (`isValidPredefinedPromptId` in `src/data/predefined-prompts.ts`) and reject unknown IDs. Do not invent a temporary ID list or duplicate the validator elsewhere. When displaying favorites, predefined IDs are resolved against the same catalog; a favorite whose id is no longer present is shown as unavailable (with removal offered), never as fabricated content.

---

## 6. Project Structure

```text
src/
  app/                  # App shell, routing, shared configuration
  components/
    ui/                 # Reusable UI primitives (button, card, input, dialog, etc.)
    layout/             # AppLayout (sidebar + top bar), SidebarNav, AccountMenu, AuthLayout
  features/
    auth/               # Registration and login
    dashboard/
    learning/           # Learning Center
    prompt-library/     # QA Prompt Library
    my-prompts/         # Personal prompt management
    favorites/
  data/                 # Static content, including predefined prompts and categories
  lib/                  # Shared clients (supabase.ts), auth state (auth-context.tsx), auth service, utilities
  types/                # Shared TypeScript definitions
  styles/               # Global styles and design tokens
```

Routing convention: `BrowserRouter`; the five app pages sit inside `RequireAuth` (redirects unauthenticated users to `/login`, preserving the intended destination) wrapped by the shared layout route; `/login` and `/register` sit inside `RedirectIfAuthenticated` (signed-in users go to the dashboard) and render standalone (no sidebar); unknown paths redirect to `/`. Auth state is provided app-wide by `AuthProvider` (session restored on refresh via `getSession` + `onAuthStateChange`).

- Do not create empty layers or abstractions with no current purpose.
- Create feature folders only when work on that feature begins.
- `src/data/` holds predefined prompts with stable string ids (`PromptCategoryId` in `src/types/index.ts` is the fixed category list).
- Validate predefined prompt identifiers in the application layer when used in database relationships PostgreSQL cannot directly reference.

---

## 7. Naming and Coding Conventions

- **Files and folders:** `kebab-case` (e.g. `prompt-card.tsx`).
- **Components:** `PascalCase` named exports or default-exported function components in `.tsx` files.
- **Types and interfaces:** `PascalCase`; interfaces do not take an `I` prefix.
- **Variables and functions:** `camelCase`.
- **Constants:** `SCREAMING_SNAKE_CASE` for module-level immutable values.
- **Types:** every function parameter and return type is explicit where it is not obviously inferrable; no implicit `any`. Import types with `import type` where `verbatimModuleSyntax` requires it.
- **Imports:** every referenced symbol must be imported. Sort imports: external packages first, then internal.
- **Styling:** Tailwind utility classes only, using the design tokens defined in `src/styles/index.css` (surface, accent, ink ramps). No inline style objects except for genuinely dynamic values.
- **Comments:** only for non-obvious constraints or workarounds; never narrate what the code plainly does.
- **Error handling:** check results from all async/backend calls; surface visible loading, error, and empty states in the UI.

### Design direction

Professional, modern, minimalist **dark interface**: charcoal/slate backgrounds, restrained teal accent, clear hierarchy, consistent 8px spacing, responsive from mobile to desktop. Avoid generic admin-dashboard templates, excessive gradients, clutter, and decorative animation without purpose.

---

## 8. Fixed Product Decisions and Excluded Features

Fixed decisions:

- Single frontend app, single backend provider (Supabase), single relational database.
- Users copy prompts and use them in **external** AI tools; QAPrompt does not run prompts.
- Predefined prompts are static and read-only; personal copies are independent records.
- Folders are one level deep; a personal prompt is in one folder or unfiled.
- The five library categories are fixed and not user-editable.

Excluded from the MVP (do not introduce without updating this document):

- AI API integrations or an internal chatbot
- Prompt execution inside QAPrompt
- Team sharing or collaboration
- Nested folders
- Custom sections
- Recently used prompts
- Advanced analytics
- Complex user roles or permissions beyond MVP requirements
- Subscription or payment functionality

---

## 9. Development Sequence and Dependencies

1. **Technical foundation** (done): Vite + React + TypeScript + Tailwind scaffold, Supabase client wiring, this document.
2. **Frontend foundation** (done): routing, app layout with navigation, reusable UI components, page shells.
3. **Auth + data model** (done): Supabase email/password registration, login, logout, session persistence, protected routes; migrations for `prompt_folders`, `personal_prompts`, `favorites` with RLS policies and grants.
4. **QA Prompt Library**: static predefined prompt content in `src/data/`; browse, search, copy, save-as-personal.
5. **My Prompt Management** (done): personal prompt CRUD plus one-level folder management.
6. **Favorites** (done): favorite/unfavorite predefined and personal prompts; favorites view.
7. **Dashboard**: overview surface built on the features above.
8. **Learning Center**: static learning content.

Each step depends on the ones before it. Do not start a step before its dependencies exist.

---

## 10. Testing and Verification Expectations

- `npm run typecheck` must pass with no errors before any work is considered done.
- `npm run build` must succeed before any work is considered done.
- Verify features in the running app (`npm run dev` is managed by the Bolt preview); confirm real UI behavior, not just compilation.
- Database changes are applied as migrations and verified against the live database (schema, RLS policies, grants), not assumed from code.
- When a backend feature is not yet verifiable (e.g. credentials or account setup pending), state that explicitly rather than claiming success.
