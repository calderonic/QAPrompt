/*
# Create QAPrompt core tables: prompt_folders, personal_prompts, favorites

1. New Tables
- `prompt_folders`: user-created one-level folders for organizing personal prompts.
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, not null, defaults to the authenticated user, references auth.users)
  - `name` (text, not null) — folder display name
  - `created_at`, `updated_at` (timestamps, auto-maintained)
  - One unique folder name per user, compared case-insensitively (unique index on (user_id, lower(name))).
- `personal_prompts`: user-owned prompt records (copied predefined prompts or user-created).
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, not null, defaults to the authenticated user, references auth.users)
  - `title` (text, not null)
  - `description` (text, nullable) — optional summary
  - `content` (text, not null) — the full prompt text
  - `folder_id` (uuid, nullable) — references prompt_folders(id); composite foreign key (folder_id, user_id) → prompt_folders(id, user_id) guarantees a prompt can only be filed into a folder the same user owns. ON DELETE SET NULL: deleting a folder never deletes prompts, they simply become unfiled.
  - `source_predefined_id` (text, nullable) — provenance only: the stable id of the predefined prompt this was copied from, if any. Deliberately NOT a foreign key; predefined prompts live as static app content, not database rows.
  - `created_at`, `updated_at` (timestamps, auto-maintained)
- `favorites`: user's starred prompts. Each row references exactly one prompt type.
  - `id` (uuid, primary key, auto-generated)
  - `user_id` (uuid, not null, defaults to the authenticated user, references auth.users)
  - `predefined_prompt_id` (text, nullable) — stable id of a predefined prompt (validated by the application against the authoritative catalog; no foreign key possible to static content)
  - `personal_prompt_id` (uuid, nullable) — references personal_prompts(id) with composite foreign key (personal_prompt_id, user_id) so a favorite can only point at a personal prompt owned by the same user. ON DELETE CASCADE removes favorites when their personal prompt is deleted.
  - `created_at` (timestamp)
  - Exactly-one-reference rule enforced by CHECK constraint: exactly one of the two reference columns is non-null.
  - Duplicate favorites prevented by two partial unique indexes (one per reference type).

2. Functions & Triggers
- `set_updated_at()` (PL/pgSQL): automatically maintains `updated_at` on UPDATE. Attached as BEFORE UPDATE triggers on `prompt_folders` and `personal_prompts`.

3. Indexes
- Supporting unique indexes for the composite foreign keys, two partial unique indexes against duplicate favorites, and lookup indexes on user_id / folder_id / reference columns.

4. Security
- Row Level Security enabled on all three tables.
- Granted SELECT / INSERT / UPDATE / DELETE to `authenticated` only (the app requires sign-in; anon users have no access).
- Owner-scoped RLS policies (one per allowed CRUD verb per table), all using `auth.uid()`, so users can only read, insert, update, and delete their own rows.
- INSERT/UPDATE policies on `personal_prompts` additionally verify folder ownership; the INSERT policy on `favorites` additionally verifies the target personal prompt is owned by the same user.

Note: the unique folder-name index is added in a follow-up migration (case-insensitive per-user uniqueness).
*/